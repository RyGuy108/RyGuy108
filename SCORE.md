# How the builder score works

The score on my stats card is my own formula. It is not GitHub's rank and not the
grade from [github-readme-stats](https://github.com/anuraghazra/github-readme-stats).
That grade puts a third of its weight on stars and compares everyone against all
of GitHub. Mine weights building: opening pull requests, shipping projects, and working
across languages.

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
credits, times 100, rounded. The half values are set low on purpose, so this
score is generous by design. The raw numbers on the card are never changed.

| Metric | What it counts | Weight | Half |
| --- | --- | --- | --- |
| Pull requests | Pull requests opened in the past 365 days | 3 | 10 |
| Public projects | Public repos I own that aren't forks | 3 | 5 |
| Merged PRs | Pull requests of mine that were merged, all time | 2 | 10 |
| Contributions | GitHub's contribution total for the past 365 days, private included | 2 | 150 |
| Languages used | Distinct languages across my public repos | 2 | 3 |
| Active days | Days in the past 365 with at least one contribution | 1 | 20 |

Stars and followers are left out on purpose. The title under the score is
"Prolific builder" from 90, "Steady shipper" from 75, "Rising builder" from 50.
Everything is in [`scripts/score.mjs`](scripts/score.mjs).

## All-time highlights

The highlights card covers every year GitHub has contributions for:
contributions, how many were in private repos, commits, pull requests opened and
merged, new repos, active days, longest streak, busiest day and month, favorite
weekday, top public repos, and commits by hour of day. The "coding personality"
comes from the times of my commits to public repos, in the time zone set in
[`profile.config.json`](profile.config.json). Private repos only ever appear as
totals, never by name.

## Themes

Set `theme` in [`profile.config.json`](profile.config.json) to `terminal`,
`meadow`, `night` or `clean`. The Action redraws the cards on the next push or
run. Every theme is also drawn into [`cards/previews`](cards/previews).

## Private work

With the default `GITHUB_TOKEN`, contributions to private repos count only if
"Include private contributions on my profile" is on in GitHub settings, and then
only as totals, never repo names. To use a personal access token instead, add it
as the repository secret `STATS_TOKEN` (classic token with `read:user`). Languages
always come from public repos only. Jupyter notebooks are left out of the language
percentages because notebook files are mostly saved outputs, which would
drown out every other language. Notebooks still count toward "Languages used".
