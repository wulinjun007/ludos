import test from "node:test";
import assert from "node:assert/strict";
import { posix } from "node:path";
import { buildAll } from "../src/build.mjs";
import { mechanics, verification } from "../src/lib/data.mjs";

const built = buildAll();
const pageUrls = new Set(built.pages.map((p) => p.url));
const fileUrls = new Set(built.files.map((f) => f.url));
const allUrls = new Set([...pageUrls, ...fileUrls]);
const STATUS = new Set(["confirmed", "corrected", "partial", "wrong", "not-found", "unverifiable", "pending"]);

test("build produces every route", () => {
  for (const must of ["index.html", "lexicon/index.html", "graph/index.html", "timeline/index.html", "reactor/index.html", "labs/index.html",
    "labs/uncertainty/index.html", "labs/timing/index.html", "resources/index.html", "method/index.html", "charts/index.html", "charts/appstore/index.html", "charts/googleplay/index.html", "charts/douyin/index.html", "charts/wechat/index.html", "charts/android/index.html", "api/index.html", "404.html", "llms.txt", ".nojekyll", "assets/charts.js", "api/v1/charts.json", "api/v1/charts-platforms.json"]) {
    assert.ok(allUrls.has(must), must);
  }
  for (const m of mechanics) {
    assert.ok(pageUrls.has(`lexicon/${m.id}/index.html`), m.id);
    assert.ok(fileUrls.has(`api/v1/mechanics/${m.id}.json`), m.id);
    assert.ok(fileUrls.has(`api/v1/mechanics/${m.id}.md`), m.id);
  }
});

test("no page contains stringification artefacts", () => {
  for (const p of built.pages) {
    assert.ok(!p.html.includes("[object Object]"), p.url);
    assert.ok(!/undefined/.test(p.html.replace(/<script[\s\S]*?<\/script>/g, "")), `${p.url} contains "undefined"`);
  }
});

