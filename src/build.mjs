// Builds the whole site in memory. build.mjs (CLI) and the test-suite both call buildAll().
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import { mechanics, layers, stats, rules, resources, byId, charts, platformCharts } from "./lib/data.mjs";
import { setBuildLabel } from "./lib/layout.mjs";
import { toMarkdown } from "./lib/markdown.mjs";
import { tokensCss } from "./lib/tokens.mjs";
import { homePage, lexiconPage, mechanicPage } from "./pages/core.mjs";
import { graphPage, timelinePage, reactorPage, labsPage, labUncertaintyPage, labTimingPage } from "./pages/tools.mjs";
import { resourcesPage, methodPage, apiPage, notFoundPage } from "./pages/info.mjs";
import { chartsPage, platformPage } from "./pages/charts.mjs";
import { chartGames, platforms, platformSorted } from "./lib/chartData.mjs";
const chartsPlatforms = platformCharts;

const lib = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(lib, "..");
/** Where the site is published. Used only for sitemap.xml and robots.txt. */
const SITE_ORIGIN = "https://wulinjun007.github.io/ludos";
const read = (rel) => readFileSync(join(ROOT, rel), "utf8");
/** Optional input file: missing means "nothing verified yet". */
const readOptional = (rel) => { try { return readFileSync(join(ROOT, rel), "utf8"); } catch { return ""; } };

/** Field-level verification status embedded in the API output. */
const fieldStatus = (m, kind, idx) => {
  const v = (m.__verification?.rows ?? {})[`${kind}:${m.id}:${idx}`];
  return v ? v.verdict : "pending";
};

