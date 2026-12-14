// Takes a dated snapshot of Steam's public Top Sellers and Most Played charts (top 100 each),
// then fetches each game's store tags, genres, categories and short description.
// Raw responses are cached under audit/charts/ so the run can be resumed. Read-only on Steam.
//
//   node scripts/fetch-steam-charts.mjs
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";
const RAW = "audit/charts/raw";
const OUT = "data/charts.json";
const CHARTS = { topSellers: "https://store.steampowered.com/charts/topselling", mostPlayed: "https://store.steampowered.com/charts/mostplayed" };
mkdirSync(RAW, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const entity = (m, body) => {
  const code = /^&#(x[0-9a-f]+|\d+);$/i.exec(m);
  if (!code) return " ";
  try { return String.fromCodePoint(code[1][0].toLowerCase() === "x" ? parseInt(code[1].slice(1), 16) : +code[1]); } catch { return " "; }
};
const strip = (s) => s.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&#x[0-9a-f]+;|&#\d+;|&[a-z]+;/gi, entity).replace(/\s+/g, " ").trim();
const num = (s) => +String(s).replace(/[^\d-]/g, "");

async function get(url, cacheFile, { asJson = false, cookie = "" } = {}) {
  if (existsSync(cacheFile)) return asJson ? JSON.parse(readFileSync(cacheFile, "utf8")) : readFileSync(cacheFile, "utf8");
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", ...(cookie ? { Cookie: cookie } : {}) }, signal: AbortSignal.timeout(25000) });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      writeFileSync(cacheFile, text);
      return asJson ? JSON.parse(text) : text;
    } catch (e) {
      if (attempt >= 4) throw e;
      await sleep(15000 * (attempt + 1));
    }
  }
}

/** Rows of one chart: rank, app id, name, and the extra columns as plain text. */
function parseChart(html) {
  const rows = [];
  for (const tr of html.split("<tr").slice(1)) {
    if (!tr.includes("store.steampowered.com/app/")) continue;
    const app = /store\.steampowered\.com\/app\/(\d+)\//.exec(tr);
    const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => strip(m[1]));
    if (!app || cells.length < 2) continue;
    rows.push({ rank: num(cells[0]), appId: +app[1], name: cells[1], cells: cells.slice(2) });
  }
  return rows;
}

const capturedAt = new Date().toISOString();
const charts = {};
for (const [key, url] of Object.entries(CHARTS)) {
  charts[key] = parseChart(await get(url, `${RAW}/chart-${key}.html`));
}

const byApp = new Map();
const note = (key, r) => {
  const g = byApp.get(r.appId) ?? { appId: r.appId, name: r.name };
  g[key] = key === "mostPlayed" ? { rank: r.rank, playingNow: num(r.cells[1]), peakToday: num(r.cells[2]) } : { rank: r.rank, change: r.cells[0], lastWeek: num(r.cells[1]) };
  g.price = g.price || r.cells.find((c) => c && !/^[▲▼▼\s\d,+-]+$/.test(c) && c !== "Free To Play") || (r.cells[0] === "Free To Play" ? "Free To Play" : g.price || "");
  byApp.set(r.appId, g);
};

for (const [key, rows] of Object.entries(charts)) for (const r of rows) note(key, r);

const games = [];
let i = 0;
for (const g of [...byApp.values()].sort((a, b) => Math.min(a.topSellers?.rank ?? 999, a.mostPlayed?.rank ?? 999) - Math.min(b.topSellers?.rank ?? 999, b.mostPlayed?.rank ?? 999))) {
  i += 1;
  const out = { ...g };
  try {
    const det = await get(`https://store.steampowered.com/api/appdetails?appids=${g.appId}&cc=us&l=schinese`, `${RAW}/appdetails-${g.appId}.json`, { asJson: true });
    const d = det?.[String(g.appId)]?.data;
    if (d) {
      out.nameZh = d.name && d.name !== g.name ? d.name : "";
      out.description = String(d.short_description ?? "").slice(0, 220);
      out.releaseDate = d.release_date?.date ?? "";
      out.type = d.type ?? ""; // "game", "application", "dlc", …
      out.isFree = d.is_free ?? false;
      out.developers = (d.developers ?? []).slice(0, 3);
      out.genres = (d.genres ?? []).map((x) => (typeof x === "string" ? x : x.description));
      out.categories = (d.categories ?? []).map((x) => x.description);
    } else out.detailsMissing = true;
    await sleep(1100);
    const page = await get(`https://store.steampowered.com/app/${g.appId}/?l=english&cc=us`, `${RAW}/store-${g.appId}.html`, { cookie: "birthtime=628848001; lastagecheckage=1-0-1990; wants_mature_content=1" });
    out.tags = [...page.matchAll(/class="app_tag"[^>]*>\s*([^<]+?)\s*</g)].map((m) => m[1].trim()).slice(0, 20);
    out.ageGated = out.tags.length === 0 && /birthtime|Enter your date of birth/i.test(page);
  } catch (e) {
    out.error = String(e.message ?? e).slice(0, 120);
  }
  games.push(out);
  if (i % 10 === 0) process.stderr.write(`${i}/${byApp.size}\n`);
  await sleep(1100);
}

writeFileSync(
  OUT,
  JSON.stringify(
    {
      source: { charts: CHARTS, capturedAt, note: "Steam 的公开榜单，抓取当天的一次快照。畅销榜按销量，畅玩榜按当前在线人数；两张表各取前 100，合并后按游戏去重。" },
      counts: { topSellers: charts.topSellers.length, mostPlayed: charts.mostPlayed.length, distinct: games.length },
      games
    },
    null,
    1
  ) + "\n"
);
console.log(`charts: ${charts.topSellers.length} + ${charts.mostPlayed.length} = ${games.length} distinct games; with tags: ${games.filter((g) => (g.tags ?? []).length).length}; age-gated: ${games.filter((g) => g.ageGated).length}; errors: ${games.filter((g) => g.error).length}; details missing: ${games.filter((g) => g.detailsMissing).length}`);
