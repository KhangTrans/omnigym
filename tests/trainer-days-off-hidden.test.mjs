import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

test('trainer navigation and dashboard do not link to the unavailable days off page', () => {
  for (const path of ['app/trainer/layout.tsx', 'components/trainer/dashboard/TrainerDashboard.tsx']) {
    assert.ok(!read(path).includes('/trainer/days-off'), `${path} links to days off`);
  }
});

test('the old days off route redirects to the training calendar', () => {
  const page = read('app/trainer/days-off/page.tsx');
  assert.match(page, /redirect\(["']\/trainer\/calendar["']\)/);
  assert.doesNotMatch(page, /<TrainerDaysOff\s*\/>/);
});