export function buildAll() {
  const t0 = performance.now();
  setBuildLabel(new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(new Date()));
  const verification = JSON.parse(readOptional("data/verification.json").trim() || "{}");

  const pages = [];
  const add = (url, content) => pages.push({ url, html: content.s ?? String(content) });

  add("index.html", homePage());
  add("lexicon/index.html", lexiconPage());
  for (const m of mechanics) add(`lexicon/${m.id}/index.html`, mechanicPage(m));
  add("graph/index.html", graphPage());
  add("timeline/index.html", timelinePage());
  add("charts/index.html", chartsPage());
  for (const p of platforms) add(`charts/${p.id}/index.html`, platformPage(p));
  add("reactor/index.html", reactorPage());
  add("labs/index.html", labsPage());
  add("labs/uncertainty/index.html", labUncertaintyPage());
  add("labs/timing/index.html", labTimingPage());
  add("resources/index.html", resourcesPage());
  add("method/index.html", methodPage());
  add("api/index.html", apiPage());
  add("404.html", notFoundPage());

  // Sitemap and robots: only real pages, addressed the way a visitor reaches them.
  const toPath = (url) => url.replace(/index\.html$/, "");
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.filter((p) => p.url !== "404.html").map((p) => `  <url><loc>${SITE_ORIGIN}/${toPath(p.url)}</loc></url>`),
    "</urlset>",
    ""
  ].join("\n");

  const rows = verification.rows ?? {};
  const withStatus = (m) => ({ ...m, __verification: { rows } });
  const strip = ({ __verification, _n, codeStub, ...rest }) => rest;

  const list = mechanics.map((m) => ({
    id: m.id,
    name: m.name,
    enName: m.enName,
    layer: m.layer,
    layerName: layers.find((l) => l.id === m.layer)?.name ?? "",
    category: m.category,
    mda: m.mda ?? [],
    genreDNA: m.genreDNA ?? [],
    problemSolved: m.problemSolved,
    review: "ai-draft",
    url: `mechanics/${m.id}.json`
  }));

  const detail = (m) => {
    const v = withStatus(m);
    return {
      ...strip(m),
      review: "ai-draft",
      layerName: layers.find((l) => l.id === m.layer)?.name ?? "",
      parameters: (m.parameters ?? []).map((p, i) => ({
        key: p.key,
        label: p.label,
        range: { text: p.range, status: fieldStatus(v, "parameterRange", i) },
        reference: { text: p.reference, status: fieldStatus(v, "parameterReference", i), correction: rows[`parameterReference:${m.id}:${i}`]?.correction ?? "" }
      })),
      lineage: (m.lineage ?? []).map((l, i) => ({
        year: { value: l.year, status: fieldStatus(v, "lineage", i) },
        game: l.game,
        mutation: { text: l.mutation, status: fieldStatus(v, "lineageMutation", i) }
      })),
      sources: (m.primarySources ?? []).map((text, i) => ({
        text,
        status: fieldStatus(v, "primarySource", i),
        correction: rows[`primarySource:${m.id}:${i}`]?.correction ?? "",
        evidence: rows[`primarySource:${m.id}:${i}`]?.evidence ?? ""
      })),
      codeStub: m.codeStub,
      markdown: `mechanics/${m.id}.md`
    };
  };

  const files = [
    ...mechanics.map((m) => ({ url: `api/v1/mechanics/${m.id}.json`, content: JSON.stringify(detail(m), null, 1) })),
    ...mechanics.map((m) => ({ url: `api/v1/mechanics/${m.id}.md`, content: toMarkdown(m) })),
    { url: "api/v1/mechanics.json", content: JSON.stringify(list, null, 1) },
    {
      url: "api/v1/rules.json",
      content: JSON.stringify(
        {
          kind: "heuristic-rules",
          calibrated: false,
          note: `这 ${rules.length} 条规则是人工编写的启发式，没有用独立案例校准过。`,
          rules
        },
        null,
        1
      )
    },
    { url: "api/v1/resources.json", content: JSON.stringify(resources, null, 1) },
    { url: "api/v1/status.json", content: JSON.stringify({ generatedAt: new Date().toISOString(), ...stats }, null, 1) },
    { url: "api/v1/mechanic.schema.json", content: read("schema/mechanic.schema.json") },
    {
      url: "api/v1/charts.json",
      content: JSON.stringify(
        {
          kind: "inferred-mechanic-attributions",
          review: "ai-draft",
          source: charts.source,
          note: "每个游戏的机制是按 Steam 公开的类型标签和商店简介推断的，basis 字段写明依据；strength 取 sourced（按公开资料补充，带 source）/ strong / mid / weak。没有逐款试玩确认，也没有经过人工评审。",
          games: chartGames.map((g) => ({ appId: g.appId, name: g.name, nameZh: g.nameZh ?? "", type: g.type ?? "", url: `https://store.steampowered.com/app/${g.appId}/`, topSellers: g.topSellers ?? null, mostPlayed: g.mostPlayed ?? null, genres: g.genres ?? [], uses: g.uses.map((u) => ({ id: u.id, strength: u.strength, basis: u.basis, ...(u.source ? { source: u.source } : {}) })) }))
        },
        null,
        1
      )
    },
    {
      url: "api/v1/charts-platforms.json",
      content: JSON.stringify(
        {
          kind: "inferred-mechanic-attributions",
          review: "ai-draft",
          note: "App Store、Google Play、抖音小游戏、微信小游戏和中国安卓商店的榜单快照与机制推断。没有逐款试玩确认，也没有经过人工评审。",
          generatedAt: chartsPlatforms.generatedAt,
          platforms: platforms.map((p) => ({ id: p.id, name: p.name, region: p.region, source: p.source, lists: p.lists, games: platformSorted(p).map((g) => ({ id: g.id, name: g.name, developer: g.developer ?? "", url: g.url ?? "", tags: g.tags ?? [], lists: g.lists, uses: g.uses.map((u) => ({ id: u.id, strength: u.strength, basis: u.basis, ...(u.source ? { source: u.source } : {}) })) })) }))
        },
        null,
        1
      )
    },
    { url: "llms.txt", content: llmsTxt(list) },
    { url: ".nojekyll", content: "" },
    { url: "sitemap.xml", content: sitemap },
    { url: "robots.txt", content: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n` },
    { url: "assets/site.css", content: read("src/static/site.css").replace("/*TOKENS*/", tokensCss()) },
    { url: "assets/models.js", content: read("src/lib/models.mjs") },
    { url: "assets/rules.js", content: read("src/lib/rules.mjs") },
    { url: "assets/mark.svg", content: read("src/static/mark.svg") },
    ...["app.js", "reactor.js", "lab-uncertainty.js", "lab-timing.js", "charts.js"].map((f) => ({ url: `assets/${f}`, content: read(`src/static/${f}`) }))
  ];

  const bytes = (s) => Buffer.byteLength(s, "utf8");
  const sizes = [...pages.map((p) => ({ url: p.url, size: bytes(p.html) })), ...files.map((f) => ({ url: f.url, size: bytes(f.content) }))];
  const sorted = sizes.map((s) => s.size).sort((a, b) => a - b);
  return {
    pages,
    files,
    report: {
      pages: pages.length,
      files: files.length,
      totalBytes: sizes.reduce((s, x) => s + x.size, 0),
      htmlBytes: pages.reduce((s, p) => s + bytes(p.html), 0),
      medianHtmlBytes: sorted[Math.floor(sorted.length / 2)],
      largest: sizes.sort((a, b) => b.size - a.size).slice(0, 6),
      ms: Math.round(performance.now() - t0)
    }
  };
}

function llmsTxt(list) {
  const out = [
    "# LUDOS 游戏玩法知识库",
    "",
    "> 64 个核心玩法机制的结构化描述。全部内容为 AI 起草，未经人工评审；每条出处和数值都带核验状态。status 不是 confirmed 的内容不要当作事实。",
    "",
    "## 使用约定",
    "- 下面的路径都相对于本文件所在的目录。",
    "- 先读 api/v1/mechanics.json 拿到编号列表，再按编号取单个条目。",
    "- 单个条目的 JSON 里，每个字段带 status：confirmed / corrected / not-found / unverifiable / pending。",
    "- 引用时带上编号和状态，例如 parry-deflection（未核验）。",
    "",
    "## 可选页面",
    `- [词库](lexicon/)`,
    `- [组合反应堆](reactor/) 与 [规则 JSON](api/v1/rules.json)`,
    `- [不确定性实验室](labs/uncertainty/)、[时机沙盒](labs/timing/)`,
    `- [Steam 榜单与机制](charts/) 与 [榜单 JSON](api/v1/charts.json)（机制匹配是按标签和简介推断的，basis 字段写明依据）`,
    `- 其他平台：[App Store](charts/appstore/) · [Google Play](charts/googleplay/) · [抖音小游戏](charts/douyin/) · [微信小游戏](charts/wechat/) · [中国安卓商店](charts/android/)，合在一个 [JSON](api/v1/charts-platforms.json) 里`,
    `- [资料库](resources/)（链接均经访问确认）`,
    `- [方法与可信度](method/)`,
    `- [数据状态 JSON](api/v1/status.json)`,
    ""
  ];
  for (const l of list) out.push(`## ${l.id}`, `- [${l.name} ${l.enName}](api/v1/mechanics/${l.id}.md): ${l.layer} ${l.layerName}。${l.problemSolved}`);
  return out.join("\n") + "\n";
}
