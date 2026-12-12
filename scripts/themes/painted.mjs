// One layout, dressed three ways: "meadow" (soft pastel hills), "night"
// (a starry sky) and "clean" (plain GitHub look). All artwork is drawn here.

import { esc, fmt, scoreInfo, highlightFacts, HOUR_MARKS } from "./common.mjs";

const SANS = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const SERIF = "'Iowan Old Style', Palatino, Georgia, 'Times New Roman', serif";

// Small seeded random so the art is the same on every run.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export const LOOKS = {
  meadow: {
    font: SERIF, title: "#3f4a35", text: "#4f5a45", muted: "#7a826c", accent: "#d9825b",
    accent2: "#7fa36b", track: "rgba(255,255,255,0.55)", panel: "rgba(255,253,246,0.72)", panelStroke: "rgba(127,163,107,0.35)",
    bar: "#e8a87c",
    background(W, H) {
      const r = rng(W * 7 + H);
      const spots = W > 600 ? [[0.52 * W, 34, 0.8], [0.7 * W, 22, 0.6], [0.36 * W, 26, 0.5]] : [[W - 118, 26, 0.45]];
      const clouds = spots.map(([cx, cy, s]) => {
        return `<g fill="#fffaf0" opacity="0.85">
      <ellipse cx="${cx}" cy="${cy}" rx="${46 * s}" ry="${15 * s}"/>
      <ellipse cx="${cx - 22 * s}" cy="${cy - 8 * s}" rx="${22 * s}" ry="${14 * s}"/>
      <ellipse cx="${cx + 14 * s}" cy="${cy - 12 * s}" rx="${26 * s}" ry="${17 * s}"/></g>`;
      }).join("");
      const flowers = Array.from({ length: Math.round(W / 22) }, () => {
        const x = r() * W, y = H - 5 - r() * 14;
        const c = ["#f6c6d0", "#fff1a8", "#ffffff", "#f3b391"][Math.floor(r() * 4)];
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.6 + r() * 1.8).toFixed(1)}" fill="${c}"/>`;
      }).join("");
      return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bfe0ee"/><stop offset="0.65" stop-color="#e9f3e4"/><stop offset="1" stop-color="#fbf0d9"/>
    </linearGradient>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/>
      <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0.06 0"/></filter>
  </defs>
  <rect width="${W}" height="${H}" rx="14" fill="url(#sky)"/>
  <circle cx="${W - 60}" cy="40" r="22" fill="#fff4c9" opacity="0.9"/>
  ${clouds}
  <path d="M0 ${H - 34} C ${W * 0.2} ${H - 50}, ${W * 0.38} ${H - 26}, ${W * 0.58} ${H - 40} S ${W * 0.86} ${H - 52}, ${W} ${H - 38} V ${H} H 0 Z" fill="#b9d49a" opacity="0.9"/>
  <path d="M0 ${H - 18} C ${W * 0.25} ${H - 30}, ${W * 0.45} ${H - 8}, ${W * 0.7} ${H - 22} S ${W * 0.92} ${H - 26}, ${W} ${H - 16} V ${H} H 0 Z" fill="#9cc27f"/>
  ${flowers}
  <rect width="${W}" height="${H}" rx="14" fill="#fff" fill-opacity="0" filter="url(#paper)"/>`;
    },
  },
  night: {
    font: SANS, title: "#f2f4ff", text: "#c9d0f0", muted: "#8f98c4", accent: "#ffd479",
    accent2: "#8fb8ff", track: "rgba(255,255,255,0.12)", panel: "rgba(16,24,54,0.62)", panelStroke: "rgba(143,184,255,0.22)",
    bar: "#8fb8ff",
    background(W, H) {
      const r = rng(W * 13 + H);
      const stars = Array.from({ length: Math.round((W * H) / 2600) }, () =>
        `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(0.4 + r() * 1.1).toFixed(2)}" fill="#ffffff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join("");
      return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1026"/><stop offset="1" stop-color="#1d2c55"/>
    </linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffe9b0" stop-opacity="0.35"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="14" fill="url(#sky)"/>
  ${stars}
  <circle cx="${W - 64}" cy="46" r="44" fill="url(#glow)"/>
  <path d="M ${W - 64} 26 a 20 20 0 1 0 14 34 a 16 16 0 1 1 -14 -34 z" fill="#ffe2a0"/>`;
    },
  },
  clean: {
    font: SANS, title: "#1f2328", text: "#424a53", muted: "#6e7781", accent: "#0969da",
    accent2: "#1a7f37", track: "#eaeef2", panel: "#f6f8fa", panelStroke: "#d0d7de",
    bar: "#54aeff",
    background(W, H) {
      return `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" fill="#ffffff" stroke="#d0d7de"/>`;
    },
  },
};

function style(t) {
  return `<style>
    text { font-family: ${t.font}; }
    .title { font-size: 20px; font-weight: 700; fill: ${t.title}; }
    .label { font-size: 13.5px; fill: ${t.text}; }
    .value { font-size: 13.5px; font-weight: 700; fill: ${t.title}; }
    .big { font-size: 40px; font-weight: 700; fill: ${t.title}; }
    .mid { font-size: 18px; font-weight: 700; fill: ${t.title}; }
    .score { font-size: 30px; font-weight: 700; fill: ${t.title}; }
    .accent { fill: ${t.accent}; font-weight: 700; }
    .small { font-size: 11.5px; fill: ${t.muted}; }
    .tiny { font-size: 10.5px; fill: ${t.muted}; }
  </style>`;
}

