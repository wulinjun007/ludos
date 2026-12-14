// Verifies "game X was released in year Y" rows by reading the English Wikipedia article.
// Deterministic, cached and resumable. Verdicts are appended to audit/verdicts.jsonl and
// merged into the site with scripts/merge-verification.mjs.
//
//   node scripts/verify-lineage.mjs           # verify rows that have no verdict yet
//   node scripts/verify-lineage.mjs --report  # print what is known so far, write nothing
//
// What counts as confirmed here: the article's infobox release field (or failing that its lead
// sentence) lists the stated year. Wikipedia is editable and secondary; the note says so.
import { readFileSync, writeFileSync, existsSync, appendFileSync } from "node:fs";
import { mechanics } from "../src/lib/data.mjs";

const UA = "LUDOS-verification/1.0 (personal static site; one-shot verification script)";
const API = "https://en.wikipedia.org/w/api.php";
const CACHE = "audit/wiki-cache.json";
const OUT = "audit/verdicts.jsonl";
const TODAY = new Date().toISOString().slice(0, 10);
const STOP = new Set(["the", "of", "a", "an", "and", "in", "on", "for", "vs", "video", "game"]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const saveCache = () => writeFileSync(CACHE, JSON.stringify(cache, null, 1));

async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: "json", formatversion: "2", ...params })}`;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA }, signal: AbortSignal.timeout(20000) });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (attempt >= 5) throw e;
      await sleep(Math.min(60000, 8000 * (attempt + 1)));
    }
  }
}

/** Lead section as rendered HTML (infobox included); throws for a missing page. */
async function render(title) {
  const j = await api({ action: "parse", page: title, prop: "text", section: "0", redirects: "1", disableeditsection: "1", disabletoc: "1" });
  if (!j.parse) throw new Error("missing");
  return { title: j.parse.title, html: j.parse.text };
}

const strip = (s) => s.replace(/<sup[^>]*>.*?<\/sup>/gs, "").replace(/<[^>]+>/g, " ").replace(/&#\d+;/g, " ").replace(/\s+/g, " ").trim();

/** Years in the infobox row(s) whose label asks for the release date. */
function releaseRowYears(html) {
  const out = { release: [], first: [], latest: [] };
  const re = /<th([^>]*)>(.*?)<\/th>\s*<td([^>]*)>(.*?)<\/td>/gs;
  let m;
  while ((m = re.exec(html))) {
    if (!/infobox-label/.test(m[1])) continue;
    const label = strip(m[2]).toLowerCase().replace(/:$/, "");
    if (label === "release" || label === "released" || label === "release date" || label === "original release") out.release.push(...yearsIn(strip(m[4])));
    else if (label.startsWith("first release")) out.first.push(...yearsIn(strip(m[4])));
    else if (label.startsWith("latest release")) out.latest.push(...yearsIn(strip(m[4])));
  }
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])].sort();
  return out;
}

const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter((w) => w && !STOP.has(w));

/** Splits a raw game string into the title, an optional qualifier, and slash-separated siblings. */
export function normalise(raw) {
  let s = raw.replace(/[’‘]/g, "'").replace(/[\u3000-\u9fff\uff00-\uffef].*$/, "").replace(/[(\s]+$/, "").trim();
  let qualifier = "";
  const paren = s.match(/^(.*?)\s*[(]([^)]*)[)]\s*(.*)$/);
  if (paren && !/^\d{4}$/.test(paren[2].trim())) {
    qualifier = paren[2].trim();
    s = `${paren[1]} ${paren[3]}`.trim();
  }
  const parts = s.split(/\s+\/\s+/).map((p) => p.replace(/\s+/g, " ").replace(/[.!:]+$/, "").trim()).filter(Boolean);
  return { title: parts.join(" / "), parts, qualifier };
}

function pick(input, results) {
  const want = tokens(input);
  if (!want.length) return null;
  const overlap = (title) => {
    const have = new Set(tokens(title));
    return want.filter((w) => have.has(w)).length / want.length;
  };
  const scored = results.map((r) => ({ title: r.title, score: overlap(r.title), disambig: /disambiguation/i.test(r.title + (r.snippet ?? "")) })).filter((r) => !r.disambig);
  const full = scored.filter((r) => r.score === 1).sort((a, b) => /\(video game\)$/.test(b.title) - /\(video game\)$/.test(a.title));
  if (full.length) return { title: full[0].title, confidence: "high", via: "search" };
  const best = scored[0];
  return best && best.score >= 0.5 ? { title: best.title, confidence: "low", via: "search" } : null;
}

async function locate(part) {
  try {
    const r = await render(part);
    return { title: r.title, html: r.html, confidence: "high", via: "direct" };
  } catch {
    await sleep(1500);
    const search = await api({ action: "query", list: "search", srsearch: part, srlimit: "8" });
    const found = pick(part, search.query.search);
    if (!found) return null;
    const r = await render(found.title);
    return { title: r.title, html: r.html, confidence: found.confidence, via: "search" };
  }
}

const YEAR = /(?<![\d])(19\d{2}|20\d{2})(?![\d])/g;
const yearsIn = (s) => [...new Set([...s.matchAll(YEAR)].map((m) => +m[1]))].sort();

async function examine(part) {
  if (cache[part]?._v === 2) return cache[part];
  const found = await locate(part);
  const out = { _v: 2, part, resolved: null, url: "", infoboxYears: [], leadYears: [], method: "", confidence: "", via: "", disambiguation: false };
  if (found) {
    const rows = releaseRowYears(found.html);
    const firstPara = (found.html.match(/<p[^>]*>(.*?)<\/p>/s) ?? [])[1] ?? "";
    out.resolved = found.title;
    out.url = `https://en.wikipedia.org/wiki/${encodeURIComponent(found.title.replace(/ /g, "_"))}`;
    out.confidence = found.confidence;
    out.via = found.via;
    out.disambiguation = /may refer to:/i.test(strip(firstPara));
    out.infoboxYears = rows.release.length ? rows.release : rows.first;
    out.first = rows.first;
    out.leadYears = yearsIn((strip(firstPara).match(/(?:released?|debuted?)[^.]{0,90}/gi) ?? []).join(" | "));
    out.method = rows.release.length ? "infobox" : rows.first.length ? "series-infobox" : out.leadYears.length ? "lead" : "";
  }
  cache[part] = out;
  saveCache();
  return out;
}

