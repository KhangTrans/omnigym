import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

test('data refresh controls share one visual class and keep the Refresh label', () => {
  const files = [
    'app/(client)/body-metrics/page.tsx',
    'app/(client)/notifications/page.tsx',
    'app/(client)/nutrition-plan/page.tsx',
    'app/admin/exercises/page.tsx',
    'components/admin/blogs/BlogManagement.tsx',
    'components/trainer/lesson-plans/TrainerLessonPlans.tsx',
    'components/trainer/exercises/TrainerExercises.tsx',
  ];
  for (const file of files) {
    const source = read(file);
    assert.match(source, /refresh-data-button/);
    assert.doesNotMatch(source, /Syncing\.\.\./);
  }
});

test('chat refresh controls remain outside the shared data refresh styling', () => {
  assert.doesNotMatch(read('app/(client)/messages/page.tsx'), /refresh-data-button/);
  assert.doesNotMatch(read('components/trainer/chat/TrainerChat.tsx'), /refresh-data-button/);
});

test('standard exercise refresh explicitly revalidates and is a non-submit button', () => {
  const source = read('app/admin/exercises/page.tsx');
  assert.match(source, /void mutate\(undefined, \{ revalidate: true \}\)/);
  assert.match(source, /type="button"[\s\S]*?title="Refresh exercise list"/);
});

test('facility and exercise refresh buttons force revalidation and expose loading state', () => {
  const facilities = read('components/admin/facilities/FacilityManagement.tsx');
  assert.match(facilities, /void mutate\(undefined, \{ revalidate: true \}\)/);
  assert.match(facilities, /disabled=\{isValidating\}/);
  const exercises = read('app/admin/exercises/page.tsx');
  assert.match(exercises, /isValidating, mutate/);
  assert.match(exercises, /disabled=\{isValidating\}/);
});

test('trainer schedule and revenue refresh actions are mounted in page headers', () => {
  assert.match(read('app/admin/schedule/page.tsx'), /id="trainer-schedule-refresh-action"/);
  assert.match(read('components/admin/schedule/TrainerScheduleView.tsx'), /createPortal\([\s\S]*?handleRefresh[\s\S]*?refreshTarget/);
  assert.match(read('app/admin/payments/page.tsx'), /id="payment-statistics-refresh-action"/);
  assert.match(read('components/admin/payments/PaymentStatisticsTab.tsx'), /createPortal\([\s\S]*?fetchStatistics\(\)[\s\S]*?refreshTarget/);
});

test('revenue statistics filter does not render a Reset action', () => {
  const filter = read('components/admin/payments/PaymentStatisticsFilter.tsx');
  assert.doesNotMatch(filter, /RotateCcw|>Reset<|onReset/);
});

test('review moderation places one active-tab Refresh in the page header', () => {
  const source = read('components/admin/blog-reviews/BlogReviewManagement.tsx');
  assert.match(source, /Review Moderation[\s\S]*?activeTab === "review"[\s\S]*?fetchGymReviews/);
  assert.match(source, /activeTab === "trainer_review"[\s\S]*?fetchTrainerReviews/);
  assert.doesNotMatch(source, /<h3 className="text-sm font-semibold text-white">Gym Reviews<\/h3>[\s\S]*?refresh-data-button/);
  assert.doesNotMatch(source, /<h3 className="text-sm font-semibold text-white">Trainer Reviews<\/h3>[\s\S]*?refresh-data-button/);
});

test('refresh loading icons spin without changing to a green loading color', () => {
  const files = [
    'app/(client)/notifications/page.tsx',
    'app/(client)/body-metrics/page.tsx',
    'app/(client)/packages/page.tsx',
    'components/admin/facilities/FacilityManagement.tsx',
    'components/admin/blog-reviews/BlogReviewManagement.tsx',
    'components/admin/schedule/TrainerScheduleView.tsx',
  ];
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /Refresh[\s\S]{0,180}animate-spin text-emerald-400/);
  }
});
