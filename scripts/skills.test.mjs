import assert from 'node:assert/strict';
import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { test } from 'node:test';

test('Codex and Claude discover the same project skills', () => {
  const skills = readdirSync('.claude/skills').sort();
  assert.deepEqual(readdirSync('.agents/skills').sort(), skills);
  for (const name of skills) {
    const link = `.agents/skills/${name}`;
    // Windows Git may materialize symlinks as text files (core.symlinks=false).
    if (process.platform === 'win32' && lstatSync(link).isFile()) {
      assert.equal(readFileSync(link, 'utf8'), `../../.claude/skills/${name}`);
      continue;
    }
    assert.equal(
      realpathSync(`${link}/SKILL.md`),
      realpathSync(`.claude/skills/${name}/SKILL.md`),
    );
  }
});
