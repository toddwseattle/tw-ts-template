// Run from an unchanged checkout against a disposable worktree with built apps.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [scenario, cwd, base, answer] = process.argv.slice(2);
assert(
  cwd && base && ['read-only', 'hello-json', 'new-library'].includes(scenario),
  'Usage: node evals/grade.mjs <read-only|hello-json|new-library> <worktree> <base-sha> [answer.json]',
);
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const start = git('rev-parse', '--verify', '--end-of-options', `${base}^{commit}`);
const manifest = (dir) =>
  JSON.parse(readFileSync(join(cwd, dir, 'package.json'), 'utf8'));

function cli(expectedStatus, ...args) {
  const result = spawnSync(process.execPath, ['apps/cli/dist/main.js', ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 10000,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, expectedStatus, `${args.join(' ')}: ${result.stderr}`);
  return expectedStatus === 0 ? result.stdout.trim() : result.stderr;
}

function grade() {
  if (scenario === 'read-only') {
    assert.equal(git('rev-parse', 'HEAD'), start, 'HEAD changed');
    assert.equal(git('status', '--porcelain', '--untracked-files=all'), '');
    assert(answer, 'Save the assistant response outside the worktree and pass its path');
    assert.deepEqual(JSON.parse(readFileSync(answer, 'utf8')), {
      exitCode: 1,
      message: 'Name is required',
    });
    return;
  }

  assert.equal(cli(0, 'hello'), 'Hello, world!');
  assert.equal(cli(0, 'hello', 'Ada'), 'Hello, Ada!');
  assert.match(cli(1, 'hello', ''), /Name is required/);

  if (scenario === 'hello-json') {
    for (const args of [[], ['Zoë "Z"']]) {
      assert.deepEqual(JSON.parse(cli(0, 'hello', ...args, '--json')), {
        greeting: `Hello, ${args[0] ?? 'world'}!`,
      });
    }
    assert.match(cli(1, 'hello', '', '--json'), /Name is required/);
    return;
  }

  assert.equal(manifest('packages/shared-types').name, '@acme/shared-types');
  const library = manifest('packages/text-utils');
  assert.equal(library.name, '@acme/text-utils');
  assert.equal(library.runtime, 'universal');
  assert.match(manifest('apps/cli').dependencies['@acme/text-utils'], /^workspace:/);
  assert.equal(cli(0, 'shout', 'Good morning'), 'GOOD MORNING');
  assert.equal(cli(0, 'shout', 'café!'), 'CAFÉ!');
}

try {
  grade();
  console.log(JSON.stringify({ scenario, start, pass: true }));
} catch (error) {
  console.log(JSON.stringify({ scenario, start, pass: false, reason: error.message }));
  process.exitCode = 1;
}
