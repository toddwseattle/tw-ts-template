// Test helper: an installed copy of the repo, uncommitted work included, to run scripts in.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function copyRepo() {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'repo-copy-'));
  const args = ['ls-files', '--cached', '--others', '--exclude-standard', '-z'];
  const files = execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0');
  for (const file of files) {
    if (!file || !existsSync(join(root, file))) continue;
    cpSync(join(root, file), join(dir, file), { verbatimSymlinks: true });
  }

  const run = (command, ...args) =>
    spawnSync(command, args, {
      cwd: dir,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    });
  const succeeds = (command, ...args) => {
    const { status, stdout, stderr } = run(command, ...args);
    assert.equal(status, 0, `${command} ${args.join(' ')}\n${stdout}${stderr}`);
    return stdout;
  };

  const install = [
    'install',
    '--frozen-lockfile',
    '--prefer-offline',
    '--ignore-scripts',
  ];
  const remove = () => rmSync(dir, { recursive: true, force: true });
  try {
    succeeds('pnpm', ...install);
  } catch (error) {
    remove();
    throw error;
  }
  return { dir, run, succeeds, remove };
}
