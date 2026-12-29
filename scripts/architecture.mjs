import { globSync, readFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path';

import ts from 'typescript';

function readWorkspaces(root) {
  const workspaces = new Map();
  for (const file of globSync('{apps,packages}/*/package.json', { cwd: root })) {
    const dir = dirname(file);
    const app = dirname(dir) === 'apps';
    const nodeApp = basename(dir) === 'cli' || basename(dir).endsWith('-e2e');
    const pkg = JSON.parse(readFileSync(join(root, file), 'utf8'));
    const appRuntime = nodeApp ? 'node-only' : 'browser-only';
    const runtime = pkg.runtime ?? (app ? appRuntime : 'universal');
    const dependencies = new Set(
      Object.keys({
        ...pkg.dependencies,
        ...pkg.optionalDependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      }),
    );
    workspaces.set(pkg.name, { file, dir, app, runtime, dependencies });
  }
  return workspaces;
}

// Include re-exports, import types and literal dynamic imports. Config files
// outside src run in Node regardless of the workspace's runtime.
function visitImports(path, check) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
  );
  function visit(node) {
    let spec;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      spec = node.moduleSpecifier;
    } else if (ts.isImportTypeNode(node)) {
      spec = node.argument.literal;
    } else if (ts.isExternalModuleReference(node)) {
      spec = node.expression;
    } else if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (callee.kind === ts.SyntaxKind.ImportKeyword || callee.text === 'require') {
        spec = node.arguments[0];
      }
    }
    if (spec && ts.isStringLiteralLike(spec)) {
      check(
        spec.text,
        source.getLineAndCharacterOfPosition(spec.getStart(source)).line + 1,
      );
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

export function checkArchitecture(root) {
  const errors = [];
  const workspaces = readWorkspaces(root);
  const visited = new Set();

  // Check the build graph even if a declared dependency is currently unused.
  function checkGraph(name, stack) {
    if (stack.includes(name)) {
      errors.push(`Workspace cycle: ${[...stack, name].join(' -> ')}`);
      return;
    }
    if (visited.has(name)) return;
    visited.add(name);
    const { file, runtime, dependencies } = workspaces.get(name);
    if (!['browser-only', 'node-only', 'universal'].includes(runtime)) {
      errors.push(`${file}: invalid runtime "${runtime}"`);
    }
    for (const dep of dependencies) {
      const target = workspaces.get(dep);
      if (!target) continue;
      if (target.app) {
        errors.push(`${file}: move shared code out of app "${dep}" into packages/`);
      } else if (target.runtime !== 'universal' && target.runtime !== runtime) {
        errors.push(
          `${file}: ${runtime} cannot depend on ${target.runtime} package "${dep}"`,
        );
      }
      checkGraph(dep, [...stack, name]);
    }
  }

  for (const [name, { dir, runtime, dependencies }] of workspaces) {
    checkGraph(name, []);
    const files = globSync('src/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}', {
      cwd: join(root, dir),
    });
    for (const file of files) {
      const path = join(root, dir, file);
      visitImports(path, (spec, line) => {
        const at = `${join(dir, file)}:${line}: "${spec}"`;
        if (spec.startsWith('.') || isAbsolute(spec)) {
          if (!resolve(dirname(path), spec).startsWith(resolve(root, dir) + sep)) {
            errors.push(`${at} leaves the workspace. Import a package by name instead.`);
          }
        } else if (isBuiltin(spec) || spec.startsWith('node:')) {
          if (runtime !== 'node-only') {
            errors.push(`${at} requires a node-only workspace`);
          }
        } else {
          const dep = spec.split('/', spec.startsWith('@') ? 2 : 1).join('/');
          if (workspaces.has(dep) && dep !== spec) {
            errors.push(`${at} is a deep import. Use the public "${dep}" entry point.`);
          }
          if (dep !== name && !dependencies.has(dep)) {
            errors.push(`${at} is undeclared in ${dir}/package.json`);
          }
        }
      });
    }
  }
  return errors;
}

if (import.meta.main) {
  const errors = checkArchitecture(process.cwd());
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}