test("every internal link and asset reference resolves to a built file", () => {
  const broken = [];
  for (const p of built.pages) {
    const base = posix.dirname(p.url);
    for (const m of p.html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const ref = m[1];
      if (/^(https?:|mailto:|#|data:)/.test(ref)) continue;
      const clean = decodeURIComponent(ref.split("#")[0].split("?")[0]);
      if (!clean) continue;
      const segs = [];
      for (const seg of `${base}/${clean}`.split("/")) {
        if (!seg || seg === ".") continue;
        if (seg === "..") segs.pop();
        else segs.push(seg);
      }
      const target = clean.endsWith("/") || !posix.extname(clean) ? [...segs, "index.html"].join("/") : segs.join("/");
      if (!allUrls.has(target)) broken.push(`${p.url} -> ${ref} (as ${target})`);
    }
  }
  assert.deepEqual(broken, []);
});

test("page copy avoids stock filler phrases and emoji-as-icons", () => {
  const phrases = ["赋能", "无缝", "旨在", "致力于", "值得注意的是", "总而言之", "综上所述", "深入探讨", "爽感", "多巴胺", "封神", "神作", "圣经", "教科书级", "拉满", "肾上腺素", "永动机", "破表", "降维", "unleash", "unlock the power"];
  const emoji = ["✨", "🚀", "🎉", "✅", "🔥", "💡", "🎮", "⚔️", "🛡️", "☠️"];
  const hits = [];
  for (const p of built.pages) {
    // Charts pages quote store descriptions, tags and attribution contexts verbatim (and repeat
    // them in data-search), so filler phrases there are data rather than copy written for the site.
    // Emoji are stripped from store copy at fetch time and are checked everywhere.
    const text = p.html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/\sdata-search="[^"]*"/g, "").replace(/<[^>]+>/g, " ");
    for (const b of emoji) if (text.includes(b)) hits.push(`${p.url}: ${b}`);
    if (!p.url.startsWith("charts/")) for (const b of phrases) if (text.includes(b)) hits.push(`${p.url}: ${b}`);
  }
  assert.deepEqual([...new Set(hits)], []);
});

test("each mechanic page states its review status and labels unverified sources", () => {
  for (const m of mechanics) {
    const html = built.pages.find((p) => p.url === `lexicon/${m.id}/index.html`).html;
    assert.ok(html.includes("AI 起草 · 未评审"), m.id);
    // The unverified-leads block appears exactly when at least one source has no verdict yet.
    const pendingSources = (m.primarySources ?? []).filter((_, i) => !verification.rows[`primarySource:${m.id}:${i}`]);
    assert.equal(html.includes("还没有核验记录的线索"), pendingSources.length > 0, `${m.id}: pending-sources block iff a source has no verdict`);
    // A corrected year is shown struck through next to its replacement, never silently replaced.
    (m.lineage ?? []).forEach((_, i) => {
      const v = verification.rows[`lineage:${m.id}:${i}`];
      if (v?.verdict === "corrected") assert.ok(html.includes("yr--off") && html.includes("应为"), `${m.id}: correction visible`);
    });
    assert.ok(html.includes("阈值") && html.includes("没有实测依据"), `${m.id}: thresholds labelled as hypotheses`);
  }
});

test("the API says ai-draft everywhere and uses only known status values", () => {
  const list = JSON.parse(built.files.find((f) => f.url === "api/v1/mechanics.json").content);
  assert.equal(list.length, mechanics.length);
  assert.ok(list.every((m) => m.review === "ai-draft"));
  for (const m of mechanics) {
    const d = JSON.parse(built.files.find((f) => f.url === `api/v1/mechanics/${m.id}.json`).content);
    assert.equal(d.review, "ai-draft");
    for (const s of d.sources) assert.ok(STATUS.has(s.status), `${m.id}: ${s.status}`);
    for (const p of d.parameters) assert.ok(STATUS.has(p.range.status) && STATUS.has(p.reference.status));
    assert.ok(!("metrics" in d), `${m.id}: no invented scores in the API`);
  }
});

test("chart attributions name known mechanics, each with a stated basis, and are reachable from every mechanic page", () => {
  const api = JSON.parse(built.files.find((f) => f.url === "api/v1/charts.json").content);
  assert.equal(api.review, "ai-draft");
  assert.ok(api.games.length >= 150, `${api.games.length} chart entries`);
  const ids = new Set(mechanics.map((m) => m.id));
  const chartsPage = built.pages.find((p) => p.url === "charts/index.html").html;
  const withMechanics = new Set();
  for (const g of api.games) {
    assert.ok(chartsPage.includes(`id="app-${g.appId}"`), g.name);
    for (const u of g.uses) {
      assert.ok(ids.has(u.id), `${g.name}: ${u.id}`);
      assert.ok(["sourced", "strong", "mid", "weak"].includes(u.strength), `${g.name}: ${u.strength}`);
      assert.ok(u.basis.length >= 1 && u.basis.every((b) => /^(标签「.+」|简介或类型里的“.+”|资料补充：.+)/.test(b)), `${g.name}: ${u.id} has no stated basis`);
      // A sourced addition is the one kind that outranks the tags, so it must carry its source.
      assert.equal(u.strength === "sourced", /^https:\/\//.test(u.source?.url ?? ""), `${g.name}: ${u.id} sourced additions need a source URL`);
      if (u.source) assert.ok(u.source.quote && u.source.label, `${g.name}: ${u.id} source needs a label and a quote`);
      withMechanics.add(u.id);
    }
  }
  // data/chart-overrides.json falls back to empty when it does not parse; catch that here.
  assert.ok(api.games.some((g) => g.uses.some((u) => u.strength === "sourced")), "no sourced additions: is data/chart-overrides.json valid JSON?");
  assert.ok(withMechanics.size >= 40, `only ${withMechanics.size} mechanics appear on the charts`);
  for (const m of mechanics) {
    const p = built.pages.find((x) => x.url === `lexicon/${m.id}/index.html`).html;
    assert.ok(p.includes("<section id=\"charts\" class=\"doc-sec\">"), m.id);
    assert.ok(p.includes("../../charts/"), `${m.id} links to the charts page`);
  }
});

test("platform chart pages name known mechanics, each with a stated basis, and state their source", () => {
  const api = JSON.parse(built.files.find((f) => f.url === "api/v1/charts-platforms.json").content);
  assert.equal(api.platforms.length, 5);
  const ids = new Set(mechanics.map((m) => m.id));
  for (const p of api.platforms) {
    const html = built.pages.find((x) => x.url === `charts/${p.id}/index.html`)?.html ?? "";
    assert.ok(html.includes("class=\"chart-tabs\""), p.id);
    assert.ok(html.includes("AI 起草"), p.id);
    assert.ok(html.includes("id=\"glist\""), p.id);
    assert.ok(p.games.length >= 40, `${p.id}: only ${p.games.length} games`);
    assert.ok(p.source?.url && p.source?.note && p.source?.capturedAt, `${p.id}: source missing`);
    for (const g of p.games) {
      assert.ok(html.includes(`id="app-${g.id}"`), `${p.id}: ${g.name} not in the page`);
      for (const u of g.uses) {
        assert.ok(ids.has(u.id), `${p.id}/${g.name}: ${u.id}`);
        assert.ok(["sourced", "strong", "mid", "weak"].includes(u.strength), `${p.id}/${g.name}: ${u.strength}`);
        assert.ok(u.basis.length >= 1, `${p.id}/${g.name}: ${u.id} has no stated basis`);
      }
    }
  }
});

test("llms.txt lists all 64 mechanics and opens with the caveat", () => {
  const llms = built.files.find((f) => f.url === "llms.txt").content;
  assert.ok(llms.startsWith("# LUDOS"));
  assert.ok(llms.includes("未经人工评审"));
  for (const m of mechanics) assert.ok(llms.includes(`(${m.id})` ) || llms.includes(`${m.id}.md`), m.id);
});

test("the build report is internally consistent", () => {
  assert.equal(built.report.pages, built.pages.length);
  assert.ok(built.report.totalBytes > 0);
  assert.ok(built.report.ms >= 0);
});
