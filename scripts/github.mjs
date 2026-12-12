// Reads GitHub data for one user through the GraphQL API.
// Only public repositories are listed by name. Private work shows up only as
// GitHub's own totals (restricted contributions), never as repo names.

const API = "https://api.github.com/graphql";

const USER_QUERY = `
query ($login: String!, $yearFrom: DateTime!, $yearTo: DateTime!, $pastFrom: DateTime!, $to: DateTime!, $mergedQuery: String!) {
  user(login: $login) {
    id
    login
    name
    mergedAllTime: pullRequests(states: MERGED) { totalCount }
    year: contributionsCollection(from: $yearFrom, to: $yearTo) {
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
    past: contributionsCollection(from: $pastFrom, to: $to) {
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
  mergedThisYear: search(query: $mergedQuery, type: ISSUE, first: 1) { issueCount }
}`;

const REPOS_QUERY = `
query ($login: String!, $cursor: String, $since: GitTimestamp!, $uid: ID!) {
  user(login: $login) {
    repositories(first: 50, after: $cursor, ownerAffiliations: OWNER,
                 isFork: false, privacy: PUBLIC) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        stargazerCount
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 100, since: $since, author: { id: $uid }) {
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
query ($login: String!, $repo: String!, $cursor: String!, $since: GitTimestamp!, $uid: ID!) {
  repository(owner: $login, name: $repo) {
    defaultBranchRef {
      target {
        ... on Commit {
          history(first: 100, after: $cursor, since: $since, author: { id: $uid }) {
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

// The "wrapped" year is the current calendar year, except in January,
// when it is the year that just ended.
export function wrappedYear(now) {
  return now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
}

export async function fetchUserData(token, login, now = new Date()) {
  const year = wrappedYear(now);
  const yearFrom = new Date(Date.UTC(year, 0, 1));
  const yearTo = year === now.getUTCFullYear() ? now : new Date(Date.UTC(year, 11, 31, 23, 59, 59));
  const pastFrom = new Date(now.getTime() - 365 * 24 * 3600 * 1000);
  const ymd = (d) => d.toISOString().slice(0, 10);

  const data = await graphql(token, USER_QUERY, {
    login,
    yearFrom: yearFrom.toISOString(),
    yearTo: yearTo.toISOString(),
    pastFrom: pastFrom.toISOString(),
    to: now.toISOString(),
    mergedQuery: `author:${login} is:pr is:merged merged:${ymd(yearFrom)}..${ymd(yearTo)}`,
  });
  const user = data.user;
  if (!user) throw new Error(`No GitHub user named ${login}`);

  const repos = [];
  let cursor = null;
  do {
    const page = (await graphql(token, REPOS_QUERY, { login, cursor, since: yearFrom.toISOString(), uid: user.id }))
      .user.repositories;
    for (const node of page.nodes) {
      const history = node.defaultBranchRef?.target?.history;
      const commitDates = history ? history.nodes.map((c) => c.authoredDate) : [];
      let hc = history?.pageInfo;
      while (hc?.hasNextPage) {
        const more = (await graphql(token, MORE_COMMITS_QUERY, {
          login, repo: node.name, cursor: hc.endCursor, since: yearFrom.toISOString(), uid: user.id,
        })).repository.defaultBranchRef.target.history;
        commitDates.push(...more.nodes.map((c) => c.authoredDate));
        hc = more.pageInfo;
      }
      repos.push({ name: node.name, stars: node.stargazerCount, languages: node.languages, commitDates });
    }
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  return { year, user, mergedThisYear: data.mergedThisYear.issueCount, repos };
}
