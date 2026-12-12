// One all-time card in a retro terminal look, with the builder score on top.
// Every number is computed from GitHub's API.

import { esc, fmt, pct, hourLabel, zoneLabel, dayLabel, scoreInfo } from "./format.mjs";
import { BANNER } from "./banner.mjs";

const C = { bg: "#0d1110", bar: "#1a2420", fg: "#b8f2c4", dim: "#5f8f6b", hi: "#7dffa1", amber: "#ffcc66", pink: "#ff8fb1" };
const MONO = "'JetBrains Mono', 'Fira Code', 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const LH = 18;
const SPARK = "▁▂▃▄▅▆▇█";

// segs: array of [text, className]
function line(x, row, segs) {
  const spans = segs.map(([s, cls]) => `<tspan${cls ? ` class="${cls}"` : ""}>${esc(s)}</tspan>`).join("");
  return `<text xml:space="preserve" x="${x}" y="${(50 + row * LH).toFixed(1)}">${spans}</text>`;
}

const dots = (label, value, width) => `${label} ${".".repeat(Math.max(2, width - label.length - String(value).length - 2))} `;
const bar = (frac, n) => "█".repeat(Math.round(frac * n)) + "░".repeat(n - Math.round(frac * n));

function sparkline(hours) {
  const max = Math.max(1, ...hours);
  return hours.map((v) => (v ? SPARK[Math.min(7, Math.floor((v / max) * 7.999))] : "·")).join("");
}

export function allTimeCard(stats, updated) {
  const w = stats.highlights;
  const { score, title } = scoreInfo(stats);
  const W = 840, H = 470;
  const L = 22, R = 440;
  const user = stats.login.toLowerCase();
  const since = w.since ? `since ${w.since}` : "all time";
  const p = w.persona;

  const tiles = [
    ["commits", w.commits], ["PRs opened", w.prsOpened], ["PRs merged", w.prsMerged],
    ["new repos", w.reposCreated], ["active days", w.activeDays], ["longest streak", w.longestStreak],
  ];
  const facts = [
    ["busiest day", w.busiestDay ? `${dayLabel(w.busiestDay.date)} · ${fmt(w.busiestDay.count)}` : "—"],
    ["busiest month", w.busiestMonth ? `${w.busiestMonth.name} · ${fmt(w.busiestMonth.count)}` : "—"],
    ["favorite day", w.busiestWeekday ?? "—"],
  ];

  const out = [line(L, 0, [[`${user}@github`, "hi"], [":~$ ", "dim"], ["git log --all-time --stats", ""]])];
  BANNER["ALL TIME"].forEach((r, i) => out.push(line(L, 1.2 + i, [[r, i % 2 ? "amber" : "hi"]])));

  // Score, top right
  out.push(line(R, 1.4, [["SCORE ", "amber"], [bar(score / 100, 18), "hi"], [` ${score}/100`, "amber"]]));
  out.push(line(R, 2.5, [["      ", ""], [title, "pink"]]));
  out.push(line(R, 3.6, [["# my own formula, not a GitHub rank", "dim"]]));
  out.push(line(R, 4.6, [[`# ${since} · see SCORE.md`, "dim"]]));

  // Left column
  out.push(line(L, 6.2, [[dots("contributions", fmt(w.contributions), 34), "dim"], [fmt(w.contributions), "hi"]]));
  out.push(line(L, 7.2, w.privateContributions > 0
    ? [[dots("  private", fmt(w.privateContributions), 34), "dim"], [fmt(w.privateContributions), "hi"], [` (${pct(w.privateShare)})`, "dim"]]
    : [["  # private repos not included", "dim"]]));
  tiles.forEach(([label, value], i) => out.push(line(L, 8.6 + i, [[dots(label, fmt(value), 34), "dim"], [fmt(value), "hi"]])));
  out.push(line(L, 15.2, [["top languages", "amber"]]));
  stats.languageShares.filter((l) => l.name !== "Other").slice(0, 3).forEach((l, i) => {
    out.push(line(L, 16.2 + i, [[` ${l.name.padEnd(12)} `, "dim"], [bar(l.share, 20), "hi"], [` ${(100 * l.share).toFixed(1)}%`, "dim"]]));
  });

  // Right column
  out.push(line(R, 6.2, [["> ", "pink"], [p ? p.name : "Still deciding", "amber"]]));
  out.push(line(R, 7.2, [[`  ${p ? `most commits around ${hourLabel(p.peakHour)} ${zoneLabel(w.timeZone)}` : "no public commits yet"}`, "dim"]]));
  facts.forEach(([label, value], i) => out.push(line(R, 8.6 + i, [[`${label}: `, "dim"], [value, "hi"]])));
  out.push(line(R, 12.2, [["top public repos", "amber"]]));
  w.topRepos.forEach((r, i) => out.push(line(R, 13.2 + i, [[` ${i + 1}. `, "dim"], [r.name, "hi"], [` (${fmt(r.commits)} commits)`, "dim"]])));
  out.push(line(R, 16.6, [["commits by hour", "amber"]]));
  out.push(line(R, 17.7, [[` ${sparkline(w.hours)}`, "hi"]]));
  out.push(line(R, 18.7, [[" 12a   6a    12p   6p", "dim"]]));

  out.push(line(L, 20.4, [[`# from GitHub's API, redrawn daily · private work counted only as totals · updated ${updated}`, "dim"]]));
  out.push(line(L, 21.4, [[`${user}@github`, "hi"], [":~$ ", "dim"], ["█", "hi"]]));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(stats.name || stats.login)}'s all-time GitHub stats</title>
  <desc id="d">Builder score ${score} out of 100 (${esc(title)}), from Ryan's own formula, not a GitHub rank. All time ${esc(since)}: ${fmt(w.contributions)} contributions, ${tiles.map(([l, v]) => `${l} ${v}`).join(", ")}. ${facts.map(([l, v]) => `${l}: ${v}`).join(", ")}.</desc>
  <style>
    text { font-family: ${MONO}; font-size: 13px; fill: ${C.fg}; white-space: pre; }
    .dim { fill: ${C.dim}; } .hi { fill: ${C.hi}; font-weight: 700; }
    .amber { fill: ${C.amber}; font-weight: 700; } .pink { fill: ${C.pink}; font-weight: 700; }
  </style>
  <rect width="${W}" height="${H}" rx="10" fill="${C.bg}"/>
  <path d="M0 10 a10 10 0 0 1 10 -10 h${W - 20} a10 10 0 0 1 10 10 v16 h-${W} z" fill="${C.bar}"/>
  <circle cx="18" cy="13" r="5" fill="#ff5f56"/><circle cx="36" cy="13" r="5" fill="#ffbd2e"/><circle cx="54" cy="13" r="5" fill="#27c93f"/>
  <text x="${W / 2}" y="17" class="dim" text-anchor="middle" font-size="11">all-time — zsh</text>
  ${out.join("\n  ")}
</svg>
`;
}
