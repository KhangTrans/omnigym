import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');

test('Gym Info navigation and content omit the static Olympic Equipment tab', () => {
  const navigation = read('components/customer/gym-info/GymNavTabs.tsx');
  const page = read('app/(client)/gym-info/page.tsx');
  assert.doesNotMatch(navigation, /Olympic Equipment|"equipment"/);
  assert.doesNotMatch(page, /GymEquipmentTab|activeTab === "equipment"/);
  assert.match(navigation, /Overview & Facility/);
});
