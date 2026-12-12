import { test } from "node:test";
import assert from "node:assert/strict";
import { credit, builderScore, METRICS } from "../scripts/score.mjs";

test("credit is 0 at zero, 50% at the half point, and never reaches 1", () => {
  assert.equal(credit(0, 10), 0);
  assert.equal(credit(10, 10), 0.5);
  assert.equal(credit(20, 10), 0.75);
  assert.ok(credit(1e6, 10) <= 1);
  assert.equal(credit(-5, 10), 0);
});

test("score is 50 when every metric sits at its half point", () => {
  const stats = Object.fromEntries(METRICS.map((m) => [m.key, m.half]));
  assert.equal(builderScore(stats).score, 50);
});

test("score uses only the listed metrics", () => {
  const stats = Object.fromEntries(METRICS.map((m) => [m.key, 0]));
  assert.equal(builderScore({ ...stats, stars: 1e9, followers: 1e9 }).score, 0);
});
