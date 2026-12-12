const day = (date, contributionCount) => ({ date, contributionCount });
const cal = (days, total) => ({ totalContributions: total, weeks: [{ contributionDays: days }] });

function year(y, days, extra) {
  return {
    year: y,
    totalCommitContributions: 0,
    totalPullRequestContributions: 0,
    totalPullRequestReviewContributions: 0,
    totalIssueContributions: 0,
    totalRepositoryContributions: 0,
    restrictedContributionsCount: 0,
    commitContributionsByRepository: [],
    contributionCalendar: cal(days, days.reduce((a, d) => a + d.contributionCount, 0)),
    ...extra,
  };
}

export function rawFixture() {
  return {
    user: {
      login: "octo",
      name: "Octo <Cat>",
      mergedAllTime: { totalCount: 9 },
      past: {
        totalPullRequestContributions: 7,
        contributionCalendar: cal([day("2026-01-01", 2), day("2026-01-02", 3), day("2026-01-03", 0), day("2026-01-04", 1)], 6),
      },
    },
    years: [
      year(2024, [], {}),
      year(2025, [day("2025-12-30", 1), day("2025-12-31", 2), day("2026-01-01", 99)], {
        totalCommitContributions: 4, restrictedContributionsCount: 1,
        commitContributionsByRepository: [{ repository: { name: "b", isPrivate: false }, contributions: { totalCount: 5 } }],
      }),
      year(2026, [day("2026-01-01", 2), day("2026-01-02", 3), day("2026-01-03", 0), day("2026-03-04", 9), day("2026-03-05", 1)], {
        totalCommitContributions: 10, totalPullRequestContributions: 6, totalRepositoryContributions: 3, restrictedContributionsCount: 4,
        commitContributionsByRepository: [
          { repository: { name: "secret", isPrivate: true }, contributions: { totalCount: 99 } },
          { repository: { name: "a", isPrivate: false }, contributions: { totalCount: 7 } },
          { repository: { name: "b", isPrivate: false }, contributions: { totalCount: 3 } },
        ],
      }),
    ],
    repos: [
      { name: "a", commitDates: ["2026-03-04T05:30:00Z", "2026-03-04T04:10:00Z", "2026-03-05T15:00:00Z"],
        languages: { edges: [{ size: 300, node: { name: "Python", color: "#3572A5" } }, { size: 900, node: { name: "Jupyter Notebook", color: "#DA5B0B" } }] } },
      { name: "b", commitDates: [], languages: { edges: [{ size: 100, node: { name: "C++", color: "#f34b7d" } }] } },
      { name: "c", commitDates: [], languages: { edges: [] } },
    ],
  };
}
