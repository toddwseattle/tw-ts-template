import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

function runHook(name, input, projectDir = root) {
  return spawnSync(process.execPath, [join(root, '.claude/hooks', name)], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
  });
}

describe('format', () => {
  const messy = 'const a = {b:"c"}';
  let dir;
  const format = (name, projectDir = dir) => {
    const file = join(dir, name);
    writeFileSync(file, messy);
    const { status } = runHook(
      'format.mjs',
      { tool_input: { file_path: file } },
      projectDir,
    );
    return { status, content: readFileSync(file, 'utf8') };
  };

  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'format-hook-'));
    writeFileSync(join(dir, '.prettierignore'), 'ignored.ts\n');
  });
  after(() => rmSync(dir, { recursive: true }));

  test('formats a file in the project', () => {
    assert.deepEqual(format('a.ts'), { status: 0, content: 'const a = { b: "c" };\n' });
  });

  test('leaves ignored, unknown and outside files alone', () => {
    assert.equal(format('ignored.ts').content, messy);
    assert.equal(format('a.unknown').content, messy);
    assert.equal(format('a.ts', join(dir, 'other')).content, messy);
  });

  test('never blocks on a file that does not parse', () => {
    const file = join(dir, 'broken.ts');
    writeFileSync(file, 'const = {');
    const { status } = runHook('format.mjs', { tool_input: { file_path: file } }, dir);
    assert.equal(status, 0);
  });
});

describe('check-on-stop', () => {
  test('lets Claude stop once it has been asked', () => {
    const { status, stderr } = runHook('check-on-stop.mjs', { stop_hook_active: true });
    assert.equal(status, 0, stderr);
  });
});

describe('reviewer-guard', () => {
  const run = (command) =>
    runHook('reviewer-guard.mjs', { tool_input: { command } }).status;

  for (const command of [
    'git diff origin/main...HEAD',
    'git status --short && git log --oneline -5',
    'git -C /repo --no-pager show HEAD~1',
    'pnpm verify',
    'pnpm --filter web test src/App.test.tsx',
    "sed -n '1,20p' package.json",
    'grep -rn "git" docs',
  ]) {
    test(`allows: ${command}`, () => assert.equal(run(command), 0));
  }

  for (const command of [
    'git checkout -- .',
    'git status && git stash',
    'git -C /repo -c user.name=x commit -m "x"',
    'git push origin main',
    "sed -i 's/a/b/' package.json",
    'npx prettier --write .',
    'pnpm lint:fix',
    'pnpm --filter web add left-pad',
  ]) {
    test(`blocks: ${command}`, () => assert.equal(run(command), 2));
  }
});
