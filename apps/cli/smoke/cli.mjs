// Runs the built CLI in a real Node process. Unit tests import from src/, so they cannot
// catch a dist/main.js that builds but fails to resolve its imports.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const main = fileURLToPath(new URL('../dist/main.js', import.meta.url));
const run = (...args) =>
  spawnSync(process.execPath, [main, ...args], { encoding: 'utf8' });

test('hello defaults to world without a positional argument', () => {
  const { status, stdout, stderr } = run('hello');
  assert.equal(status, 0, stderr);
  assert.equal(stdout.trim(), 'Hello, world!');
});

test('hello prints a greeting', () => {
  const { status, stdout, stderr } = run('hello', 'Alice');
  assert.equal(status, 0, stderr);
  assert.equal(stdout.trim(), 'Hello, Alice!');
});

test('hello rejects an empty name', () => {
  const { status, stderr } = run('hello', '');
  assert.equal(status, 1);
  assert.match(stderr, /Name is required/);
});

test('--help lists commands', () => {
  const { status, stdout, stderr } = run('--help');
  assert.equal(status, 0, stderr);
  assert.match(stdout, /hello \[name\]/);
});
