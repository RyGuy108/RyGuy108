import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStats, longestStreak, languageTotals } from "../scripts/stats.mjs";
import { statsCard, languagesCard, esc } from "../scripts/cards.mjs";

const day = (date, contributionCount) => ({ date, contributionCount });

const raw = {
  user: {
    login: "octo",
    name: "Octo <Cat>",
    contributionsCollection: {
      totalPullRequestContributions: 7,
      contributionCalendar: {
        totalContributions: 12,
        weeks: [
          { contributionDays: [day("2026-01-03", 0), day("2026-01-01", 2), day("2026-01-02", 3)] },
          { contributionDays: [day("2026-01-04", 4), day("2026-01-05", 3), day("2026-01-06", 0)] },
        ],
      },
    },
  },
  repos: [
    { name: "a", languages: { edges: [{ size: 300, node: { name: "Python", color: "#3572A5" } }, { size: 100, node: { name: "C++", color: "#f34b7d" } }] } },
    { name: "b", languages: { edges: [{ size: 100, node: { name: "Python", color: "#3572A5" } }] } },
    { name: "c", languages: { edges: [] } },
  ],
};

test("streak counts consecutive days in date order", () => {
  assert.equal(longestStreak([day("a", 1), day("b", 1), day("c", 0), day("d", 1)]), 2);
});

test("stats come straight from the API data", () => {
  const s = computeStats(raw);
  assert.equal(s.contributions, 12);
  assert.equal(s.activeDays, 4);
  assert.equal(s.longestStreak, 2); // days sorted: 01 02 03(0) 04 05 06(0)
  assert.equal(s.pullRequests, 7);
  assert.equal(s.projects, 3);
  assert.equal(s.languages, 2);
});

test("language totals add bytes across repos", () => {
  const [py, cpp] = languageTotals(raw.repos);
  assert.deepEqual([py.name, py.bytes, py.repos], ["Python", 400, 2]);
  assert.deepEqual([cpp.name, cpp.bytes], ["C++", 100]);
});

test("cards escape text and say the score is not a GitHub rank", () => {
  const s = computeStats(raw);
  for (const theme of ["light", "dark"]) {
    const svg = statsCard(s, theme, "2026-12-12");
    assert.ok(svg.includes("Octo &lt;Cat&gt;"));
    assert.ok(svg.includes("not a GitHub rank"));
    assert.ok(languagesCard(s.languageTotals, theme, "2026-12-12").includes("80.0%"));
  }
  assert.equal(esc(`"<&>'`), "&quot;&lt;&amp;&gt;&#39;");
});

test("language shares leave out notebooks", () => {
  const svg = languagesCard(
    [{ name: "Jupyter Notebook", color: "#DA5B0B", bytes: 900 }, { name: "Python", color: "#3572A5", bytes: 100 }],
    "light", "2026-12-12");
  assert.ok(svg.includes("Python <tspan class=\"small\">100.0%"));
  assert.ok(!svg.includes("Jupyter Notebook <tspan"));
});
