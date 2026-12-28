// Renames the scope in a copy of the repo that isn't a git repository yet, as after a download.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

import { copyRepo } from './copy-repo.mjs';

let repo;
let oldScope;
const read = (path) => readFileSync(join(repo.dir, path), 'utf8');

before(() => {
  repo = copyRepo();
  oldScope = JSON.parse(read('packages/shared-types/package.json')).name.split('/')[0];
  writeFileSync(
    join(repo.dir, 'notes.md'),
    `${oldScope}/a, ${oldScope}-other/b, me${oldScope}.com\n`,
  );
});
after(() => repo.remove());

test('refuses a bad scope, or one that a dependency uses, without changing anything', () => {
  for (const args of [[], ['acme'], ['@Acme'], ['@acme/web'], ['@types']]) {
    assert.equal(repo.run('pnpm', 'init-scope', ...args).status, 1, args.join(' '));
  }
  assert.match(read('packages/shared-types/package.json'), new RegExp(`"${oldScope}/`));
});

test('renames every use of the scope', () => {
  repo.succeeds('pnpm', 'init-scope', '@zz-renamed');

  assert.equal(
    read('notes.md'),
    `@zz-renamed/a, ${oldScope}-other/b, me${oldScope}.com\n`,
    'leaves longer scopes and email addresses alone',
  );
  assert.doesNotMatch(read('AGENTS.md'), /First use/);

  const leftovers = readdirSync(repo.dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.parentPath.includes('node_modules'))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((file) => !file.endsWith('notes.md'))
    .filter((file) => readFileSync(file, 'utf8').includes(`${oldScope}/`));
  assert.deepEqual(leftovers, []);
});

test('the renamed repo passes its checks and builds', () => {
  repo.succeeds('pnpm', 'check');
  repo.succeeds('pnpm', 'build');
  repo.succeeds('pnpm', 'install', '--frozen-lockfile');
});

test('does nothing when run again with the same scope', () => {
  assert.match(repo.succeeds('pnpm', 'init-scope', '@zz-renamed'), /already @zz-renamed/);
});
