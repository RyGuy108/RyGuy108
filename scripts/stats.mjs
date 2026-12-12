// Turns raw GitHub data into the numbers shown on the cards. Nothing is
// estimated: every value is a count or a date taken from the API response.

export const EXCLUDED_FROM_SHARES = ["Jupyter Notebook"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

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

export function languageShares(totals, top = 6) {
  const kept = totals.filter((l) => !EXCLUDED_FROM_SHARES.includes(l.name));
  const sum = kept.reduce((s, l) => s + l.bytes, 0) || 1;
  const shares = kept.slice(0, top).map((l) => ({ name: l.name, color: l.color, share: l.bytes / sum }));
  const rest = kept.slice(top).reduce((s, l) => s + l.bytes, 0);
  if (rest > 0) shares.push({ name: "Other", color: null, share: rest / sum });
  return shares;
}

function maxBy(items, f) {
  let best = null;
  for (const it of items) if (best === null || f(it) > f(best)) best = it;
  return best;
}

export function localHour(iso, timeZone) {
  const h = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date(iso));
  return Number(h) % 24;
}

export function codingHours(repos, timeZone) {
  const hours = Array(24).fill(0);
  for (const r of repos) for (const d of r.commitDates ?? []) hours[localHour(d, timeZone)]++;
  return hours;
}

const PERSONAS = [
  { name: "Night owl",       from: 0,  to: 4 },
  { name: "Early bird",      from: 5,  to: 10 },
  { name: "Daytime builder", from: 11, to: 16 },
  { name: "Evening coder",   from: 17, to: 23 },
];

export function persona(hours) {
  const total = hours.reduce((a, b) => a + b, 0);
  if (!total) return null;
  const scored = PERSONAS.map((p) => ({
    ...p, commits: hours.slice(p.from, p.to + 1).reduce((a, b) => a + b, 0),
  }));
  const top = maxBy(scored, (p) => p.commits);
  const peakHour = hours.indexOf(Math.max(...hours));
  return { name: top.name, share: top.commits / total, peakHour, commits: total };
}

function sum(items, f) {
  return items.reduce((a, x) => a + f(x), 0);
}

export function computeStats(raw, { timeZone = "UTC" } = {}) {
  const { user, repos, years } = raw;
  const pastDays = calendarDays(user.past);
  const totals = languageTotals(repos);

  // All-time: every contribution year GitHub reports, joined end to end.
  const days = years.flatMap((y) => calendarDays(y).filter((d) => d.date.startsWith(`${y.year}-`)));
  const months = new Map();
  const weekdays = Array(7).fill(0);
  for (const d of days) {
    const key = d.date.slice(0, 7);
    months.set(key, (months.get(key) ?? 0) + d.contributionCount);
    weekdays[new Date(`${d.date}T00:00:00Z`).getUTCDay()] += d.contributionCount;
  }
  const busiestDay = maxBy(days, (d) => d.contributionCount);
  const busiestMonth = maxBy([...months.entries()], ([, v]) => v);
  const busiestWeekday = weekdays.indexOf(Math.max(...weekdays));

  const repoCommits = new Map();
  for (const y of years) {
    for (const r of y.commitContributionsByRepository) {
      if (r.repository.isPrivate) continue;
      repoCommits.set(r.repository.name, (repoCommits.get(r.repository.name) ?? 0) + r.contributions.totalCount);
    }
  }

  const contributions = sum(years, (y) => y.contributionCalendar.totalContributions);
  const privateContributions = sum(years, (y) => y.restrictedContributionsCount);
  const hours = codingHours(repos, timeZone);
  const activeYears = years.filter((y) => y.contributionCalendar.totalContributions > 0).map((y) => y.year);

  return {
    login: user.login,
    name: user.name || user.login,
    // Score inputs
    pullRequests: user.past.totalPullRequestContributions,
    projects: repos.length,
    mergedPRs: user.mergedAllTime.totalCount,
    contributions: user.past.contributionCalendar.totalContributions,
    languages: totals.length,
    activeDays: pastDays.filter((d) => d.contributionCount > 0).length,
    languageShares: languageShares(totals),
    // All-time highlights
    highlights: {
      since: activeYears.length ? Math.min(...activeYears) : null,
      contributions,
      privateContributions,
      privateShare: contributions ? privateContributions / contributions : 0,
      commits: sum(years, (y) => y.totalCommitContributions),
      prsOpened: sum(years, (y) => y.totalPullRequestContributions),
      prsMerged: user.mergedAllTime.totalCount,
      reviews: sum(years, (y) => y.totalPullRequestReviewContributions),
      issues: sum(years, (y) => y.totalIssueContributions),
      reposCreated: sum(years, (y) => y.totalRepositoryContributions),
      activeDays: days.filter((d) => d.contributionCount > 0).length,
      longestStreak: longestStreak(days),
      busiestDay: busiestDay && busiestDay.contributionCount > 0
        ? { date: busiestDay.date, count: busiestDay.contributionCount } : null,
      busiestMonth: busiestMonth && busiestMonth[1] > 0
        ? { name: `${MONTHS[Number(busiestMonth[0].slice(5, 7)) - 1]} ${busiestMonth[0].slice(0, 4)}`, count: busiestMonth[1] } : null,
      busiestWeekday: weekdays[busiestWeekday] > 0 ? WEEKDAYS[busiestWeekday] : null,
      topRepos: [...repoCommits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([name, commits]) => ({ name, commits })),
      hours,
      persona: persona(hours),
      timeZone,
    },
  };
}
