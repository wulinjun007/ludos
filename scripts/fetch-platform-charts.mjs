// Snapshots the top charts of the other platforms the site covers, next to the Steam snapshot
// (scripts/fetch-steam-charts.mjs). Output: data/charts-platforms.json, raw ranks and names only;
// mechanic attribution happens at build time in src/lib/attributions.mjs.
//
// Sources, in the order the page shows them:
//   App Store (CN)     Apple's public iTunes RSS, top free games + top paid games, 100 each.
//   Google Play (US)   Top free games, 45 entries. The chart only renders in a browser, so the list
//                      is captured from the page into audit/charts/raw/googleplay-top.json; the
//                      descriptions are then fetched from each app's public store page.
//   Douyin mini games  SeaData's public ranking API (third party, not Douyin's own), bestselling
//                      and popular lists. WeChat mini games come from the same API.
//   WeChat mini games  SeaData, bestselling and popular lists, top 100 each (of 200 published).
//   Chinese Android    Wandoujia game ranking (list captured in a browser into
//                      audit/charts/raw/wandoujia-top.json, top 100 taken) and Xiaomi's game
//                      category ranking (server-rendered page, top 10).
//
// Usage: node scripts/fetch-platform-charts.mjs [--refresh]
//        --refresh re-fetches the SeaData and Apple lists; otherwise cached copies are reused.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(root, "audit/charts/raw");
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const refresh = process.argv.includes("--refresh");
mkdirSync(join(RAW, "gp-details"), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (file) => JSON.parse(readFileSync(join(RAW, file), "utf8"));

async function get(url, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "zh-CN,zh;q=0.9,en;q=0.8" }, signal: AbortSignal.timeout(25000) });
      if (res.ok) return await res.text();
      last = new Error(`${res.status} ${url}`);
      if (res.status === 429 || res.status >= 500) await sleep(1500 * (i + 1));
      else break;
    } catch (e) {
      last = e;
      await sleep(800 * (i + 1));
    }
  }
  throw last;
}

async function cachedJson(file, fetcher) {
  const path = join(RAW, file);
  if (!refresh && existsSync(path)) return JSON.parse(readFileSync(path, "utf8"));
  const data = await fetcher();
  writeFileSync(path, JSON.stringify(data, null, 1));
  return data;
}

const ENTITIES = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, k) => {
  if (k[0] === "#") return String.fromCodePoint(k[1].toLowerCase() === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
  return ENTITIES[k.toLowerCase()] ?? m;
});
const clean = (s, max = 400) => {
  // Store copy often carries emoji; drop them so the excerpt reads cleanly on the page.
  const t = decode(String(s ?? "")).replace(/<[^>]+>/g, " ").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
};

// ------------------------------------------------------------------ App Store (CN)
async function appStore() {
  const lists = [
    ["free", "免费游戏榜", "https://itunes.apple.com/cn/rss/topfreeapplications/limit=100/genre=6014/json", "apple-cn-free.json"],
    ["paid", "付费游戏榜", "https://itunes.apple.com/cn/rss/toppaidapplications/limit=100/genre=6014/json", "apple-cn-paid.json"]
  ];
  const items = new Map();
  let updated = "";
  for (const [listId, , url, cache] of lists) {
    const feed = (await cachedJson(cache, async () => JSON.parse(await get(url)))).feed;
    updated ||= (feed.updated?.label ?? "").slice(0, 10);
    for (const [i, e] of (feed.entry ?? []).entries()) {
      const id = e.id?.attributes?.["im:id"];
      if (!id) continue;
      const cur = items.get(id) ?? { id, name: e["im:name"]?.label ?? "", developer: e["im:artist"]?.label ?? "", description: clean(e.summary?.label ?? "", 400), tags: [], genres: e.category?.attributes?.label ? [e.category.attributes.label] : [], lists: {}, url: `https://apps.apple.com/cn/app/id${id}` };
      cur.lists[listId] = i + 1;
      items.set(id, cur);
    }
  }
  return {
    id: "appstore", name: "App Store", region: "中国区",
    source: { name: "Apple 公开的 iTunes RSS 榜单", url: "https://itunes.apple.com/cn/rss/topfreeapplications/limit=100/genre=6014/json", note: "苹果自己发布的榜单订阅，含简短简介、开发者和分类。", capturedAt: updated || new Date().toISOString().slice(0, 10) },
    lists: [{ id: "free", label: "免费游戏榜", url: "https://apps.apple.com/cn/charts" }, { id: "paid", label: "付费游戏榜", url: "https://apps.apple.com/cn/charts" }],
    items: [...items.values()]
  };
}

