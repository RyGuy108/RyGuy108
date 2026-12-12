// Fetches live GitHub data and draws the profile card into cards/.
//   GITHUB_TOKEN=... node scripts/generate.mjs [login]
// Options:
//   --from-file cards/data.json   render saved data instead of calling GitHub
//   --all-palettes                also draw every color palette into cards/previews/
// Colors, art and the "about" lines come from profile.config.json.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fetchUserData } from "./github.mjs";
import { computeStats } from "./stats.mjs";
import { builderScore } from "./score.mjs";
import { profileCard, PALETTES } from "./card.mjs";

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--from-file");
const login = args.find((a, i) => !a.startsWith("--") && i !== fileIdx + 1) || process.env.GITHUB_LOGIN || "RyGuy108";
const config = JSON.parse(await readFile("profile.config.json", "utf8"));
if (!PALETTES[config.theme]) throw new Error(`Unknown theme "${config.theme}". Pick one of: ${Object.keys(PALETTES).join(", ")}`);
const art = await readFile(config.art, "utf8");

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
await writeFile("cards/profile.svg", profileCard(stats, config, art, updated));

if (args.includes("--all-palettes")) {
  await mkdir("cards/previews", { recursive: true });
  for (const name of Object.keys(PALETTES)) {
    await writeFile(`cards/previews/${name}.svg`, profileCard(stats, config, art, updated, name));
  }
}

const { score, parts } = builderScore(stats);
console.log(`Theme: ${config.theme}. Builder score: ${score}/100`);
for (const p of parts) console.log(`  ${p.label}: ${p.value} (credit ${(100 * p.credit).toFixed(0)}%, weight ${p.weight})`);
const h = stats.highlights;
console.log(`All time since ${h.since}: ${h.contributions} contributions, ${h.privateContributions} private, ${h.commits} commits, ${h.prsOpened} PRs, ${h.prsMerged} merged, persona ${h.persona?.name}`);
