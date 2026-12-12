// Builder score: Ryan's own formula. See SCORE.md.
//
// Each metric earns credit on a saturating curve, credit = 1 - 2^(-value / half),
// so reaching the "half" value earns 50% of that metric's credit, twice the half
// earns 75%, and so on. The score is the weighted average of the credits, times 100.

export const METRICS = [
  { key: "activeDays",    label: "Active days (past year)",   weight: 3, half: 60 },
  { key: "contributions", label: "Contributions (past year)", weight: 2, half: 400 },
  { key: "pullRequests",  label: "Pull requests (past year)", weight: 2, half: 25 },
  { key: "projects",      label: "Public projects",           weight: 2, half: 10 },
  { key: "longestStreak", label: "Longest streak (past year)", weight: 1, half: 14 },
  { key: "languages",     label: "Languages used",            weight: 1, half: 5 },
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
