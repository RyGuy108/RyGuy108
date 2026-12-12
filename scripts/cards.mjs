// Renders the stats and languages cards as standalone SVG.

import { builderScore } from "./score.mjs";

export const THEMES = {
  light: { bg: "#ffffff", border: "#d0d7de", title: "#1f2328", text: "#424a53", muted: "#6e7781", track: "#eaeef2", accent: "#0969da" },
  dark:  { bg: "#0d1117", border: "#30363d", title: "#e6edf3", text: "#c9d1d9", muted: "#8b949e", track: "#21262d", accent: "#58a6ff" },
};

const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const fmt = (n) => Number(n).toLocaleString("en-US");

export function statsCard(stats, theme, updated) {
  const t = THEMES[theme];
  const { score, parts } = builderScore(stats);
  const W = 495, H = 228;
  const rows = parts.map((p, i) => {
    const y = 66 + i * 23;
    return `<text x="25" y="${y}" class="label">${esc(p.label)}</text>` +
      `<text x="275" y="${y}" class="value" text-anchor="end">${fmt(p.value)}</text>`;
  }).join("\n  ");

  const r = 46, cx = 390, cy = 112, circ = 2 * Math.PI * r;
  const dash = ((score / 100) * circ).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(stats.name)}'s GitHub stats</title>
  <desc id="d">Builder score ${score} out of 100, from Ryan's own formula, not a GitHub rank. ${parts.map((p) => `${p.label}: ${p.value}`).join(". ")}.</desc>
  <style>
    text { font-family: ${FONT}; }
    .title { font-size: 17px; font-weight: 600; fill: ${t.title}; }
    .label { font-size: 13.5px; fill: ${t.text}; }
    .value { font-size: 13.5px; font-weight: 600; fill: ${t.title}; }
    .score { font-size: 28px; font-weight: 700; fill: ${t.title}; }
    .small { font-size: 11px; fill: ${t.muted}; }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="6" fill="${t.bg}" stroke="${t.border}"/>
  <text x="25" y="34" class="title">${esc(stats.name)}'s GitHub stats</text>
  ${rows}
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.track}" stroke-width="8"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.accent}" stroke-width="8" stroke-linecap="round"
          stroke-dasharray="${dash} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>
  <text x="${cx}" y="${cy + 10}" class="score" text-anchor="middle">${score}</text>
  <text x="${cx}" y="${cy + r + 24}" class="small" text-anchor="middle">Builder score / 100</text>
  <text x="${cx}" y="${cy + r + 38}" class="small" text-anchor="middle">my own formula, not a GitHub rank</text>
  <text x="25" y="${H - 14}" class="small">From GitHub's API · updated ${esc(updated)}</text>
</svg>
`;
}

// Notebook files are mostly saved outputs (JSON, images), so their byte counts
// would drown out every other language. They are left out of the shares only.
export const EXCLUDED_FROM_SHARES = ["Jupyter Notebook"];

export function languagesCard(allTotals, theme, updated, top = 6) {
  const t = THEMES[theme];
  const languageTotals = allTotals.filter((l) => !EXCLUDED_FROM_SHARES.includes(l.name));
  const total = languageTotals.reduce((s, l) => s + l.bytes, 0) || 1;
  const shown = languageTotals.slice(0, top);
  const rest = languageTotals.slice(top).reduce((s, l) => s + l.bytes, 0);
  if (rest > 0) shown.push({ name: "Other", color: t.muted, bytes: rest });

  const W = 410, barX = 25, barW = W - 50;
  const rows = Math.ceil(shown.length / 2);
  const H = 92 + rows * 24 + 18;

  let x = barX;
  const segs = shown.map((l) => {
    const w = (l.bytes / total) * barW;
    const seg = `<rect x="${x.toFixed(2)}" y="52" width="${w.toFixed(2)}" height="8" fill="${esc(l.color || t.muted)}"/>`;
    x += w;
    return seg;
  }).join("");

  const legend = shown.map((l, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const lx = barX + col * 185, ly = 88 + row * 24;
    const pct = ((100 * l.bytes) / total).toFixed(1);
    return `<circle cx="${lx + 5}" cy="${ly - 4}" r="5" fill="${esc(l.color || t.muted)}"/>` +
      `<text x="${lx + 16}" y="${ly}" class="label">${esc(l.name)} <tspan class="small">${pct}%</tspan></text>`;
  }).join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Most used languages</title>
  <desc id="d">Share of code by size across public, non-fork repositories, Jupyter notebooks excluded. ${shown.map((l) => `${l.name} ${((100 * l.bytes) / total).toFixed(1)}%`).join(", ")}.</desc>
  <style>
    text { font-family: ${FONT}; }
    .title { font-size: 17px; font-weight: 600; fill: ${t.title}; }
    .label { font-size: 13px; fill: ${t.text}; }
    .small { font-size: 11px; fill: ${t.muted}; }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="6" fill="${t.bg}" stroke="${t.border}"/>
  <text x="25" y="34" class="title">Most used languages</text>
  <clipPath id="bar"><rect x="${barX}" y="52" width="${barW}" height="8" rx="4"/></clipPath>
  <g clip-path="url(#bar)"><rect x="${barX}" y="52" width="${barW}" height="8" fill="${t.track}"/>${segs}</g>
  ${legend}
  <text x="25" y="${H - 14}" class="small">By code size in public repos, notebooks excluded · updated ${esc(updated)}</text>
</svg>
`;
}
