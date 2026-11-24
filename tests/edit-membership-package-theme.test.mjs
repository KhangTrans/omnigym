import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../src/components/admin/packages/EditMembershipPackageModal.tsx', import.meta.url), 'utf8');

test('membership package edit modal uses emerald instead of amber accents', () => {
  assert.doesNotMatch(source, /\b(?:bg|border|text|focus:border|hover:bg)-amber-/);
  assert.match(source, /bg-emerald-500\/10 border border-emerald-500\/20.*text-emerald-400/);
  assert.match(source, /bg-emerald-500\/10 border-emerald-500\/50 text-emerald-400/);
  assert.match(source, /bg-emerald-500 hover:bg-emerald-600/);
  assert.match(source, /focus:border-emerald-500/);
});
