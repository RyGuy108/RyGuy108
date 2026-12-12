// Small text helpers for the card.

import { builderScore, scoreTitle } from "./score.mjs";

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