// ------------------------------------------------------------------ Google Play (US)
function gpDescription(html) {
  const start = html.indexOf('data-g-id="description"');
  if (start !== -1) {
    const body = html.slice(start);
    const gt = body.indexOf(">");
    const end = body.indexOf("</div>", gt);
    const seg = body.slice(gt + 1, end === -1 ? gt + 3000 : end);
    const text = clean(seg.replace(/<br\s*\/?>/gi, ". "), 400);
    if (text) return text;
  }
  const m = html.match(/<meta name="description" content="([^"]*)"/);
  return m ? clean(m[1], 400) : "";
}

async function googlePlay() {
  const top = readJson("googleplay-top.json");
  const rows = top.free ?? [];
  const items = [];
  for (const row of rows) {
    const rank = Number(row.lines?.[0]);
    const name = row.lines?.[1] ?? row.id;
    const category = row.lines?.[2] ?? "";
    if (!row.id || !rank) continue;
    const cacheFile = join(RAW, "gp-details", `${row.id}.json`);
    let detail;
    if (existsSync(cacheFile)) detail = JSON.parse(readFileSync(cacheFile, "utf8"));
    else {
      const html = await get(`https://play.google.com/store/apps/details?id=${encodeURIComponent(row.id)}&hl=en_US&gl=US`);
      detail = { description: gpDescription(html) };
      writeFileSync(cacheFile, JSON.stringify(detail, null, 1));
      await sleep(250);
    }
    items.push({ id: row.id, name, description: clean(detail.description ?? "", 400), tags: category ? [category] : [], genres: category ? [category] : [], lists: { free: rank }, url: `https://play.google.com/store/apps/details?id=${encodeURIComponent(row.id)}` });
  }
  return {
    id: "googleplay", name: "Google Play", region: "美国区",
    source: { name: "Google Play 游戏分类页的 Top charts（Top free）", url: "https://play.google.com/store/apps/category/GAME", note: "榜单列表只有浏览器里才渲染，从页面抓取；简介取自各应用的商店页。Google Play 不向中国大陆提供，所以取美国区。", capturedAt: (top.capturedAt ?? "").slice(0, 10) },
    lists: [{ id: "free", label: "免费游戏榜", url: "https://play.google.com/store/apps/category/GAME" }],
    items
  };
}

// ------------------------------------------------------------------ mini games (SeaData)
async function miniGames(platform, id, listDefs) {
  const slug = `${platform}-minigame`;
  const url = `https://api.seadata.ai/api/v1/rankings/${slug}/list?cache_version=2&ranking_types=${listDefs.map((l) => l.type).join("%2C")}&limit=100&offset=0`;
  const cache = `seadata-${platform}.json`;
  const data = await cachedJson(cache, async () => JSON.parse(await get(url)));
  const payload = data.data ?? data;
  const items = new Map();
  for (const col of payload.columns ?? []) {
    const listId = listDefs.find((l) => l.type === col.ranking_type)?.id;
    if (!listId) continue;
    for (const e of col.entries ?? []) {
      const key = e.app_id ?? e.name;
      const tags = (e.tags ?? []).filter(Boolean);
      const cur = items.get(key) ?? { id: key, name: e.name, developer: e.developer ?? "", description: clean(e.summary ?? "", 120), tags, genres: tags, lists: {} };
      if (e.rank) cur.lists[listId] = e.rank;
      items.set(key, cur);
    }
  }
  return {
    id, name: platform === "douyin" ? "抖音小游戏" : "微信小游戏", region: "中国",
    source: { name: "SeaData 小游戏榜单（第三方，不是抖音或微信官方发布）", url: `https://www.seadata.ai/rankings/${slug}`, note: platform === "douyin" ? "抖音小游戏榜：畅销榜与热门榜，SeaData 按公开数据整理。" : "微信小游戏榜：畅销榜与热门榜，各取前 100（SeaData 每榜公布 200 条）。有简介的只有抖音榜。", capturedAt: payload.date ?? "" },
    lists: listDefs.map((l) => ({ id: l.id, label: l.label, url: `https://www.seadata.ai/rankings/${slug}` })),
    items: [...items.values()]
  };
}

