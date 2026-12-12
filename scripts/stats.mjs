// Turns raw GitHub data into the numbers shown on the cards. Nothing is
// estimated: every value is a count taken directly from the API response.

export function calendarDays(collection) {
  return collection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function longestStreak(days) {
  let best = 0;
  let run = 0;
  for (const d of days) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

export function languageTotals(repos) {
  const totals = new Map();
  for (const repo of repos) {
    for (const { size, node } of repo.languages.edges) {
      const prev = totals.get(node.name) ?? { name: node.name, color: node.color, bytes: 0, repos: 0 };
      prev.bytes += size;
      prev.repos += 1;
      totals.set(node.name, prev);
    }
  }
  return [...totals.values()].sort((a, b) => b.bytes - a.bytes);
}

export function computeStats({ user, repos }) {
  const collection = user.contributionsCollection;
  const days = calendarDays(collection);
  const languages = languageTotals(repos);
  return {
    login: user.login,
    name: user.name || user.login,
    contributions: collection.contributionCalendar.totalContributions,
    activeDays: days.filter((d) => d.contributionCount > 0).length,
    longestStreak: longestStreak(days),
    pullRequests: collection.totalPullRequestContributions,
    projects: repos.length,
    languages: languages.length,
    languageTotals: languages,
  };
}
