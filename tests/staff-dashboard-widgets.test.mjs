import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../src/components/admin/dashboard/StaffDashboardView.tsx', import.meta.url), 'utf8');

test('staff dashboard omits the placeholder newly registered members widget', () => {
  assert.doesNotMatch(source, /Newly Registered Members|New clients for onboarding|Member list/);
});

test('staff dashboard does not fabricate hourly traffic values', () => {
  assert.match(source, /if \(todayCheckIns\.hourlyDensity && todayCheckIns\.hourlyDensity\.length > 0\)/);
  assert.match(source, /return \[\];/);
  assert.doesNotMatch(source, /hourLabel: "18:00", volume: 28/);
  assert.match(source, /No check-in data available for today/);
});