export function statsCard(look, stats, updated) {
  const t = LOOKS[look];
  const { score, parts, title } = scoreInfo(stats);
  const W = 495, H = 262;
  const rows = parts.map((p, i) => {
    const y = 72 + i * 23;
    return `<text x="28" y="${y}" class="label">${esc(p.label)}</text>` +
      `<text x="280" y="${y}" class="value" text-anchor="end">${fmt(p.value)}</text>`;
  }).join("\n  ");
  const r = 44, cx = 392, cy = 112, circ = 2 * Math.PI * r;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">${esc(stats.name)}'s GitHub stats</title>
  <desc id="d">Builder score ${score} out of 100 (${esc(title)}), from Ryan's own formula, not a GitHub rank. ${parts.map((p) => `${esc(p.label)}: ${p.value}`).join(". ")}.</desc>
  ${style(t)}
  ${t.background(W, H)}
  <text x="28" y="40" class="title">${esc(stats.name)}'s GitHub stats</text>
  ${rows}
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.track}" stroke-width="9"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.accent}" stroke-width="9" stroke-linecap="round"
          stroke-dasharray="${((score / 100) * circ).toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>
  <text x="${cx}" y="${cy + 11}" class="score" text-anchor="middle">${score}</text>
  <text x="${cx}" y="${cy + r + 24}" class="label" text-anchor="middle" font-weight="700">${esc(title)}</text>
  <text x="${cx}" y="${cy + r + 40}" class="tiny" text-anchor="middle">builder score · my own formula,</text>
  <text x="${cx}" y="${cy + r + 53}" class="tiny" text-anchor="middle">not a GitHub rank</text>
  <text x="28" y="222" class="small">From GitHub's API · updated ${esc(updated)}</text>
</svg>
`;
}

export function highlightsCard(look, stats, updated) {
  const t = LOOKS[look];
  const w = stats.highlights;
  const f = highlightFacts(stats);
  const W = 840, H = 500;
  const panel = (x, y, pw, ph) => `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="12" fill="${t.panel}" stroke="${t.panelStroke}"/>`;

  const tiles = f.tiles.map(([label, value], i) => {
    const x = 300 + (i % 2) * 125, y = 112 + Math.floor(i / 2) * 64;
    return `<text x="${x}" y="${y}" class="mid">${fmt(value)}</text><text x="${x}" y="${y + 18}" class="small">${esc(label)}</text>`;
  }).join("\n  ");

  const highlights = f.highlights.map(([label, value], i) =>
    `<text x="572" y="${108 + i * 38}" class="small">${esc(label)}</text><text x="572" y="${125 + i * 38}" class="value">${esc(value)}</text>`).join("\n  ");

  const repos = w.topRepos.map((r, i) =>
    `<text x="572" y="${244 + i * 19}" class="label">${i + 1}. ${esc(r.name)} <tspan class="small">${fmt(r.commits)} commits</tspan></text>`).join("\n  ");

  const langs = stats.languageShares.slice(0, 3).map((l, i) =>
    `<text x="40" y="${266 + i * 19}" class="label"><tspan fill="${esc(l.color || t.muted)}">●</tspan> ${esc(l.name)} <tspan class="small">${(100 * l.share).toFixed(1)}%</tspan></text>`).join("\n  ");

  const max = Math.max(1, ...w.hours);
  const bars = w.hours.map((v, i) => {
    const bw = 26, gap = (760 - 24 * bw) / 23, x = 40 + i * (bw + gap);
    const h = Math.max(2, (v / max) * 62);
    const mark = HOUR_MARKS[i] ? `<text x="${(x + bw / 2).toFixed(1)}" y="428" class="tiny" text-anchor="middle">${HOUR_MARKS[i]}</text>` : "";
    return `<rect x="${x.toFixed(1)}" y="${(410 - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="4" fill="${t.bar}" opacity="${v ? 0.95 : 0.35}"/>` + mark;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">All-time highlights</title>
  <desc id="d">${esc(stats.name)} on GitHub ${esc(f.sinceLine)}: ${fmt(w.contributions)} contributions, ${esc(f.privateLine)}. ${f.tiles.map(([l, v]) => `${l}: ${v}`).join(", ")}. ${f.highlights.map(([l, v]) => `${l}: ${v}`).join(", ")}. ${esc(f.persona)}, ${esc(f.personaLine)}.</desc>
  ${style(t)}
  ${t.background(W, H)}
  <text x="40" y="52" class="title" font-size="26">All-time <tspan class="accent">highlights</tspan></text>
  <text x="40" y="74" class="small">${esc(stats.name)} on GitHub, ${esc(f.sinceLine)}</text>
  ${panel(28, 86, 252, 238)}
  <text x="40" y="136" class="big">${fmt(w.contributions)}</text>
  <text x="40" y="156" class="label">contributions</text>
  <text x="40" y="176" class="small">${esc(f.privateLine)}</text>
  <text x="40" y="210" class="mid" fill="${t.accent}">${esc(f.persona)}</text>
  <text x="40" y="228" class="small">${esc(f.personaLine)}</text>
  <text x="40" y="250" class="small">Top languages</text>
  ${langs}
  ${panel(288, 86, 268, 238)}
  ${tiles}
  ${panel(564, 86, 248, 238)}
  ${highlights}
  <text x="572" y="226" class="small">Top public repos</text>
  ${repos}
  <text x="40" y="342" class="small">Commits by hour of day (${esc(w.timeZone)})</text>
  ${bars}
  <text x="40" y="452" class="small">From GitHub's API · private work counted only as totals · updated ${esc(updated)}</text>
</svg>
`;
}
