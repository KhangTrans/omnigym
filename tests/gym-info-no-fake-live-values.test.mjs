import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const hero = fs.readFileSync("src/components/customer/gym-info/GymHeroBanner.tsx", "utf8");
const page = fs.readFileSync("src/app/(client)/gym-info/page.tsx", "utf8");
const dashboard = fs.readFileSync("src/app/(client)/dashboard/page.tsx", "utf8");

test("gym pages do not render fabricated occupancy or temperature indicators", () => {
  assert.doesNotMatch(hero, /currentOccupancy|gymInfo\.temp|Floor Temp|Air Quality/);
  assert.doesNotMatch(page, /currentOccupancy|temp:\s*["']22°C["']/);
  assert.doesNotMatch(dashboard, /occupancy:\s*86|Current density|gymInfo\.occupancy/);
});
