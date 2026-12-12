// Fetches live GitHub data and writes the cards into cards/.
//   GITHUB_TOKEN=... node scripts/generate.mjs [login]
// With --from-file data.json it renders saved API data instead of calling GitHub.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fetchUserData } from "./github.mjs";
import { computeStats } from "./stats.mjs";
import { statsCard, languagesCard } from "./cards.mjs";
import { builderScore } from "./score.mjs";

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--from-file");
const login = args.find((a, i) => !a.startsWith("--") && i !== fileIdx + 1) || process.env.GITHUB_LOGIN || "RyGuy108";

let raw;
if (fileIdx >= 0) {
  raw = JSON.parse(await readFile(args[fileIdx + 1], "utf8"));
} else {
  const token = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN (or STATS_TOKEN) to read GitHub data.");
  raw = await fetchUserData(token, login);
}

const stats = computeStats(raw);
const updated = new Date().toISOString().slice(0, 10);

await mkdir("cards", { recursive: true });
for (const theme of ["light", "dark"]) {
  await writeFile(`cards/stats-${theme}.svg`, statsCard(stats, theme, updated));
  await writeFile(`cards/languages-${theme}.svg`, languagesCard(stats.languageTotals, theme, updated));
}

const { score, parts } = builderScore(stats);
console.log(`Builder score: ${score}/100`);
for (const p of parts) console.log(`  ${p.label}: ${p.value} (credit ${(100 * p.credit).toFixed(0)}%, weight ${p.weight})`);
