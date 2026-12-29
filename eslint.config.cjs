const { globSync, readFileSync } = require('node:fs');
const { builtinModules } = require('node:module');
const { basename, dirname, join } = require('node:path');

const simpleImportSort = require('eslint-plugin-simple-import-sort');
const prettier = require('eslint-plugin-prettier');
const globals = require('globals');
const tsParser = require('@typescript-eslint/parser');
const js = require('@eslint/js');
const { FlatCompat } = require('@eslint/eslintrc');

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
});

const cleanGlobals = (g) =>
  Object.fromEntries(Object.entries(g).map(([k, v]) => [k.trim(), v]));

// Matches `fs`, `fs/promises`, `node:fs`, but not local files such as `./path`
const nodeBuiltins = `^(node:.*|(${builtinModules.join('|')})(/.*)?)$`;

// The generator and the dependency graph use the same runtime field.
const nodeOnlyPackages = globSync('packages/*/package.json', { cwd: __dirname })
  .filter(
    (file) =>
      JSON.parse(readFileSync(join(__dirname, file), 'utf8')).runtime === 'node-only',
  )
  .map((file) => basename(dirname(file)));

module.exports = [
  {
    ignores: [
      '**/node_modules/',
      '**/dist/',
      '**/coverage/',
      '**/.vitest/',
      '**/playwright-report/',
      '**/test-results/',
      '**/*.log',
      '**/*.d.ts',
    ],
  },

  // Base config for all TS/TSX files
  ...compat.extends(
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ),
  {
    plugins: { 'simple-import-sort': simpleImportSort, prettier },
    languageOptions: {
      globals: {
        ...cleanGlobals(globals.browser),
        ...cleanGlobals(globals.node),
      },
      parser: tsParser,
      ecmaVersion: 2022,
      sourceType: 'module',
    },
    rules: {
      'prettier/prettier': ['error', {}, { usePrettierrc: true }],
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },

  // React rules for apps/web
  ...compat
    .extends('plugin:react/recommended', 'plugin:jsx-a11y/recommended')
    .map((c) => ({
      ...c,
      files: ['apps/web/**/*.{ts,tsx}'],
    })),
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    settings: { react: { version: 'detect' } },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
    },
  },

  // CJS config files must use require()
  {
    files: ['*.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },

  // Shared packages source: no Node built-ins, except in nodeOnlyPackages
  // Excludes *.config.ts — those run in Node and may use Node built-ins
  {
    files: ['packages/**/src/**/*.{ts,tsx}', 'apps/web/src/**/*.{ts,tsx}'],
    ignores: nodeOnlyPackages.map((name) => `packages/${name}/**`),
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: nodeBuiltins,
              message: 'Move Node-specific logic to the CLI or a node-only package.',
            },
          ],
        },
      ],
    },
  },
];
