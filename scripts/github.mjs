// Reads GitHub data for one user through the GraphQL API.
// Only public repositories are listed by name. Private work shows up only as
// GitHub's own totals (restricted contributions), never as repo names.

const API = "https://api.github.com/graphql";

const USER_QUERY = `
query ($login: String!, $pastFrom: DateTime!, $to: DateTime!) {
  user(login: $login) {
    id
    login
    name
    mergedAllTime: pullRequests(states: MERGED) { totalCount }
    years: contributionsCollection { contributionYears }
    past: contributionsCollection(from: $pastFrom, to: $to) {
      totalPullRequestContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

// GitHub only answers contribution questions one year at a time.
const YEAR_QUERY = `
query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      totalRepositoryContributions
      restrictedContributionsCount
      commitContributionsByRepository(maxRepositories: 25) {
        repository { name isPrivate }
        contributions { totalCount }
      }
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const REPOS_QUERY = `
query ($login: String!, $cursor: String, $uid: ID!) {
  user(login: $login) {
    repositories(first: 50, after: $cursor, ownerAffiliations: OWNER,
                 isFork: false, privacy: PUBLIC) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 100, author: { id: $uid }) {
                pageInfo { hasNextPage endCursor }
                nodes { authoredDate }
              }
            }
          }
        }
      }
    }
  }
}`;

const MORE_COMMITS_QUERY = `
query ($login: String!, $repo: String!, $cursor: String!, $uid: ID!) {
  repository(owner: $login, name: $repo) {
    defaultBranchRef {
      target {
        ... on Commit {
          history(first: 100, after: $cursor, author: { id: $uid }) {
            pageInfo { hasNextPage endCursor }
            nodes { authoredDate }
          }
        }
      }
    }
  }
}`;

async function graphql(token, query, variables) {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "profile-stats-card",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const body = await res.json();
  if (body.errors) throw new Error(JSON.stringify(body.errors));
  return body.data;
}

export async function fetchUserData(token, login, now = new Date()) {
  const pastFrom = new Date(now.getTime() - 365 * 24 * 3600 * 1000);
  const { user } = await graphql(token, USER_QUERY, { login, pastFrom: pastFrom.toISOString(), to: now.toISOString() });
  if (!user) throw new Error(`No GitHub user named ${login}`);

  const years = [];
  for (const year of [...user.years.contributionYears].sort()) {
    const from = new Date(Date.UTC(year, 0, 1));
    const endOfYear = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    const to = endOfYear < now ? endOfYear : now;
    const data = await graphql(token, YEAR_QUERY, { login, from: from.toISOString(), to: to.toISOString() });
    years.push({ year, ...data.user.contributionsCollection });
  }

  const repos = [];
  let cursor = null;
  do {
    const page = (await graphql(token, REPOS_QUERY, { login, cursor, uid: user.id })).user.repositories;
    for (const node of page.nodes) {
      const history = node.defaultBranchRef?.target?.history;
      const commitDates = history ? history.nodes.map((c) => c.authoredDate) : [];
      let hc = history?.pageInfo;
      while (hc?.hasNextPage) {
        const more = (await graphql(token, MORE_COMMITS_QUERY, { login, repo: node.name, cursor: hc.endCursor, uid: user.id }))
          .repository.defaultBranchRef.target.history;
        commitDates.push(...more.nodes.map((c) => c.authoredDate));
        hc = more.pageInfo;
      }
      repos.push({ name: node.name, languages: node.languages, commitDates });
    }
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  return { user, years, repos };
}
