// Creates one package of each type in a copy of the repo, adds realistic code, and runs the
// repo's own checks on the result.
import assert from 'node:assert/strict';
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const template = readFileSync(join(root, 'packages/shared-types/package.json'), 'utf8');
const scope = JSON.parse(template).name.split('/')[0];
let copy;

const run = (command, ...args) =>
  spawnSync(command, args, {
    cwd: copy,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });

function succeeds(command, ...args) {
  const { status, stdout, stderr } = run(command, ...args);
  assert.equal(status, 0, `${command} ${args.join(' ')}\n${stdout}${stderr}`);
}

const write = (path, lines) => writeFileSync(join(copy, path), `${lines.join('\n')}\n`);

before(() => {
  copy = mkdtempSync(join(tmpdir(), 'add-library-'));
  const args = ['ls-files', '--cached', '--others', '--exclude-standard', '-z'];
  const files = execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0');
  for (const file of files) {
    if (file && existsSync(join(root, file))) cpSync(join(root, file), join(copy, file));
  }

  succeeds('node', '--check', 'scripts/add-library.mjs');
  succeeds(
    'pnpm',
    'install',
    '--frozen-lockfile',
    '--prefer-offline',
    '--ignore-scripts',
  );
  succeeds('pnpm', 'add-library', 'date-utils', 'universal', '--zod');
  succeeds('pnpm', 'add-library', 'db-client', 'node-only');
  succeeds('pnpm', 'add-library', 'ui-kit', 'browser-only');
  succeeds('pnpm', '--filter', 'ui-kit', 'add', '--save-peer', 'react');
  succeeds(
    ...['pnpm', '--filter', 'ui-kit', 'add', '-D'],
    ...['react', '@types/react', '@testing-library/react'],
  );

  write('packages/db-client/src/lib/db-client.ts', [
    "import { existsSync } from 'node:fs';",
    '',
    'export const dbClientReady = (): boolean => existsSync(process.cwd());',
  ]);
  write('packages/ui-kit/src/index.ts', ["export * from './lib/Button';"]);
  write('packages/ui-kit/src/lib/Button.tsx', [
    'export function Button({ label }: { label: string }) {',
    '  return <button>{label}</button>;',
    '}',
  ]);
  write('packages/ui-kit/src/lib/Button.test.tsx', [
    "import { render, screen } from '@testing-library/react';",
    '',
    "import { Button } from './Button';",
    '',
    "it('shows its label', () => {",
    '  render(<Button label="Save" />);',
    "  expect(screen.getByRole('button').textContent).toBe('Save');",
    '});',
  ]);
});

after(() => rmSync(copy, { recursive: true, force: true }));

test('new packages pass lint, typecheck and coverage', async () => {
  const options = { cwd: copy, shell: process.platform === 'win32', maxBuffer: 1e8 };
  const check = (script) => promisify(execFile)('pnpm', [script], options);
  await Promise.all(['lint', 'typecheck', 'test:coverage'].map(check));
});

test('only node-only packages may import Node built-ins', () => {
  for (const [name, status] of [
    ['date-utils', 1],
    ['ui-kit', 1],
    ['db-client', 0],
  ]) {
    const file = `packages/${name}/src/lib/probe.ts`;
    write(file, ["import 'node:path';"]);
    assert.equal(run('pnpm', 'eslint', file).status, status, name);
    rmSync(join(copy, file));
  }
});

test('coverage fails on an untested .tsx file', () => {
  const file = 'packages/ui-kit/src/lib/Untested.tsx';
  write(file, [
    'export function Untested({ on }: { on: boolean }) {',
    '  if (on) return <b>on</b>;',
    '  const text = String(on);',
    '  const upper = text.toUpperCase();',
    '  return <i>{upper}</i>;',
    '}',
  ]);
  const { status, stdout, stderr } = run('pnpm', '--filter', 'ui-kit', 'test:coverage');
  assert.notEqual(status, 0);
  assert.match(stdout + stderr, /does not meet global threshold/);
  rmSync(join(copy, file));
});

test('an app can bundle a package that uses Node built-ins', () => {
  succeeds('pnpm', '--filter', 'cli', 'add', `${scope}/db-client@workspace:*`);
  write('apps/cli/src/main.ts', [
    '#!/usr/bin/env node',
    `import { dbClientReady } from '${scope}/db-client';`,
    '',
    'console.log(dbClientReady());',
  ]);
  succeeds('pnpm', '--filter', 'cli', 'build');
  assert.equal(run('node', 'apps/cli/dist/main.js').stdout.trim(), 'true');
});
