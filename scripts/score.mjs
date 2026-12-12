// Builder score: Ryan's own formula. See SCORE.md.
//
// Each metric earns credit on a saturating curve, credit = 1 - 2^(-value / half),
// so reaching the "half" value earns 50% of that metric's credit, twice the half
// earns 75%, and so on. The score is the weighted average of the credits, times 100.
// The half values are set low on purpose: this score is generous by design.

export const METRICS = [
  { key: "pullRequests",  label: "Pull requests (past year)", short: "PRs opened",    weight: 3, half: 10 },
  { key: "projects",      label: "Public projects",           short: "Projects",      weight: 3, half: 5 },
  { key: "mergedPRs",     label: "Merged PRs (all time)",     short: "PRs merged",    weight: 2, half: 10 },
  { key: "contributions", label: "Contributions (past year)", short: "Contributions", weight: 2, half: 150 },
  { key: "languages",     label: "Languages used",            short: "Languages",     weight: 2, half: 3 },
  { key: "activeDays",    label: "Active days (past year)",   short: "Active days",   weight: 1, half: 20 },
];

export function credit(value, half) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return 1 - 2 ** (-value / half);
}

export function builderScore(stats) {
  let total = 0;
  let weights = 0;
  const parts = METRICS.map((m) => {
    const c = credit(stats[m.key], m.half);
    total += m.weight * c;
    weights += m.weight;
    return { ...m, value: stats[m.key], credit: c };
  });
  return { score: Math.round((100 * total) / weights), parts };
}

export function scoreTitle(score) {
  if (score >= 90) return "Prolific builder";
  if (score >= 75) return "Steady shipper";
  if (score >= 50) return "Rising builder";
  return "Getting started";
}
