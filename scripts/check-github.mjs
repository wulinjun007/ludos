// Verifies candidate GitHub repositories through the public GitHub REST API.
// No credentials are used. A repo only enters the resources page if the API returns it.
import { writeFileSync, mkdirSync } from "node:fs";

const CANDIDATES = [
  // Resource collections
  "ellisonleao/magictools", "Calinou/awesome-gamedev", "mbrukman/awesome-gamedev", "Kavex/GameDev-Resources", "leereilly/games",
  // Books / reference material whose source is public
  "munificent/book",
  // Design & prototyping tools
  "inkle/ink", "YarnSpinnerTool/YarnSpinner", "klembot/twinejs", "ledoux/bitsy", "Ludii/Ludii",
  "BorisTheBrave/grids", "mxgmn/WaveFunctionCollapse", "nesbox/TIC-80",
  // Open-source engines
  "godotengine/godot", "phaserjs/phaser", "melonjs/melonJS", "pixijs/pixijs",
  // Open-source games as reference implementations of mechanics
  "NetHack/NetHack", "tmewett/BrogueCE", "CleverRaven/CataclysmDDA", "angband/angband", "OpenRA/OpenRA",
  "openttd/openttd", "id-Software/DOOM", "id-Software/Quake", "diasurgical/devilution", "dfhack/dfhack",
  // Game AI and algorithms
  "lightvector/KataGo", "LeelaChessZero/lc0", "anvaka/ngraph.path",
  // Engineering patterns for implementing mechanics
  "Habrador/Unity-Programming-Patterns",
  // Data access
  "lcosmin/boardgamegeek",
];

const SEARCHES = [
  "awesome game design", "game design patterns", "game mechanics taxonomy",
  "game design document template", "boardgamegeek dataset", "video games dataset",
  "ludeme", "gamedev awesome", "game ontology", "gacha simulator pity",
];

const headers = { Accept: "application/vnd.github+json", "User-Agent": "ludos-resource-check" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers });
  const remaining = res.headers.get("x-ratelimit-remaining");
  if (!res.ok) return { status: res.status, remaining };
  return { status: res.status, remaining, data: await res.json() };
}

const repos = [];
for (const full of CANDIDATES) {
  const r = await getJson(`https://api.github.com/repos/${full}`);
  if (r.status === 200) {
    const d = r.data;
    repos.push({
      full_name: d.full_name, html_url: d.html_url, description: d.description,
      stars: d.stargazers_count, license: d.license?.spdx_id ?? null, archived: d.archived,
      pushed_at: d.pushed_at, topics: d.topics?.slice(0, 8) ?? [], default_branch: d.default_branch,
    });
  } else {
    repos.push({ full_name: full, missing: true, status: r.status });
  }
  console.error(`${r.status}\t${full}\t(remaining ${r.remaining})`);
  await sleep(250);
}

const searches = [];
for (const q of SEARCHES) {
  const r = await getJson(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=6`);
  if (r.status === 200) {
    searches.push({ q, total: r.data.total_count, items: r.data.items.map((d) => ({ full_name: d.full_name, stars: d.stargazers_count, description: (d.description ?? "").slice(0, 140), license: d.license?.spdx_id ?? null, pushed_at: d.pushed_at })) });
  } else {
    searches.push({ q, status: r.status });
  }
  console.error(`search ${r.status}\t${q}`);
  await sleep(6500);
}

mkdirSync("audit", { recursive: true });
writeFileSync("audit/github-resources.json", JSON.stringify({ checkedAt: new Date().toISOString(), repos, searches }, null, 1));

const ok = repos.filter((r) => !r.missing);
console.log(`\nEXISTING: ${ok.length} / ${repos.length}`);
for (const r of ok) console.log(`  ✓ ${r.full_name}  ★${r.stars}  [${r.license ?? "no license"}]${r.archived ? " ARCHIVED" : ""}  pushed ${r.pushed_at.slice(0, 10)}`);
console.log(`\nNOT FOUND / INACCESSIBLE: ${repos.filter((r) => r.missing).map((r) => `${r.full_name}(${r.status})`).join(", ") || "none"}`);
console.log(`\nSEARCH RESULTS:`);
for (const s of searches) {
  if (s.status) { console.log(`  [${s.q}] status ${s.status}`); continue; }
  console.log(`  [${s.q}] total ${s.total}`);
  for (const it of s.items) console.log(`      ${it.full_name}  ★${it.stars}  ${it.description}`);
}
