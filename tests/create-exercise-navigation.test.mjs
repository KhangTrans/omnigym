import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../src/components/admin/exercises/CreateExerciseForm.tsx', import.meta.url), 'utf8');

test('create exercise keeps the back and form cancel actions without a duplicate header cancel', () => {
  const [header, form] = source.split('<form onSubmit={handleSubmit}');
  assert.ok(form);
  assert.match(header, /Back to Exercise Library/);
  assert.doesNotMatch(header, />\s*Cancel\s*</);
  assert.match(form, />\s*Cancel\s*</);
});
