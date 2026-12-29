import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { checkArchitecture } from './architecture.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'architecture-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function add(dir, pkg, source = '') {
    mkdirSync(join(root, dir, 'src'), { recursive: true });
    writeFileSync(join(root, dir, 'package.json'), JSON.stringify(pkg));
    writeFileSync(join(root, dir, 'src/index.ts'), source);
  }
  return { add, check: () => checkArchitecture(root) };
}

test('accepts public imports, Node apps and declared testing tools', (t) => {
  const { add, check } = fixture(t);
  add('packages/types', { name: '@demo/types' });
  add('packages/db', { name: '@demo/db', runtime: 'node-only' }, "import 'fs/promises';");
  add(
    'apps/cli',
    { name: 'cli', dependencies: { '@demo/db': 'workspace:*' } },
    "import 'node:fs'; import '@demo/db';",
  );
  add('apps/web-e2e', { name: 'web-e2e' }, "import 'node:path';");
  add(
    'apps/web',
    {
      name: 'web',
      dependencies: { '@demo/types': 'workspace:*' },
      devDependencies: { '@testing-library/jest-dom': '*' },
    },
    "import '@demo/types'; import '@testing-library/jest-dom/vitest';",
  );
  assert.deepEqual(check(), []);
});

test('finds forbidden imports and reports source lines', (t) => {
  const { add, check } = fixture(t);
  add('packages/types', { name: '@demo/types' }, "export * from 'events';");
  add(
    'apps/web',
    { name: 'web' },
    [
      "// import 'node:ignored';",
      "import type { A } from '@demo/types';",
      "export { B } from '@demo/types/internal';",
      "import('../../cli/src/main');",
      "type C = import('node:fs').Stats;",
      "require('fs/promises');",
    ].join('\n'),
  );
  const errors = check().join('\n');
  assert.doesNotMatch(errors, /ignored/);
  assert.match(errors, /"events" requires a node-only/);
  assert.match(errors, /:2: .*undeclared/);
  assert.match(errors, /:3: .*deep import/);
  assert.match(errors, /:4: .*leaves the workspace/);
  assert.match(errors, /:5: .*requires a node-only/);
  assert.match(errors, /:6: .*requires a node-only/);
});

test('rejects sibling apps, incompatible runtimes and workspace cycles', (t) => {
  const { add, check } = fixture(t);
  add('apps/web', { name: 'web', dependencies: { cli: '*', db: '*' } });
  add('apps/cli', { name: 'cli', dependencies: { ui: '*' } });
  add('packages/db', { name: 'db', runtime: 'node-only', dependencies: { types: '*' } });
  add('packages/ui', { name: 'ui', runtime: 'browser-only' });
  add('packages/types', { name: 'types', dependencies: { db: '*' } });
  const errors = check().join('\n');
  assert.match(errors, /move shared code out of app "cli"/);
  assert.match(errors, /browser-only cannot depend on node-only/);
  assert.match(errors, /node-only cannot depend on browser-only/);
  assert.match(errors, /universal cannot depend on node-only/);
  assert.match(errors, /Workspace cycle: .* -> .* -> /);
});
