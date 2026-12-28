// Creates packages/<name>, using packages/shared-types as the template so that versions,
// compiler settings and test configuration never drift from it.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import prettier from 'prettier';

const TYPES = ['universal', 'node-only', 'browser-only'];
const USAGE = `Usage: pnpm add-library <name> <${TYPES.join(' | ')}> [--zod]`;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(message);
  process.exit(1);
}

const read = (path) => readFile(join(root, path), 'utf8');
const readJson = async (path) => JSON.parse(await read(path));

async function write(path, content) {
  const file = join(root, path);
  const text = typeof content === 'string' ? content : JSON.stringify(content);
  const options = await prettier.resolveConfig(file);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, await prettier.format(text, { ...options, filepath: file }));
}

// Fails loudly if a template file changed shape, instead of generating a broken package
function replaceOnce(text, from, to, path) {
  if (text.split(from).length !== 2) fail(`Expected exactly one "${from}" in ${path}`);
  return text.replace(from, () => to);
}

function parseCommand() {
  try {
    return parseArgs({ allowPositionals: true, options: { zod: { type: 'boolean' } } });
  } catch (error) {
    return fail(`${error.message}\n${USAGE}`);
  }
}

const { positionals, values } = parseCommand();
const [name, type, ...extra] = positionals;

if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name ?? '')) {
  fail(`Package name must be kebab-case.\n${USAGE}`);
}
if (!TYPES.includes(type) || extra.length > 0) fail(USAGE);

const dir = `packages/${name}`;
if (existsSync(join(root, dir))) fail(`${dir} already exists`);

const template = 'packages/shared-types';
const nodeOnly = type === 'node-only';
const browserOnly = type === 'browser-only';

// Read and check everything before writing anything
const pkg = await readJson(`${template}/package.json`);
const tsconfig = await readJson(`${template}/tsconfig.json`);
const tsconfigTest = await readJson(`${template}/tsconfig.test.json`);
const base = await readJson('tsconfig.base.json');
let vitestConfig = await read(`${template}/vitest.config.ts`);
let eslintConfig = await read('eslint.config.cjs');

const scope = pkg.name.split('/')[0];
const fullName = `${scope}/${name}`;

pkg.name = fullName;
const zod = pkg.dependencies?.zod;
if (values.zod && !zod) {
  fail(
    `${template} no longer depends on zod. Run this without --zod, then add zod yourself.`,
  );
}
if (values.zod) pkg.dependencies = { zod };
else delete pkg.dependencies;
if (nodeOnly) {
  const cli = await readJson('apps/cli/package.json');
  pkg.devDependencies['@types/node'] = cli.devDependencies['@types/node'];
  tsconfig.compilerOptions.types.push('node');
  tsconfigTest.compilerOptions.types.push('node');
  eslintConfig = replaceOnce(
    eslintConfig,
    'const nodeOnlyPackages = [',
    `const nodeOnlyPackages = ['${name}', `,
    'eslint.config.cjs',
  );
}
if (browserOnly) {
  const web = await readJson('apps/web/package.json');
  pkg.devDependencies.jsdom = web.devDependencies.jsdom;
  for (const { compilerOptions } of [tsconfig, tsconfigTest]) {
    compilerOptions.lib = ['DOM', 'DOM.Iterable', 'ESNext'];
    compilerOptions.jsx = 'react-jsx';
  }
  vitestConfig = replaceOnce(
    vitestConfig,
    "environment: 'node'",
    "environment: 'jsdom'",
    `${template}/vitest.config.ts`,
  );
}
base.compilerOptions.paths[fullName] = [`./${dir}/src/index.ts`];
base.compilerOptions.paths[`${fullName}/*`] = [`./${dir}/src/*`];

const camel = name.replace(/-(.)/g, (_, char) => char.toUpperCase());
const fn = `${camel}Ready`;

await write(`${dir}/package.json`, pkg);
await write(`${dir}/tsconfig.json`, tsconfig);
await write(`${dir}/tsconfig.test.json`, tsconfigTest);
await write(`${dir}/vitest.config.ts`, vitestConfig);
await write(`${dir}/src/index.ts`, `export * from './lib/${name}';`);
await write(
  `${dir}/src/lib/${name}.ts`,
  `export function ${fn}(): boolean { return true; }`,
);
await write(
  `${dir}/src/lib/${name}.test.ts`,
  `import { ${fn} } from './${name}';

  describe('${fn}', () => {
    it('is a stub to replace', () => { expect(${fn}()).toBe(true); });
  });`,
);
await write(
  `${dir}/AGENTS.md`,
  `# AGENTS.md — ${dir}

  TODO: one line on what this package is for. Type: ${type}.

  - TODO: rules a reader couldn't guess from the code
  `.replace(/^ +/gm, ''),
);
await write(`${dir}/CLAUDE.md`, '@AGENTS.md\n');
await write('tsconfig.base.json', base);
if (nodeOnly) await write('eslint.config.cjs', eslintConfig);

const install = spawnSync('pnpm', ['install', '--no-frozen-lockfile'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (install.status !== 0) {
  fail(`Created ${dir}, but pnpm install failed. Fix the cause, then run pnpm install.`);
}

console.log(`\nCreated ${dir} as ${fullName} (${type}).
Next: pnpm --filter <app> add ${fullName}@workspace:*`);