const joinYears = (ys) => (ys.length > 1 ? `${ys[0]}–${ys[ys.length - 1]}（共 ${ys.length} 个年份）` : `${ys[0]}`);

/** One part against one stated year. */
function judge(info, year) {
  if (!info.resolved) return { verdict: "unverifiable", why: "没找到对应条目" };
  if (info.disambiguation) return { verdict: "unverifiable", why: "条目是消歧义页" };
  if (info.confidence !== "high") return { verdict: "unverifiable", why: `搜到「${info.resolved}」，名称对得不完整` };
  const years = info.infoboxYears.length ? info.infoboxYears : info.leadYears;
  if (!years.length) return { verdict: "unverifiable", why: `「${info.resolved}」里没读到发行年份` };
  if (years.includes(year)) return { verdict: "confirmed", why: `${info.method === "infobox" ? "信息框" : "导言"}的发行年份包含 ${year}` };
  return { verdict: "corrected", why: `条目写的发行年份是 ${joinYears(years)}`, correction: `${years[0]}` };
}

/** The script's own verdict for one row, from cache or the live API. */
async function judgeRow(row) {
  const n = normalise(row.game);
  const infos = [];
  for (const part of n.parts) {
    infos.push(await examine(part));
    await sleep(400);
  }
  const evidence = infos.map((i) => i.url).filter(Boolean);
  if (n.qualifier) return { verdict: "unverifiable", correction: "", note: `带限定语「${n.qualifier}」`, evidence };
  if (n.parts.length > 1) {
    const results = infos.map((info) => judge(info, row.year));
    const bad = results.filter((r) => r.verdict !== "confirmed");
    const verdict = bad.length === 0 ? "confirmed" : bad.some((r) => r.verdict === "corrected") ? "corrected" : "unverifiable";
    return { verdict, correction: results.map((r, i) => (r.correction ? `${n.parts[i]} ${r.correction}` : "")).filter(Boolean).join("；"), note: infos.map((info, i) => `${n.parts[i]}：${results[i].why}`).join("；"), evidence };
  }
  const r = judge(infos[0], row.year);
  return { verdict: r.verdict, correction: r.correction ?? "", note: `${infos[0].resolved ? `「${infos[0].resolved}」` : ""}${r.why}`, evidence };
}

// Wikipedia asks for a low request rate; one call every 1.5 s keeps the cross-check polite.
const sleepInCompare = () => sleep(1500);

const done = new Map();
if (existsSync(OUT)) for (const line of readFileSync(OUT, "utf8").split("\n")) if (line.trim()) done.set(JSON.parse(line).key, JSON.parse(line));

const rows = [];
for (const m of mechanics) (m.lineage ?? []).forEach((l, i) => rows.push({ key: `lineage:${m.id}:${i}`, year: l.year, game: l.game }));

// --compare: re-judge lineage rows here and report agreement with the verdicts on file.
//   --compare            all rows
//   --compare --sample N a fixed random sample of N rows (cheap accuracy estimate)
if (process.argv.includes("--compare")) {
  const at = process.argv.indexOf("--sample");
  const sample = at > 0 ? +process.argv[at + 1] : 0;
  let pool = rows;
  if (sample) {
    let seed = 20261215;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    pool = [...rows].sort(() => rand() - 0.5).slice(0, sample);
  }
  const tally = { agree: 0, abstain: 0, disagree: 0, of: pool.length };
  for (const row of pool) {
    await sleepInCompare();
    const mine = await judgeRow(row);
    const theirs = done.get(row.key)?.verdict ?? "none";
    if (mine.verdict === "unverifiable") tally.abstain += 1;
    else if (mine.verdict === theirs) tally.agree += 1;
    else {
      tally.disagree += 1;
      console.log(`DISAGREE ${row.key}  "${row.game}" ${row.year}  file=${theirs}  script=${mine.verdict}  ${mine.note}`);
    }
  }
  console.log(JSON.stringify(tally));
  process.exit(0);
}

const report = process.argv.includes("--report");
let wrote = 0;
for (const row of rows) {
  if (report || done.has(row.key)) continue;
  const n = normalise(row.game);
  const mine = await judgeRow(row);
  const verdict = mine.verdict;
  let note = mine.note;
  if (n.qualifier) note = `带限定语「${n.qualifier}」：年份指的可能是某个版本或更新，不是游戏发售，需要查更新说明。`;
  if (verdict === "confirmed" || verdict === "corrected") note += "。来源是可编辑的维基百科条目，属于二手来源。";
  appendFileSync(OUT, `${JSON.stringify({ key: row.key, verdict, evidence: mine.evidence.join(" "), correction: mine.correction, note, method: "wikipedia", checkedAt: TODAY })}\n`);
  wrote += 1;
}
console.log(`${report ? "report" : "verified"}: ${rows.length} rows, ${done.size} already had verdicts, ${wrote} written now`);
