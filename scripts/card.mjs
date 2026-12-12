// One neofetch-style card: ASCII art on the left, "key: value" lines on the right.
// The "about" and "contact" lines come from profile.config.json. Everything under
// "GitHub Stats" is computed from GitHub's API.

import { esc, fmt, hourLabel, zoneLabel, dayLabel, scoreInfo } from "./format.mjs";

export const PALETTES = {
  terminal: { bg: "#0d1110", bar: "#1a2420", fg: "#b8f2c4", dim: "#5f8f6b", key: "#7dffa1", art: "#ffb366", accent: "#ffcc66", pink: "#ff8fb1" },
  "burnt-orange": { bg: "#1b120c", bar: "#2a1c13", fg: "#f3dcc8", dim: "#94735c", key: "#ff9a4d", art: "#e8762d", accent: "#ffd29c", pink: "#ffb38a" },
};

const MONO = "'JetBrains Mono', 'Fira Code', 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const ART_FS = 12, ART_CW = 7.2;   // art font size and character width
const FS = 13, CW = 7.8, LH = 18;  // text font size, character width, line height
const RIGHT_COLS = 60;             // characters in each right-hand line
const SPARK = "▁▂▃▄▅▆▇█";

// "Key: ........ value", padded to a fixed width like neofetch's dot leaders.
function dotted(key, value, width = RIGHT_COLS) {
  const fill = Math.max(2, width - key.length - 2 - String(value).length - 1);
  return [[`${key}:`, "key"], [` ${".".repeat(fill)} `, "dim"], [String(value), "val"]];
}

function heading(text, width = RIGHT_COLS) {
  const head = `— ${text} `;
  return [[head, "accent"], ["—".repeat(Math.max(2, width - head.length)), "dim"]];
}

function sparkline(hours) {
  const max = Math.max(1, ...hours);
  return hours.map((v) => (v ? SPARK[Math.min(7, Math.floor((v / max) * 7.999))] : "·")).join("");
}

// The right-hand lines, as arrays of [text, class] segments.
export function infoLines(stats, config) {
  const h = stats.highlights;
  const { score, title } = scoreInfo(stats);
  const host = config.host || stats.login;
  const langs = stats.languageShares.filter((l) => l.name !== "Other").slice(0, 3)
    .map((l) => `${l.name} ${Math.round(100 * l.share)}%`).join(", ");
  const persona = h.persona
    ? `${h.persona.name}, ~${hourLabel(h.persona.peakHour)} ${zoneLabel(h.timeZone)}`
    : "no public commits yet";
  const since = h.since ? `all time, since ${h.since}` : "all time";
  const top = h.topRepos.map((r) => r.name).join(", ") || "—";

  return [
    [[host, "key"], [" ", ""], ["—".repeat(RIGHT_COLS - host.length - 1), "dim"]],
    ...config.about.map(([k, v]) => dotted(k, v)),
    [],
    heading("Contact"),
    ...config.contact.map(([k, v]) => dotted(k, v)),
    [],
    heading(`GitHub Stats (${since})`),
    [[`Builder score:`, "key"], [` ${score}/100 `, "accent"], [title, "pink"]],
    [["  # my own formula from GitHub data, not a GitHub rank", "dim"]],
    [...dotted("Contributions", fmt(h.contributions), 28), ["    ", ""], ...dotted("Commits", fmt(h.commits), 28)],
    [...dotted("PRs opened", fmt(h.prsOpened), 28), ["    ", ""], ...dotted("PRs merged", fmt(h.prsMerged), 28)],
    [...dotted("Repos", fmt(h.reposCreated), 28), ["    ", ""], ...dotted("Active days", fmt(h.activeDays), 28)],
    [...dotted("Busiest day", h.busiestDay ? `${dayLabel(h.busiestDay.date)} (${fmt(h.busiestDay.count)})` : "—", 28),
      ["    ", ""], ...dotted("Best streak", `${fmt(h.longestStreak)} days`, 28)],
    dotted("Busiest month", h.busiestMonth ? `${h.busiestMonth.name} (${fmt(h.busiestMonth.count)})` : "—"),
    dotted("Top languages", langs || "—"),
    dotted("Top repos", top),
    dotted("Coding time", persona),
    [[`Commits by hour:`, "key"], ["  ", ""], [sparkline(h.hours), "val"], ["  12a→11p", "dim"]],
  ];
}

