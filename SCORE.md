# How the builder score works

The score on my stats card is my own formula. It is not GitHub's rank and not the
grade from [github-readme-stats](https://github.com/anuraghazra/github-readme-stats).
That grade puts a third of its weight on stars and compares everyone against all
of GitHub. Mine weights consistent building: showing up often, opening pull
requests, and shipping projects in several languages.

Every number on the card is read from GitHub's API by
[`scripts/generate.mjs`](scripts/generate.mjs), daily, by
[a GitHub Action](.github/workflows/stats.yml). Nothing is typed in by hand.
The Action commits as `github-actions[bot]`, so its daily commits don't count
toward my own numbers.

## Formula

Each metric earns credit on a curve that rises fast and then levels off:

```
credit = 1 - 2^(-value / half)
```

Reaching the **half** value earns 50% of that metric's credit, twice the half
earns 75%, and no metric can pass 100%. The score is the weighted average of the
credits, times 100, rounded.

| Metric | What it counts | Weight | Half |
| --- | --- | --- | --- |
| Active days | Days in the past 365 with at least one contribution | 3 | 60 |
| Contributions | GitHub's contribution total for the past 365 days | 2 | 400 |
| Pull requests | Pull requests opened in the past 365 days | 2 | 25 |
| Public projects | Public repos I own that aren't forks | 2 | 10 |
| Longest streak | Longest run of days in a row with contributions, past 365 days | 1 | 14 |
| Languages used | Distinct languages across those public repos | 1 | 5 |

Stars and followers are left out on purpose. The weights and half values are in
[`scripts/score.mjs`](scripts/score.mjs).

## Private work

With the default `GITHUB_TOKEN`, contributions to private repos count only if
"Include private contributions on my profile" is on in GitHub settings, and then
only as totals, never repo names. To use a personal access token instead, add it
as the repository secret `STATS_TOKEN` (classic token with `read:user`). The
language card always reads public repos only.
