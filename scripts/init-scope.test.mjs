// Renames the scope in a copy of the repo that isn't a git repository yet, as after a download.
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';

import { copyRepo } from './copy-repo.mjs';

const NEW = '@zz-renamed';
const ignored = [
  '.env',
  '.env.local',
  '.env.test.local',
  'debug.log',
  '.vitest/results.json',
  'apps/web-e2e/playwright-report/index.html',
  'apps/web-e2e/test-results/trace.txt',
];
let repo;
let old;
const read = (path) => readFileSync(join(repo.dir, path), 'utf8');
const write = (path, text) => writeFileSync(join(repo.dir, path), text);

// Every file outside node_modules, by path
function snapshot() {
  const entries = readdirSync(repo.dir, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && !entry.parentPath.includes('node_modules'))
    .map((entry) => join(entry.parentPath, entry.name));
  return Object.fromEntries(files.map((file) => [file, readFileSync(file, 'latin1')]));
}

before(() => {
  repo = copyRepo();
  old = JSON.parse(read('packages/shared-types/package.json')).name.split('/')[0];
  write('notes.md', `${old}/a, ${old}-other/b, me${old}.com\n`);
  write('Dockerfile', `RUN pnpm --filter ${old}/api build\n`);
  write('index.astro', `---\nimport { a } from '${old}/a';\n---\n`);
  write('print.css', '@media print {\n}\n');
  write('data.bin', `\0${old}/a`);
  for (const path of ignored) {
    mkdirSync(dirname(join(repo.dir, path)), { recursive: true });
    write(path, `SCOPE=${old}\n`);
  }
  write('AGENTS.md', read('AGENTS.md').replaceAll('\n', '\r\n')); // A Windows checkout
});
after(() => repo?.remove());

test('refuses a bad scope, or one already in use, without changing anything', () => {
  const start = snapshot();
  for (const [args, message] of [
    [[], /Usage/],
    [['acme'], /Usage/],
    [['@Acme'], /Usage/],
    [['@acme/web'], /Usage/],
    [['@types'], /already means something else in pnpm-lock.yaml/],
    [['@media'], /already means something else in print.css/],
  ]) {
    const { status, stderr } = repo.run('pnpm', 'init-scope', ...args);
    assert.equal(status, 1, args.join(' '));
    assert.match(stderr, message);
  }
  assert.deepEqual(snapshot(), start);
});

test('dry run lists changes without touching the working copy', () => {
  const start = snapshot();
  const preview = repo.succeeds('pnpm', 'init-scope', NEW, '--dry-run');
  const lines = preview.split(/\r?\n/);
  assert.ok(preview.includes(`Would rename ${old} to ${NEW}`));
  assert.ok(lines.includes(join('packages', 'shared-types', 'package.json')));
  assert.ok(lines.includes('notes.md'));
  for (const path of ignored) assert.ok(!lines.includes(join(path)), path);
  assert.deepEqual(snapshot(), start);
});

test('renames every use of the scope', () => {
  repo.succeeds('pnpm', 'init-scope', NEW);

  assert.equal(read('notes.md'), `${NEW}/a, ${old}-other/b, me${old}.com\n`);
  assert.equal(read('Dockerfile'), `RUN pnpm --filter ${NEW}/api build\n`);
  assert.equal(read('data.bin'), `\0${old}/a`);
  for (const path of ignored) assert.equal(read(path), `SCOPE=${old}\n`);
  assert.doesNotMatch(read('AGENTS.md'), /First use/);

  const leftovers = Object.entries(snapshot())
    .filter(([file, text]) => !file.endsWith('data.bin') && text.includes(`${old}/`))
    .map(([file]) => file);
  assert.deepEqual(leftovers, []);
});

test('the renamed repo passes its checks and builds', () => {
  repo.succeeds('pnpm', 'check');
  repo.succeeds('pnpm', 'build');
  repo.succeeds('pnpm', 'install', '--frozen-lockfile');
});

test('does nothing when run again with the same scope', () => {
  const start = snapshot();
  assert.match(repo.succeeds('pnpm', 'init-scope', NEW), /already @zz-renamed/);
  assert.deepEqual(snapshot(), start);
});

test('says how to finish when a follow-up step fails', () => {
  const pkg = JSON.parse(read('package.json'));
  pkg.devDependencies.missing = 'file:./does-not-exist.tgz';
  write('package.json', JSON.stringify(pkg));
  // Not through pnpm, which would stop first because dependencies are out of date
  const { status, stderr } = repo.run('node', 'scripts/init-scope.mjs', '@zz-again');
  assert.equal(status, 1);
  assert.match(stderr, /Every file now uses @zz-again[^]*pnpm install[^]*pnpm lint:fix/);
});
