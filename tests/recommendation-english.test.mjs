import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('recommendation page exposes English labels and an unreserved-slot notice', () => {
  const page = read('../src/app/(client)/trainer-recommendation/page.tsx');
  assert.match(page, /Find Matching Trainers/);
  assert.match(page, /Maximum Budget Per 1-on-1 Session/);
  assert.match(page, /not reserved/);
  assert.doesNotMatch(page, /Gợi ý Huấn Luyện Viên Phù Hợp/);
});

test('recommendation card and sidebar expose English actions', () => {
  const card = read('../src/components/customer/trainers/recommendation/TrainerRecommendationResultCard.tsx');
  const layout = read('../src/app/(client)/layout.tsx');
  assert.match(card, /Select Trainer & View Package/);
  assert.match(layout, /name: "Trainer Recommendation"/);
});

test('all five goal choices retain their codes and English labels', () => {
  const options = read('../src/components/customer/trainers/recommendation/recommendation-utils.ts');
  for (const code of ['FAT_LOSS', 'MUSCLE_GAIN', 'STRENGTH', 'ENDURANCE', 'REHABILITATION']) {
    assert.ok(options.includes(`code: "${code}"`));
  }
  assert.match(options, /Fat Loss & Weight Control/);
  assert.match(options, /Rehabilitation & Posture/);
});
