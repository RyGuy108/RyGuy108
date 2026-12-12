import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStats, longestStreak, languageShares, persona } from "../scripts/stats.mjs";
import { profileCard, PALETTES } from "../scripts/card.mjs";
import { esc } from "../scripts/format.mjs";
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

test("highlights add up every contribution year", () => {
  const h = stats.highlights;
  assert.equal(h.since, 2025); // 2024 had no contributions
  assert.equal(h.contributions, 102 + 15);
  assert.equal(h.privateContributions, 5);
  assert.equal(h.commits, 14);
  assert.equal(h.activeDays, 6); // 2026-01-01 counts once, from the 2026 year
  assert.equal(h.longestStreak, 4); // Dec 30, Dec 31, Jan 1, Jan 2
  assert.deepEqual(h.busiestDay, { date: "2026-03-04", count: 9 });
  assert.equal(h.busiestMonth.name, "March 2026");
  assert.equal(h.prsMerged, 9);
  assert.deepEqual(h.topRepos, [{ name: "b", commits: 8 }, { name: "a", commits: 7 }]);
});

test("private repos never appear by name", () => {
  assert.ok(!stats.highlights.topRepos.some((r) => r.name === "secret"));
  assert.ok(!profileCard(stats, { about: [], contact: [] }, "x", "2026-12-12").includes("secret"));
});

test("commit hours use the configured time zone", () => {
  // 04:10Z and 05:30Z are 10 PM and 11 PM the evening before in Chicago.
  assert.equal(stats.highlights.hours[22], 1);
  assert.equal(stats.highlights.hours[23], 1);
  assert.equal(persona(stats.highlights.hours).name, "Evening coder");
});

test("language shares leave out notebooks", () => {
  const shares = languageShares([{ name: "Jupyter Notebook", bytes: 900 }, { name: "Python", bytes: 300 }, { name: "C++", bytes: 100 }]);
  assert.deepEqual(shares.map((s) => s.name), ["Python", "C++"]);
  assert.equal(shares[0].share, 0.75);
});

test("the card escapes text, keeps the art, and says the score is not a GitHub rank", () => {
  const config = { host: "octo@cat", about: [["School", "A & M"]], contact: [["Site", "<x>"]] };
  const art = "  /\\\n <oo>\n";
  for (const name of Object.keys(PALETTES)) {
    const card = profileCard(stats, config, art, "2026-12-12", name);
    assert.ok(card.includes("not a GitHub rank"), name);
    assert.ok(card.includes("since 2025"), name);
    assert.ok(card.includes("A &amp; M") && card.includes("&lt;x&gt;") && card.includes("&lt;oo&gt;"), name);
    assert.ok(!card.includes("Octo <Cat>") && !/undefined|NaN/.test(card), name);
  }
  assert.equal(esc(`"<&>'`), "&quot;&lt;&amp;&gt;&#39;");
});
