// Stop: if code has uncommitted changes, lint and typecheck before Claude finishes.
// Exit code 2 sends the errors back to Claude. It does so once per turn, so Claude can still
// stop when the errors are expected.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { json } from 'node:stream/consumers';

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$|(^|\/)(package|tsconfig[^/]*)\.json$/;
const MAX_OUTPUT = 4000;

function changedFiles() {
  const args = ['status', '--porcelain', '--no-renames', '--untracked-files=all', '-z'];
  try {
    const options = { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    const entries = execFileSync('git', args, options).split('\0').filter(Boolean);
    return entries.map((entry) => entry.slice(3));
  } catch {
    return []; // Not a git repository yet
  }
}

function check(script) {
  return new Promise((resolve) => {
    const options = { cwd: root, shell: process.platform === 'win32', maxBuffer: 1e8 };
    execFile('pnpm', ['run', script], options, (error, stdout, stderr) => {
      const output = `${stdout}${stderr}`.trim().slice(-MAX_OUTPUT) || error?.message;
      resolve(error ? `pnpm ${script} failed:\n${output}` : null);
    });
  });
}

const { stop_hook_active: alreadyAsked } = await json(process.stdin);
const installed = existsSync(join(root, 'node_modules'));

if (!alreadyAsked && installed && changedFiles().some((file) => CODE.test(file))) {
  const failures = (await Promise.all([check('lint'), check('typecheck')])).filter(
    Boolean,
  );
  if (failures.length > 0) {
    console.error(
      `${failures.join('\n\n')}\n\nFix these before finishing. If you are stopping on purpose with unfinished work, or the errors were there before, tell the user that instead.`,
    );
    process.exitCode = 2;
  }
}
