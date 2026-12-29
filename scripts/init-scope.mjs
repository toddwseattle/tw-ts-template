// Replaces the package scope everywhere in the repo: names, imports, path aliases and docs.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = `Usage: pnpm init-scope @your-scope [--dry-run]
Use lowercase letters, digits and hyphens.`;
const CODE = /\.[cm]?[jt]sx?$/;
const LOCKFILE = 'pnpm-lock.yaml';
// Keep the non-Git fallback aligned with .gitignore.
const SKIP = [
  '.git',
  'node_modules',
  'dist',
  'coverage',
  '.vitest',
  'playwright-report',
  'test-results',
  '.DS_Store',
];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(...args) {
  const options = { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' };
  if (spawnSync('pnpm', args, options).status !== 0) {
    fail(`\nEvery file now uses ${to}, but a follow-up step failed. Fix the error above, then run:
  pnpm install --no-frozen-lockfile
  pnpm lint:fix
  pnpm lint:format`);
  }
}

function walk(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.includes(entry.name) || /^\.env(?:$|\..*local$)|\.log$/.test(entry.name)) {
      return [];
    }
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

// Git knows which files are ours, unless the template was copied and isn't in a repository yet,
// or is in a folder that an outer repository ignores
function listFiles() {
  try {
    const args = ['ls-files', '--cached', '--others', '--exclude-standard', '-z'];
    const options = { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    const files = execFileSync('git', args, options).split('\0').filter(Boolean);
    if (files.includes('package.json')) return files;
  } catch {
    // Not a git repository
  }
  return walk('.');
}

// The scope as a whole word: not part of a longer scope or an email address
const wholeWord = (scope) => new RegExp(`(?<![\\w.@-])${scope}(?![\\w-]|\\.\\w)`, 'g');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const [to, ...extra] = args.filter((arg) => arg !== '--dry-run');
if (!/^@[a-z0-9][a-z0-9-]*$/.test(to ?? '') || extra.length > 0) fail(USAGE);

const texts = new Map();
for (const path of listFiles()) {
  const file = join(root, path);
  if (!existsSync(file) || !lstatSync(file).isFile()) continue;
  const content = readFileSync(file);
  if (!content.includes(0)) texts.set(path, content.toString('utf8')); // Skips binary files
}

const scopes = new Set();
for (const [path, text] of texts) {
  if (!/^packages[\\/][^\\/]+[\\/]package\.json$/.test(path)) continue;
  const { name = '' } = JSON.parse(text);
  if (name.startsWith('@')) scopes.add(name.split('/')[0]);
}
if (scopes.size !== 1) {
  fail(
    `Expected the packages in packages/ to share one scope, but found: ${[...scopes].join(', ') || 'none'}`,
  );
}
const [from] = scopes;
if (from === to) {
  console.log(`The scope is already ${to}.`);
  process.exit(0);
}
// Otherwise a later rename would also change that dependency or CSS rule, such as @media
for (const [path, text] of texts) {
  if ((path === LOCKFILE || path.endsWith('.css')) && wholeWord(to).test(text)) {
    fail(`${to} already means something else in ${path}. Choose another scope.`);
  }
}

// Nothing is written before this point
const changed = [];
for (const [path, text] of texts) {
  if (path === LOCKFILE) continue; // pnpm install updates it
  let result = text.replace(wholeWord(from), () => to);
  if (path === 'AGENTS.md') {
    result = result.replace(/> \*\*First use:\*\*.*\r?\n(>.*\r?\n)*\r?\n/, '');
  }
  if (result === text) continue;
  if (!dryRun) writeFileSync(join(root, path), result);
  changed.push(path);
}

if (dryRun) {
  console.log(`Would rename ${from} to ${to} in ${changed.length} files:`);
  console.log(changed.join('\n'));
  console.log('Would then update the lockfile and format the changed files.');
  process.exit(0);
}

run('install', '--no-frozen-lockfile');
// The new name can change import order and line lengths
run('exec', 'prettier', '--write', '--ignore-unknown', '--log-level=warn', ...changed);
const code = changed.filter((path) => CODE.test(path));
if (code.length > 0) run('exec', 'eslint', '--fix', ...code);

console.log(`\nRenamed ${from} to ${to} in ${changed.length} files. Next: pnpm verify`);
