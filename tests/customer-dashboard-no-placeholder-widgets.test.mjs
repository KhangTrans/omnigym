import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const dashboard = readFileSync(new URL('../src/app/(client)/dashboard/page.tsx', import.meta.url), 'utf8');

test('dashboard omits placeholder insights and newsletter widgets', () => {
  assert.doesNotMatch(dashboard, /Training Insights|OmniGym Newsletter|latestArticles/);
  assert.match(dashboard, /Personal Trainers/);
});
