import assert from 'node:assert/strict';
import { readdirSync, realpathSync } from 'node:fs';
import { test } from 'node:test';

test('Codex and Claude discover the same project skills', () => {
  const skills = readdirSync('.claude/skills').sort();
  assert.deepEqual(readdirSync('.agents/skills').sort(), skills);
  for (const name of skills) {
    assert.equal(
      realpathSync(`.agents/skills/${name}/SKILL.md`),
      realpathSync(`.claude/skills/${name}/SKILL.md`),
    );
  }
});
