import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, beforeEach, describe, test } from 'node:test';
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

  test('does not follow a symlink out of the project', () => {
    const project = join(dir, 'project');
    mkdirSync(project);
    writeFileSync(join(dir, 'target.ts'), messy);
    symlinkSync(join(dir, 'target.ts'), join(project, 'link.ts'));
    runHook(
      'format.mjs',
      { tool_input: { file_path: join(project, 'link.ts') } },
      project,
    );
    assert.equal(readFileSync(join(dir, 'target.ts'), 'utf8'), messy);
  });

  test('never blocks on a file that does not parse', () => {
    const file = join(dir, 'broken.ts');
    writeFileSync(file, 'const = {');
    const { status } = runHook('format.mjs', { tool_input: { file_path: file } }, dir);
    assert.equal(status, 0);
  });
});

describe('check-on-stop', () => {
  let dir;
  const git = (...args) => {
    const identity = ['-c', 'user.name=test', '-c', 'user.email=test@example.com'];
    const { status, stderr } = spawnSync('git', [...identity, ...args], { cwd: dir });
    assert.equal(status, 0, String(stderr));
  };
  const stop = (input = {}) => runHook('check-on-stop.mjs', input, dir);
  const setLint = (command) => {
    const scripts = { lint: command, typecheck: 'node --version' };
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'x', scripts }));
    git('add', '.');
    git('commit', '--quiet', '--allow-empty', '-m', 'x');
  };
  const failingLint = 'echo lint-problem && exit 1';

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'stop-hook-'));
    mkdirSync(join(dir, 'node_modules'));
    writeFileSync(join(dir, 'pnpm-workspace.yaml'), 'verifyDepsBeforeRun: false\n');
    git('init', '--quiet');
  });
  afterEach(() => rmSync(dir, { recursive: true }));

  test('sends errors back when changed code fails a check', () => {
    setLint(failingLint);
    writeFileSync(join(dir, 'new.ts'), '');
    const { status, stderr } = stop();
    assert.equal(status, 2);
    assert.match(stderr, /pnpm lint failed:[^]*lint-problem/);
  });

  test('lets Claude stop when changed code passes', () => {
    setLint('node --version');
    writeFileSync(join(dir, 'new.ts'), '');
    assert.equal(stop().status, 0);
  });

  test('lets Claude stop once it has already been asked', () => {
    setLint(failingLint);
    writeFileSync(join(dir, 'new.ts'), '');
    assert.equal(stop({ stop_hook_active: true }).status, 0);
  });

  test('skips the checks when only docs changed, or nothing did', () => {
    setLint(failingLint);
    assert.equal(stop().status, 0);
    writeFileSync(join(dir, 'notes.md'), '');
    assert.equal(stop().status, 0);
  });

  test('does nothing outside a git repository', () => {
    setLint(failingLint);
    rmSync(join(dir, '.git'), { recursive: true });
    const { status, stderr } = stop();
    assert.deepEqual({ status, stderr }, { status: 0, stderr: '' });
  });
});

describe('reviewer-guard', () => {
  const run = (command, agent = 'reviewer') =>
    runHook('reviewer-guard.mjs', { agent_type: agent, tool_input: { command } }).status;

  test('ignores the main conversation and other agents', () => {
    assert.equal(run('git push', null), 0);
    assert.equal(run('git push', 'general-purpose'), 0);
  });

  for (const command of [
    'git diff origin/main...HEAD',
    'git status --short && git log --oneline -5',
    'git -C /repo --no-pager show HEAD~1',
    'git --version\npnpm verify',
    'which git\npwd',
    'git branch --show-current; git remote -v; git stash list; git reflog',
    'git log --grep="git add"',
    'grep -rn "git commit" docs | head',
    'grep -n "lint:fix" package.json',
    'pnpm verify',
    'pnpm --filter web test src/App.test.tsx',
    'pnpm --filter shared-types test update',
    "sed -n '1,20p' package.json",
    'npx prettier --check .',
    'gh pr view 12',
  ]) {
    test(`allows: ${JSON.stringify(command)}`, () => assert.equal(run(command), 0));
  }

  for (const command of [
    'git checkout -- .',
    'git status && git stash',
    'git branch -D old',
    'git -C /repo -c user.name=x commit -m "x"',
    'git --work-tree /repo checkout .',
    'git \\\n  commit -m x',
    'echo $(git reset --hard)',
    'GIT_DIR=/x git push origin main',
    "sed -i 's/a/b/' package.json",
    "perl -pi -e 's/a/b/' package.json",
    'npx prettier -w .',
    'pnpm eslint --fix apps',
    'pnpm run lint:fix',
    'pnpm --filter web add left-pad',
    'pnpm install',
    'pnpm init-scope @acme',
    'gh pr merge 12',
  ]) {
    test(`blocks: ${JSON.stringify(command)}`, () => assert.equal(run(command), 2));
  }
});
