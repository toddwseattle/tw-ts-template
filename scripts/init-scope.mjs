// Replaces the package scope everywhere in the repo: names, imports, path aliases and docs.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = 'Usage: pnpm init-scope @your-scope';
const TEXT = /\.(astro|cjs|css|html|js|json|jsx|md|mdx|mjs|mts|ts|tsx|ya?ml)$/;
const CODE = /\.(cjs|js|jsx|mjs|ts|tsx)$/;
const SKIP = ['node_modules', 'dist', 'coverage', '.git'];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(...args) {
  const options = { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' };
  if (spawnSync('pnpm', args, options).status !== 0) {
    fail(
      `The scope was renamed, but \`pnpm ${args[0]}\` failed. Fix the cause and rerun it.`,
    );
  }
}

function walk(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (!entry.isDirectory()) return [path];
    return SKIP.includes(entry.name) ? [] : walk(path);
  });
}

// Git knows which files are ours. A copy of the template may not be a git repository yet.
function listFiles() {
  try {
    const args = ['ls-files', '--cached', '--others', '--exclude-standard', '-z'];
    const options = { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', args, options).split('\0').filter(Boolean);
  } catch {
    return walk('.');
  }
}

const [to, ...extra] = process.argv.slice(2);
if (!/^@[a-z0-9][a-z0-9-]*$/.test(to ?? '') || extra.length > 0) fail(USAGE);

const read = (path) => readFileSync(join(root, path), 'utf8');
const [from] = JSON.parse(read('packages/shared-types/package.json')).name.split('/');
if (from === to) {
  console.log(`The scope is already ${to}.`);
  process.exit(0);
}
// Sharing a scope with a dependency would make a later rename change that dependency too
if (read('pnpm-lock.yaml').includes(`${to}/`)) {
  fail(`${to} is the scope of an npm package this repo uses. Choose another.`);
}

// The scope as a whole word: not part of a longer scope or an email address
const pattern = new RegExp(`(?<![\\w.@-])${from}(?![\\w-]|\\.\\w)`, 'g');
const changed = listFiles().filter((path) => {
  const file = join(root, path);
  if (!TEXT.test(path) || path.endsWith('pnpm-lock.yaml')) return false;
  if (!existsSync(file) || !lstatSync(file).isFile()) return false;
  const before = readFileSync(file, 'utf8');
  const after = before.replace(pattern, () => to);
  if (after !== before) writeFileSync(file, after);
  return after !== before;
});

const agents = read('AGENTS.md');
const withoutNotice = agents.replace(/> \*\*First use:\*\*.*\n(>.*\n)*\n/, '');
if (withoutNotice !== agents) writeFileSync(join(root, 'AGENTS.md'), withoutNotice);

run('install', '--no-frozen-lockfile');
// The new name can change import order and line lengths
run('exec', 'prettier', '--write', '--log-level=warn', ...changed);
const code = changed.filter((path) => CODE.test(path));
if (code.length > 0) run('exec', 'eslint', '--fix', ...code);

console.log(`\nRenamed ${from} to ${to} in ${changed.length} files. Next: pnpm verify`);
