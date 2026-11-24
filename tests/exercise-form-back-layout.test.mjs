import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

test('exercise create and edit forms use a standalone back link above the title', () => {
  for (const file of ['components/admin/exercises/CreateExerciseForm.tsx', 'components/admin/exercises/EditExerciseForm.tsx']) {
    const source = read(file);
    assert.match(source, /inline-flex items-center gap-1\.5 text-sm[\s\S]*ArrowLeft/);
    assert.doesNotMatch(source, /p-2 rounded-lg bg-zinc-900[\s\S]*ArrowLeft/);
  }
});
