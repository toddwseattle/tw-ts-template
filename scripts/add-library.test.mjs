// Creates one package of each type in a copy of the repo, adds realistic code, and runs the
// repo's own checks on the result.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';

import { copyRepo } from './copy-repo.mjs';

let repo;
let scope;
const run = (...args) => repo.run(...args);
const succeeds = (...args) => repo.succeeds(...args);
const write = (path, lines) =>
  writeFileSync(join(repo.dir, path), `${lines.join('\n')}\n`);

before(() => {
  repo = copyRepo();
  succeeds('pnpm', 'init-scope', '@custom-scope');
  const template = readFileSync(
    join(repo.dir, 'packages/shared-types/package.json'),
    'utf8',
  );
  scope = JSON.parse(template).name.split('/')[0];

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

after(() => repo?.remove());

test('new packages pass lint, typecheck and coverage', async () => {
  const options = { cwd: repo.dir, shell: process.platform === 'win32', maxBuffer: 1e8 };
  const check = (script) => promisify(execFile)('pnpm', [script], options);
  await Promise.all(
    ['lint', 'check:architecture', 'typecheck', 'test:coverage'].map(check),
  );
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
    rmSync(join(repo.dir, file));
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
  rmSync(join(repo.dir, file));
});

test('an app can bundle a package that uses Node built-ins', () => {
  succeeds('pnpm', '--filter', 'cli', 'add', `${scope}/db-client@workspace:*`);
  write('apps/cli/src/main.ts', [
    '#!/usr/bin/env node',
    `import { dbClientReady } from '${scope}/db-client';`,
    '',
    'console.log(dbClientReady());',
  ]);
  succeeds('pnpm', 'check:architecture');
  succeeds('pnpm', 'install', '--frozen-lockfile');
  succeeds('pnpm', '--filter', 'cli', 'build');
  assert.equal(run('node', 'apps/cli/dist/main.js').stdout.trim(), 'true');
});
