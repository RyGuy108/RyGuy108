// "terminal": a retro shell session drawn in ASCII.

import { esc, fmt, pct, scoreInfo, highlightFacts, asciiBanner } from "./common.mjs";

const C = { bg: "#0d1110", fg: "#b8f2c4", dim: "#5f8f6b", hi: "#7dffa1", amber: "#ffcc66", pink: "#ff8fb1", rule: "#21302a" };
const MONO = "'JetBrains Mono', 'Fira Code', 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const CW = 7.8; // width of one character at 13px
const LH = 18;

function frame(W, H, title) {
  return `<style>
    text { font-family: ${MONO}; font-size: 13px; fill: ${C.fg}; white-space: pre; }
    .dim { fill: ${C.dim}; } .hi { fill: ${C.hi}; font-weight: 700; }
    .amber { fill: ${C.amber}; font-weight: 700; } .pink { fill: ${C.pink}; }
  </style>
  <rect width="${W}" height="${H}" rx="10" fill="${C.bg}"/>
  <rect width="${W}" height="26" rx="10" fill="${C.rule}"/><rect y="16" width="${W}" height="10" fill="${C.rule}"/>
  <circle cx="18" cy="13" r="5" fill="#ff5f56"/><circle cx="36" cy="13" r="5" fill="#ffbd2e"/><circle cx="54" cy="13" r="5" fill="#27c93f"/>
  <text x="${W / 2}" y="17" class="dim" text-anchor="middle" font-size="11">${esc(title)}</text>`;
}

// segs: array of [text, className]
function line(x, row, segs) {
  const y = 50 + row * LH;
  const spans = segs.map(([s, cls]) => `<tspan${cls ? ` class="${cls}"` : ""}>${esc(s)}</tspan>`).join("");
  return `<text x="${x}" y="${y}" xml:space="preserve">${spans}</text>`;
}

const dots = (label, value, width) => `${label} ${".".repeat(Math.max(2, width - label.length - String(value).length - 2))} `;
const bar = (frac, n) => "█".repeat(Math.round(frac * n)) + "░".repeat(n - Math.round(frac * n));
const SPARK = "▁▂▃▄▅▆▇█";

export function statsCard(stats, updated) {
  const { score, parts, title } = scoreInfo(stats);
  const W = 495, H = 250;
  const user = stats.login.toLowerCase();
  const out = [
    line(18, 0, [[`${user}@github`, "hi"], [":~$ ", "dim"], ["./builder-score --year", ""]]),
  ];
  parts.forEach((p, i) => out.push(line(18, 1.4 + i, [[dots(p.label, fmt(p.value), 46), "dim"], [fmt(p.value), "hi"]])));
  out.push(line(18, 8, [["SCORE ", "amber"], [bar(score / 100, 20), "hi"], [` ${score}/100 `, "amber"], [title, "pink"]]));
  out.push(line(18, 9, [["# my own formula, not a GitHub rank · see SCORE.md", "dim"]]));
  out.push(line(18, 10.3, [[`# from GitHub's API · updated ${updated}`, "dim"], ["  █", "hi"]]));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(stats.name)}'s GitHub stats</title>
  <desc id="d">Builder score ${score} out of 100 (${esc(title)}), from Ryan's own formula, not a GitHub rank. ${parts.map((p) => `${esc(p.label)}: ${p.value}`).join(". ")}.</desc>
  ${frame(W, H, "builder-score — zsh")}
  ${out.join("\n  ")}
</svg>
`;
}

export function highlightsCard(stats, updated) {
  const w = stats.highlights;
  const f = highlightFacts(stats);
  const W = 840, H = 480;
  const user = stats.login.toLowerCase();
  const L = 22, R = 440; // left and right column x
  const out = [line(L, 0, [[`${user}@github`, "hi"], [":~$ ", "dim"], ["git log --all-time --stats", ""]])];

  asciiBanner("ALL TIME").forEach((r, i) => out.push(line(L, 1.2 + i, [[r, i % 2 ? "amber" : "hi"]])));
  out.push(line(R, 2.7, [[`# ${f.sinceLine}`, "dim"]]));

  // Left column
  out.push(line(L, 6, [[dots("contributions", fmt(w.contributions), 34), "dim"], [fmt(w.contributions), "hi"]]));
  out.push(line(L, 7, w.privateContributions > 0
    ? [[dots("  private", fmt(w.privateContributions), 34), "dim"], [fmt(w.privateContributions), "hi"], [` (${pct(w.privateShare)})`, "dim"]]
    : [["  # private repos not included", "dim"]]));
  f.tiles.forEach(([label, value], i) => {
    out.push(line(L, 8.4 + i, [[dots(label.toLowerCase(), fmt(value), 34), "dim"], [fmt(value), "hi"]]));
  });
  out.push(line(L, 15, [["top languages", "amber"]]));
  stats.languageShares.slice(0, 3).forEach((l, i) => {
    out.push(line(L, 16 + i, [[` ${l.name.padEnd(12)} `, "dim"], [bar(l.share, 20), "hi"], [` ${(100 * l.share).toFixed(1)}%`, "dim"]]));
  });

  // Right column
  out.push(line(R, 6, [["> ", "pink"], [f.persona, "amber"]]));
  out.push(line(R, 7, [[`  ${f.personaLine}`, "dim"]]));
  f.highlights.forEach(([label, value], i) => {
    out.push(line(R, 8.4 + i, [[`${label.toLowerCase()}: `, "dim"], [value, "hi"]]));
  });
  out.push(line(R, 12, [["top public repos", "amber"]]));
  w.topRepos.forEach((r, i) => out.push(line(R, 13 + i, [[` ${i + 1}. `, "dim"], [r.name, "hi"], [` (${fmt(r.commits)} commits)`, "dim"]])));
  const max = Math.max(1, ...w.hours);
  const spark = w.hours.map((v) => (v ? SPARK[Math.min(7, Math.floor((v / max) * 7.999))] : "·")).join("");
  out.push(line(R, 16.4, [["commits by hour", "amber"]]));
  out.push(line(R, 17.6, [[` ${spark}`, "hi"]]));
  out.push(line(R, 18.6, [[" 12a   6a    12p   6p", "dim"]]));

  const row = 15.6;
  out.push(line(L, row + 5, [[`# from GitHub's API · private work counted only as totals · updated ${updated}`, "dim"]]));
  out.push(line(L, row + 6, [[`${user}@github`, "hi"], [":~$ ", "dim"], ["█", "hi"]]));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">All-time highlights</title>
  <desc id="d">${esc(stats.name)} on GitHub ${esc(f.sinceLine)}: ${fmt(w.contributions)} contributions, ${esc(f.privateLine)}. ${f.tiles.map(([l, v]) => `${l}: ${v}`).join(", ")}. ${f.highlights.map(([l, v]) => `${l}: ${v}`).join(", ")}. ${esc(f.persona)}, ${esc(f.personaLine)}.</desc>
  ${frame(W, H, "all-time — zsh")}
  ${out.join("\n  ")}
</svg>
`;
}
