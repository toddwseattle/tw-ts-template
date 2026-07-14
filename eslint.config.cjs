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

module.exports = [
  { ignores: ['**/node_modules/', '**/dist/', '**/*.log', '**/*.d.ts'] },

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

  // Shared packages source: no Node built-ins (must run in browser AND Node)
  // Excludes *.config.ts — those run in Node and may use Node built-ins
  {
    files: ['packages/**/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'fs',
                'fs/*',
                'path',
                'os',
                'child_process',
                'net',
                'crypto',
                'http',
                'https',
                'stream',
                'buffer',
                'readline',
                'worker_threads',
                'cluster',
                'dgram',
                'dns',
                'tls',
                'zlib',
                'vm',
                'assert',
                'perf_hooks',
                'async_hooks',
                'inspector',
                'v8',
                'module',
                'node:*',
              ],
              message:
                'Node built-ins are not allowed in packages/ — these must run in browser and Node environments. Move Node-specific logic to apps/cli or apps/api.',
            },
          ],
        },
      ],
    },
  },
];
