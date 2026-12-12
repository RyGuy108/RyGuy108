const day = (date, contributionCount) => ({ date, contributionCount });

export function rawFixture() {
  const cal = (days, total) => ({ totalContributions: total, weeks: [{ contributionDays: days }] });
  const yearDays = [day("2026-01-01", 2), day("2026-01-02", 3), day("2026-01-03", 0), day("2026-03-04", 9), day("2026-03-05", 1), day("2025-12-31", 50)];
  return {
    year: 2026,
    mergedThisYear: 5,
    user: {
      login: "octo",
      name: "Octo <Cat>",
      mergedAllTime: { totalCount: 9 },
      year: {
        totalCommitContributions: 10,
        totalPullRequestContributions: 6,
        totalPullRequestReviewContributions: 1,
        totalIssueContributions: 2,
        totalRepositoryContributions: 3,
        restrictedContributionsCount: 4,
        commitContributionsByRepository: [
          { repository: { name: "secret", isPrivate: true }, contributions: { totalCount: 99 } },
          { repository: { name: "a", isPrivate: false }, contributions: { totalCount: 7 } },
          { repository: { name: "b", isPrivate: false }, contributions: { totalCount: 3 } },
        ],
        contributionCalendar: cal(yearDays, 15),
      },
      past: {
        totalPullRequestContributions: 7,
        restrictedContributionsCount: 4,
        contributionCalendar: cal([day("2026-01-01", 2), day("2026-01-02", 3), day("2026-01-03", 0), day("2026-01-04", 1)], 6),
      },
    },
    repos: [
      { name: "a", stars: 0, commitDates: ["2026-03-04T05:30:00Z", "2026-03-04T04:10:00Z", "2026-03-05T15:00:00Z"],
        languages: { edges: [{ size: 300, node: { name: "Python", color: "#3572A5" } }, { size: 900, node: { name: "Jupyter Notebook", color: "#DA5B0B" } }] } },
      { name: "b", stars: 0, commitDates: [], languages: { edges: [{ size: 100, node: { name: "C++", color: "#f34b7d" } }] } },
      { name: "c", stars: 0, commitDates: [], languages: { edges: [] } },
    ],
  };
}
