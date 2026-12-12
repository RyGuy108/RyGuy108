// Fetches live GitHub data and writes the cards into cards/.
//   GITHUB_TOKEN=... node scripts/generate.mjs [login]
// Options:
//   --from-file cards/data.json   render saved data instead of calling GitHub
//   --all-themes                  also write every theme to cards/previews/
// The theme comes from profile.config.json ("terminal", "meadow", "night", "clean").

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fetchUserData } from "./github.mjs";
import { computeStats } from "./stats.mjs";
import { builderScore } from "./score.mjs";
import { THEMES } from "./themes/index.mjs";

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--from-file");
const login = args.find((a, i) => !a.startsWith("--") && i !== fileIdx + 1) || process.env.GITHUB_LOGIN || "RyGuy108";
const config = JSON.parse(await readFile("profile.config.json", "utf8"));
const theme = THEMES[config.theme];
if (!theme) throw new Error(`Unknown theme "${config.theme}". Pick one of: ${Object.keys(THEMES).join(", ")}`);

let stats;
if (fileIdx >= 0) {
  stats = JSON.parse(await readFile(args[fileIdx + 1], "utf8"));
} else {
  const token = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN (or STATS_TOKEN) to read GitHub data.");
  stats = computeStats(await fetchUserData(token, login), { timeZone: config.timeZone });
}
const updated = new Date().toISOString().slice(0, 10);

await mkdir("cards", { recursive: true });
await writeFile("cards/data.json", JSON.stringify(stats, null, 2) + "\n");
await writeFile("cards/stats.svg", theme.statsCard(stats, updated));
await writeFile("cards/highlights.svg", theme.highlightsCard(stats, updated));

if (args.includes("--all-themes")) {
  await mkdir("cards/previews", { recursive: true });
  for (const [name, t] of Object.entries(THEMES)) {
    await writeFile(`cards/previews/${name}-stats.svg`, t.statsCard(stats, updated));
    await writeFile(`cards/previews/${name}-highlights.svg`, t.highlightsCard(stats, updated));
  }
}

const { score, parts } = builderScore(stats);
console.log(`Theme: ${config.theme}. Builder score: ${score}/100`);
for (const p of parts) console.log(`  ${p.label}: ${p.value} (credit ${(100 * p.credit).toFixed(0)}%, weight ${p.weight})`);
const h = stats.highlights;
console.log(`All time since ${h.since}: ${h.contributions} contributions, ${h.privateContributions} private, ${h.commits} commits, ${h.prsOpened} PRs, ${h.prsMerged} merged, persona ${h.persona?.name}`);