export function profileCard(stats, config, art, updated, paletteName = config.theme) {
  const P = PALETTES[paletteName] || PALETTES.terminal;
  const artLines = art.replace(/\s+$/, "").split("\n");
  const artCols = Math.max(...artLines.map((l) => l.length));
  const info = infoLines(stats, config);

  const PAD = 24, TOP = 54;
  const artW = artCols * ART_CW;
  const RX = PAD + artW + 34;
  const W = Math.ceil(RX + RIGHT_COLS * CW + PAD);
  const rows = Math.max(info.length, Math.ceil((artLines.length * LH * 1.02) / LH));
  const H = TOP + rows * LH + 30;
  // Spread the art over the same height as the text, centred.
  const artLH = Math.min(LH * 1.05, (info.length * LH) / artLines.length);
  const artTop = TOP + Math.max(0, (info.length * LH - artLines.length * artLH) / 2);

  const artSvg = artLines.map((l, i) =>
    `<text class="art" xml:space="preserve" x="${PAD}" y="${(artTop + i * artLH).toFixed(1)}">${esc(l)}</text>`).join("\n  ");
  const infoSvg = info.map((segs, i) => segs.length
    ? `<text xml:space="preserve" x="${RX}" y="${TOP + i * LH}">${segs.map(([s, c]) => `<tspan${c ? ` class="${c}"` : ""}>${esc(s)}</tspan>`).join("")}</text>`
    : "").filter(Boolean).join("\n  ");

  const { score, title } = scoreInfo(stats);
  const h = stats.highlights;
  const footY = H - 16;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(stats.name || stats.login)}</title>
  <desc id="d">ASCII art of a Texas longhorn beside ${esc(stats.name || stats.login)}'s details. ${config.about.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(". ")}. GitHub, all time: ${fmt(h.contributions)} contributions, ${fmt(h.commits)} commits, ${fmt(h.prsOpened)} pull requests opened, ${fmt(h.prsMerged)} merged. Builder score ${score} out of 100 (${esc(title)}), from Ryan's own formula, not a GitHub rank.</desc>
  <style>
    text { font-family: ${MONO}; font-size: ${FS}px; fill: ${P.fg}; white-space: pre; }
    .art { font-size: ${ART_FS}px; fill: ${P.art}; font-weight: 700; }
    .key { fill: ${P.key}; font-weight: 700; } .val { fill: ${P.fg}; } .dim { fill: ${P.dim}; }
    .accent { fill: ${P.accent}; font-weight: 700; } .pink { fill: ${P.pink}; font-weight: 700; }
  </style>
  <rect width="${W}" height="${H}" rx="12" fill="${P.bg}"/>
  <path d="M0 12 a12 12 0 0 1 12 -12 h${W - 24} a12 12 0 0 1 12 12 v16 h-${W} z" fill="${P.bar}"/>
  <circle cx="20" cy="14" r="5.5" fill="#ff5f56"/><circle cx="39" cy="14" r="5.5" fill="#ffbd2e"/><circle cx="58" cy="14" r="5.5" fill="#27c93f"/>
  <text x="${W / 2}" y="18" class="dim" text-anchor="middle" font-size="11">${esc(config.host || stats.login)} — neofetch</text>
  ${artSvg}
  ${infoSvg}
  <text x="${PAD}" y="${footY}" class="dim" font-size="11">Stats from GitHub's API, redrawn daily · updated ${esc(updated)} · longhorn drawn for this page</text>
</svg>
`;
}
