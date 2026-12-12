// Helpers shared by every theme.

import { builderScore, scoreTitle } from "../score.mjs";
import { BANNER } from "./banner.mjs";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export const fmt = (n) => Number(n).toLocaleString("en-US");
export const pct = (x) => `${Math.round(100 * x)}%`;

export function hourLabel(h) {
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 === 0 ? 12 : h % 12} ${suffix}`;
}

export function zoneLabel(timeZone, date = new Date()) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
    .formatToParts(date).find((p) => p.type === "timeZoneName");
  return part ? part.value : timeZone;
}

export function dayLabel(ymd) {
  return new Date(`${ymd}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function scoreInfo(stats) {
  const { score, parts } = builderScore(stats);
  return { score, parts, title: scoreTitle(score) };
}

export function asciiBanner(word, year) {
  const rows = BANNER[word].map((r) => r);
  for (const digit of String(year)) BANNER[digit].forEach((r, i) => { rows[i] += " " + r; });
  return rows;
}

// Short, plain lines that every theme shows on the wrapped card.
export function wrappedFacts(stats) {
  const w = stats.wrapped;
  const p = w.persona;
  return {
    privateLine: w.privateContributions > 0
      ? `${fmt(w.privateContributions)} in private repos (${pct(w.privateShare)})`
      : "private repos not included",
    tiles: [
      ["Commits", w.commits],
      ["PRs opened", w.prsOpened],
      ["PRs merged", w.prsMerged],
      ["New repos", w.reposCreated],
      ["Active days", w.activeDays],
      ["Longest streak", w.longestStreak],
    ],
    highlights: [
      ["Busiest day", w.busiestDay ? `${dayLabel(w.busiestDay.date)} · ${fmt(w.busiestDay.count)}` : "—"],
      ["Busiest month", w.busiestMonth ? `${w.busiestMonth.name} · ${fmt(w.busiestMonth.count)}` : "—"],
      ["Favorite day", w.busiestWeekday ?? "—"],
    ],
    persona: p ? p.name : "Still deciding",
    personaLine: p ? `most commits around ${hourLabel(p.peakHour)} ${zoneLabel(w.timeZone)}` : "no public commits yet",
  };
}

export const MONTH_LETTERS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
