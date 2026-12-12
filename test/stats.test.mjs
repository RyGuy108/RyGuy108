import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStats, longestStreak, languageShares, persona } from "../scripts/stats.mjs";
import { THEMES } from "../scripts/themes/index.mjs";
import { esc } from "../scripts/themes/common.mjs";
import { rawFixture } from "./fixture.mjs";

const stats = computeStats(rawFixture(), { timeZone: "America/Chicago" });

test("streak counts consecutive days", () => {
  assert.equal(longestStreak([{ contributionCount: 1 }, { contributionCount: 1 }, { contributionCount: 0 }, { contributionCount: 1 }]), 2);
});

test("score inputs come straight from the API data", () => {
  assert.equal(stats.pullRequests, 7);
  assert.equal(stats.projects, 3);
  assert.equal(stats.mergedPRs, 9);
  assert.equal(stats.contributions, 6);
  assert.equal(stats.languages, 3);
  assert.equal(stats.activeDays, 3);
});

test("wrapped stats cover only the wrapped year", () => {
  const w = stats.wrapped;
  assert.equal(w.contributions, 15);
  assert.equal(w.privateContributions, 4);
  assert.equal(w.activeDays, 4); // the 2025-12-31 day is outside the year
  assert.deepEqual(w.busiestDay, { date: "2026-03-04", count: 9 });
  assert.equal(w.busiestMonth.name, "March");
  assert.equal(w.prsMerged, 5);
});

test("private repos never appear by name", () => {
  assert.deepEqual(stats.wrapped.topRepos.map((r) => r.name), ["a", "b"]);
  for (const t of Object.values(THEMES)) assert.ok(!t.wrappedCard(stats, "2026-12-12").includes("secret"));
});

test("commit hours use the configured time zone", () => {
  // 04:10Z and 05:30Z are 10 PM and 11 PM the evening before in Chicago.
  assert.equal(stats.wrapped.hours[22], 1);
  assert.equal(stats.wrapped.hours[23], 1);
  assert.equal(persona(stats.wrapped.hours).name, "Evening coder");
});

test("language shares leave out notebooks", () => {
  const shares = languageShares([{ name: "Jupyter Notebook", bytes: 900 }, { name: "Python", bytes: 300 }, { name: "C++", bytes: 100 }]);
  assert.deepEqual(shares.map((s) => s.name), ["Python", "C++"]);
  assert.equal(shares[0].share, 0.75);
});

test("every theme escapes text and says the score is not a GitHub rank", () => {
  for (const [name, t] of Object.entries(THEMES)) {
    const card = t.statsCard(stats, "2026-12-12");
    assert.ok(card.includes("not a GitHub rank"), name);
    assert.ok(!card.includes("Octo <Cat>"), name);
    assert.ok(t.wrappedCard(stats, "2026-12-12").includes("2026"), name);
  }
  assert.equal(esc(`"<&>'`), "&quot;&lt;&amp;&gt;&#39;");
});