// ------------------------------------------------------------------ Chinese Android stores
function parseXiaomi(html) {
  const out = [];
  const at = html.indexOf('class="ranklist"');
  if (at === -1) return out;
  const seg = html.slice(at);
  for (const m of seg.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
    const b = m[1];
    const rank = Number((b.match(/<span[^>]*>(\d+)<\/span>/) ?? [])[1]);
    const id = (b.match(/href="\/details\?id=([^"]+)"/) ?? [])[1];
    const name = clean((b.match(/class="hd"[^>]*>([\s\S]*?)<\/a>/) ?? [])[1] ?? "", 80);
    const category = (b.match(/class="intro-category"[^>]*>([^<]+)/) ?? [])[1]?.trim() ?? "";
    if (rank && id && name) out.push({ rank, id, name, category });
    if (out.length >= 10) break;
  }
  return out;
}

async function androidStores() {
  const wdj = readJson("wandoujia-top.json");
  const items = new Map();
  const add = (it) => {
    const key = it.name.replace(/\s+/g, "");
    const cur = items.get(key) ?? { id: it.id, name: it.name, developer: "", description: "", tags: [], genres: [], lists: {}, url: it.url ?? "" };
    for (const [k, v] of Object.entries(it.lists)) cur.lists[k] = v;
    if (it.description && !cur.description) cur.description = it.description;
    if (it.tags?.length) cur.tags = [...new Set([...cur.tags, ...it.tags])];
    cur.genres = cur.tags;
    items.set(key, cur);
  };
  // Expanding the list in the browser repeats some cards and can garble a name; keep the first
  // occurrence of each name and renumber, so ranks run 1..98 for the 98 distinct games returned.
  const fixName = (n) => ({ "\uFFFD\uFFFD凡先锋": "超凡先锋" }[n] ?? n);
  const seenNames = new Set();
  let wdjRank = 0;
  for (const row of wdj.items) {
    const name = fixName(row.name);
    if (seenNames.has(name)) continue;
    seenNames.add(name);
    wdjRank += 1;
    if (wdjRank > 100) break;
    const lines = row.lines ?? [];
    const desc = clean(lines[1] && lines[1] !== "查看" ? lines[1] : "", 120);
    const category = lines[2] ?? "";
    add({ id: `wdj-${row.href.split("/").pop()}`, name, description: desc, tags: category ? [category] : [], lists: { wdj: wdjRank }, url: row.href });
  }
  let html;
  const xmPath = join(RAW, "xiaomi-top15.html");
  if (!refresh && existsSync(xmPath)) html = readFileSync(xmPath, "utf8");
  else {
    html = await get("https://app.mi.com/catTopList/15");
    writeFileSync(xmPath, html);
  }
  const xm = parseXiaomi(html);
  for (const row of xm) {
    add({ id: `xiaomi-${row.id}`, name: row.name, tags: row.category ? [row.category] : [], lists: { xiaomi: row.rank }, url: `https://app.mi.com/details?id=${encodeURIComponent(row.id)}` });
  }
  return {
    id: "android", name: "中国安卓应用商店", region: "中国",
    source: { name: "豌豆荚游戏排行 + 小米应用商店游戏分类排行", url: "https://www.wandoujia.com/top/game", note: "豌豆荚取前 100（列表在浏览器里展开），小米应用商店公开页面只列出前 10。", capturedAt: (wdj.capturedAt ?? "").slice(0, 10) },
    lists: [{ id: "wdj", label: "豌豆荚 · 游戏排行", url: "https://www.wandoujia.com/top/game" }, { id: "xiaomi", label: "小米应用商店 · 游戏分类排行", url: "https://app.mi.com/catTopList/15" }],
    items: [...items.values()]
  };
}

// ------------------------------------------------------------------ main
const platforms = [
  await appStore(),
  await googlePlay(),
  await miniGames("douyin", "douyin", [{ type: "bestselling", id: "bestselling", label: "畅销榜" }, { type: "popular", id: "popular", label: "热门榜" }]),
  await miniGames("wechat", "wechat", [{ type: "bestselling", id: "bestselling", label: "畅销榜" }, { type: "popular", id: "popular", label: "热门榜" }]),
  await androidStores()
];
const out = {
  note: "各平台榜单的一次快照。排名和名称来自各平台或注明的第三方，机制匹配在构建时按标签和简介推断（见 src/lib/attributions.mjs），没有逐款试玩确认，也没有经过人工评审。",
  generatedAt: new Date().toISOString(),
  platforms
};
writeFileSync(join(root, "data/charts-platforms.json"), JSON.stringify(out, null, 1));
for (const p of platforms) {
  console.log(`${p.name}（${p.region}）: ${p.items.length} 款 | 列表 ${p.lists.map((l) => l.id).join("/")} | 日期 ${p.source.capturedAt}`);
}
const withDesc = platforms.map((p) => `${p.id}:${p.items.filter((g) => g.description).length}/${p.items.length}`);
console.log("有简介的条目:", withDesc.join(" "));
