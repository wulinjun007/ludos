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
    "labs/uncertainty/index.html", "labs/timing/index.html", "resources/index.html", "method/index.html", "api/index.html", "404.html", "llms.txt", ".nojekyll"]) {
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
  const banned = ["赋能", "无缝", "旨在", "致力于", "值得注意的是", "总而言之", "综上所述", "深入探讨", "爽感", "多巴胺", "封神", "神作", "圣经", "教科书级", "拉满", "肾上腺素", "永动机", "破表", "降维", "✨", "🚀", "🎉", "✅", "🔥", "💡", "🎮", "⚔️", "🛡️", "☠️", "unleash", "unlock the power"];
  const hits = [];
  for (const p of built.pages) {
    const text = p.html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    for (const b of banned) if (text.includes(b)) hits.push(`${p.url}: ${b}`);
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
