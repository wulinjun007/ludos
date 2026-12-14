// Graph, timeline, reactor and lab pages.
import { html, raw, jsonForScript } from "../lib/html.mjs";
import { mechanics, layers, byId, stats, lineage, rules, uncoveredByRules } from "../lib/data.mjs";
import { starMap, timeline } from "../lib/viz.mjs";
import { draftTag, draftNote, sectionHead, vtag } from "../lib/ui.mjs";
import { page, icon } from "../lib/layout.mjs";
import { mulberry32, runIndependent, runTwoRoll, runPrd, runSoftPity, prdConstant, summarize, hitProbability } from "../lib/models.mjs";

// ---------------------------------------------------------------- graph
export function graphPage() {
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">星图</p>
    <h1 class="display2">机制之间怎么连</h1>
    <p class="lead">实线是协同，虚线是冲突或张力。把指针放到一个点上，只留下和它有关的连线。</p>
  </div></section>
  <div class="wrap">
    <div class="panel panel--flush">${starMap({ href: (id) => `../lexicon/${id}/`, variant: "page" })}</div>
    <div class="graph-legend">
      ${layers.map((L) => html`<a class="legend-item ln-${L.id}" href="../lexicon/#${L.id}"><span class="layer-badge ln-${L.id}">${L.id}</span>${L.name}<span class="legend-n">${L.mechanics.length}</span></a>`)}
    </div>
    <div class="graph-read">
      <div><h2 class="title2">${stats.synergyPairs} 对协同</h2><p>两个机制被标注为经常一起出现，或者一个依赖另一个。</p></div>
      <div><h2 class="title2">${stats.conflictPairs} 对张力</h2><p>放在一起会互相拉扯的组合。反应堆的规则就是从这些张力里归纳出来的。</p></div>
      <div><h2 class="title2">${draftTag()}</h2><p>连线是 AI 起草的标注，没有经过评审。这张图适合用来发现“原来这两个有关”，不适合用来证明什么。</p></div>
    </div>
  </div>`;
  return page({ depth: 1, title: "星图", description: `${stats.mechanics} 个玩法机制的协同与冲突关系图。`, active: "graph", body });
}

// ---------------------------------------------------------------- timeline
export function timelinePage() {
  const lv = stats.verification.lineage ?? {};
  const lineageChecked = (lv.confirmed ?? 0) + (lv.corrected ?? 0);
  const decades = new Map();
  for (const e of lineage) {
    const d = Math.floor(e.year / 10) * 10;
    decades.set(d, [...(decades.get(d) ?? []), e]);
  }
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">时间线</p>
    <h1 class="display2">这些机制是什么时候出现的</h1>
    <p class="lead">每个点是一条记录：某一年，某款游戏，对某个机制做了什么。把指针放上去看是哪一条。</p>
  </div></section>
  <div class="wrap">
    <div class="panel">${timeline({ href: (id) => `../lexicon/${id}/` })}</div>
    <p class="notice">${draftTag()} ${lineage.length} 条年份记录里，${lineageChecked} 条已对照公开来源核验（状态见各词条）；演变说明仍是 AI 起草，没有经过评审。</p>
    <div class="decades">
      ${[...decades.entries()].sort((a, b) => a[0] - b[0]).map(([d, list]) => html`<section class="decade"><h2 class="title2">${d} 年代</h2><ul class="tl-list">${list
        .slice()
        .sort((a, b) => a.year - b.year || a.game.localeCompare(b.game))
        .map((e) => {
          const m = byId.get(e.mechanicId);
          return html`<li class="ln-${m.layer}"><a class="tl-item" href="../lexicon/${m.id}/"><span class="yr">${e.year}</span><span class="game">${e.game}</span>${e.status === "confirmed" ? "" : vtag("lineage", e.mechanicId, e.idx)}<span class="tl-m">${m.name}</span></a></li>`;
        })}</ul></section>`)}
    </div>
  </div>`;
  return page({ depth: 1, title: "时间线", description: "游戏机制的出现与演变，按年份排列。", active: "timeline", body });
}

// ---------------------------------------------------------------- reactor
export function reactorPage() {
  const uncovered = uncoveredByRules();
  const payload = {
    rules,
    presets: rules.map((r) => ({ id: r.id, name: r.name, ids: r.all.map((g) => g.any[0]) })),
    mechanics: mechanics.map((m) => ({ id: m.id, name: m.name, en: m.enName, layer: m.layer, category: m.category })),
    links: Object.fromEntries(mechanics.map((m) => [m.id, m.synergies ?? []]))
  };
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">反应堆</p>
    <h1 class="display2">这个组合会踩哪些坑</h1>
    <p class="lead">从左边选出你打算用的机制。右边按 ${rules.length} 条规则列出风险，以及能解除风险的机制。也可以直接载入一个示例。</p>
  </div></section>
  <div class="wrap reactor">
    <div class="reactor-pick">
      <label class="search">${icon("search")}<input id="rx-q" type="search" placeholder="找机制" autocomplete="off" aria-label="查找机制"></label>
      <p class="rx-h">示例</p>
      <div class="chiprow" id="rx-presets">${payload.presets.map((p) => html`<button class="pick pick--preset" type="button" data-preset="${p.id}">${p.name}</button>`)}</div>
      ${layers.map((L) => html`<div class="rx-group ln-${L.id}" data-group="${L.id}">
        <p class="rx-h"><span class="layer-badge ln-${L.id}">${L.id}</span>${L.name}</p>
        <div class="chiprow" role="group" aria-label="${L.id} ${L.name}">${L.mechanics.map((m) => html`<button class="pick ln-${m.layer}" type="button" data-pick="${m.id}" aria-pressed="false" data-search="${[m.name, m.enName, m.category].join(" ").toLowerCase()}">${m.name}</button>`)}</div>
      </div>`)}
      <p class="footnote">找不到想要的机制？${draftTag()} 这里只有 ${mechanics.length} 个，覆盖面很有限。</p>
    </div>
    <div class="reactor-out" id="rx-out" aria-live="polite"></div>
  </div>
  <div class="wrap" style="padding-bottom:64px">
    <p class="footnote">这 ${rules.length} 条规则一共只涉及 ${mechanics.length - uncovered.length} 个机制。下面 ${uncovered.length} 个，目前没有任何一条规则看得见它们：</p>
    <div class="chiprow" style="margin-top:10px">${uncovered.map((m) => html`<a class="chip ln-${m.layer}" href="../lexicon/${m.id}/"><i class="dot"></i>${m.name}</a>`)}</div>
  </div>
  ${raw(`<script type="application/json" id="rx-data">${jsonForScript(payload)}</script>`)}`;
  return page({
    depth: 1,
    title: "组合反应堆",
    description: "选出玩法机制的组合，按启发式规则查看可能的风险与解除方式。",
    active: "reactor",
    body,
    scripts: ["reactor.js"]
  });
}

// ---------------------------------------------------------------- labs
// Preview numbers are simulated at build time with the same code the browser uses.
function uncertaintyPreview() {
  const rng = mulberry32(20261214);
  const p = 0.25;
  const n = 100000;
  const rows = [
    ["独立随机", summarize(runIndependent(p, n, rng))],
    ["双骰取平均", summarize(runTwoRoll(p, n, rng))],
    ["伪随机分布", summarize(runPrd(prdConstant(p), n, rng))],
    ["软保底", summarize(runSoftPity(undefined, n, rng))]
  ];
  const max = Math.max(...rows.map((r) => r[1].longestDry));
  return html`<figure class="lab-fig"><figcaption>标称 25%，各跑 10 万次，最长的一次连续没触发：</figcaption>${rows.map(([label, s]) => html`<div class="bar-row"><span class="bar-l">${label}</span><span class="bar-track"><span class="bar-fill" style="width:${(s.longestDry / max) * 100}%"></span></span><span class="bar-v">${s.longestDry} 次</span></div>`)}</figure>`;
}

// Timing model: the player aims at the moment the windup ends; their press lands at
// windowStart + error, with error ~ N(bias, sd). Bias is negative for "presses early".
const TIMING = { bias: -30, sd: 50, buffer: 100 };
const hitAt = (windowFrames, withBuffer) => {
  const start = 400;
  return hitProbability(start + TIMING.bias, TIMING.sd, start, start + (windowFrames / 60) * 1000, withBuffer ? TIMING.buffer : 0);
};

function timingPreview() {
  const rows = [];
  for (let w = 2; w <= 14; w += 3) rows.push([w, hitAt(w, false), hitAt(w, true)]);
  return html`<figure class="lab-fig"><figcaption>平均偏早 30 毫秒、标准差 50 毫秒的玩家，不同判定窗的命中率：</figcaption>${rows.map(([w, a, b]) => html`<div class="bar-row"><span class="bar-l">${w} 帧</span><span class="bar-track"><span class="bar-fill" style="width:${a * 100}%"></span><span class="bar-marker" style="left:${b * 100}%" title="加 100 毫秒输入缓冲后"></span></span><span class="bar-v">${(a * 100).toFixed(0)}% → ${(b * 100).toFixed(0)}%</span></div>`)}<p class="fig-note">竖线是加上 100 毫秒输入缓冲之后。</p></figure>`;
}

export function labsPage() {
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">实验室</p>
    <h1 class="display2">数字当场算给你看</h1>
    <p class="lead">词库里的数值大多还没核验。这里不一样：每个数字都是你的浏览器当场算出来的，参数随你改。</p>
  </div></section>
  <div class="wrap lab-grid">
    <a class="lab-card" href="uncertainty/">
      <p class="eyebrow">实验室 01</p>
      <h2 class="title1">不确定性实验室</h2>
      <p>同样标称 25% 的触发率，用四种随机模型各跑十万次，看看“连续不出”到底差多少。</p>
      ${uncertaintyPreview()}
      <span class="link-arrow">进入 ${icon("arrow")}</span>
    </a>
    <a class="lab-card" href="timing/">
      <p class="eyebrow">实验室 02</p>
      <h2 class="title1">时机沙盒</h2>
      <p>亲手弹一次，再让模型算：判定窗开到几帧，普通人才能稳定接住；输入缓冲又值多少。</p>
      ${timingPreview()}
      <span class="link-arrow">进入 ${icon("arrow")}</span>
    </a>
  </div>
  <div class="wrap narrow"><p class="footnote">模型是简化的。它们说明的是“这类规则在统计上意味着什么”，不代表任何一款游戏的真实数值。</p></div>`;
  return page({ depth: 1, title: "实验室", description: "两个可以调参数的在线实验室：随机模型的长尾，以及判定窗口与反应时间。", active: "labs", body });
}

export function labUncertaintyPage() {
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="crumbs"><a href="../">实验室</a><span aria-hidden="true">/</span>01</p>
    <h1 class="display2">不确定性实验室</h1>
    <p class="lead">同样的标称概率，换一种掷骰子的方式，玩家的体感会差很多。改左边的参数，右边会重新跑一遍。</p>
  </div></section>
  <div class="wrap lab">
    <div class="panel lab-controls">
      <div class="ctl"><label for="u-p">标称触发率<output id="u-p-out" for="u-p">25%</output></label><input id="u-p" type="range" min="5" max="95" step="1" value="25"></div>
      <div class="ctl"><label for="u-n">模拟次数</label><select id="u-n"><option value="10000">1 万次</option><option value="100000" selected>10 万次</option></select></div>
      <fieldset class="ctl-set"><legend>软保底的参数</legend>
        <div class="ctl ctl--sm"><label for="u-base">基础概率 %</label><input id="u-base" type="number" min="0.1" max="20" step="0.1" value="0.6"></div>
        <div class="ctl ctl--sm"><label for="u-start">第几抽开始递增</label><input id="u-start" type="number" min="2" max="120" step="1" value="74"></div>
        <div class="ctl ctl--sm"><label for="u-step">每抽递增 %</label><input id="u-step" type="number" min="0.5" max="30" step="0.5" value="6"></div>
        <div class="ctl ctl--sm"><label for="u-hard">第几抽必出</label><input id="u-hard" type="number" min="3" max="200" step="1" value="90"></div>
      </fieldset>
    </div>
    <div class="lab-grid2">
      <section class="panel lab-out"><h2 class="title2">四种模型，各跑一遍</h2><p class="section-note">“最长连续没触发”是这一次模拟里最倒霉的那个人。</p><div id="u-table" class="data-table"></div></section>
      <section class="panel lab-out"><h2 class="title2">连续多少次不出</h2><p class="section-note">纵轴是“倒霉到这个程度的人占多少”。线降得越慢，长尾越长。</p><div id="u-surv" class="chart"></div></section>
      <section class="panel lab-out"><h2 class="title2">双骰取平均：显示的和实际的</h2><p class="section-note">界面显示 80% 的时候，这个模型里实际的命中率是多少。</p><div id="u-2rn" class="chart"></div><div id="u-2rn-table" class="data-table"></div></section>
      <section class="panel lab-out"><h2 class="title2">软保底：第几抽能出</h2><p class="section-note">每一抽单独触发的概率。斜坡越陡，“保底感”越明显。</p><div id="u-pity" class="chart"></div><div id="u-pity-stats" class="stat-inline"></div></section>
    </div>
    <noscript><p class="notice">这个实验室需要启用 JavaScript 才能计算。</p></noscript>
  </div>
  <div class="wrap narrow"><p class="footnote">这里没有引用任何一款游戏的真实数值。参数只是模型的输入。伪随机分布的常数是用二分法解出来的，让长期平均值恰好等于标称值。</p></div>`;
  return page({
    depth: 2,
    title: "不确定性实验室",
    description: "比较独立随机、双骰取平均、伪随机分布和软保底四种模型的长尾。",
    active: "labs",
    body,
    scripts: ["lab-uncertainty.js"]
  });
}

export function labTimingPage() {
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="crumbs"><a href="../">实验室</a><span aria-hidden="true">/</span>02</p>
    <h1 class="display2">时机沙盒</h1>
    <p class="lead">上面是给你亲手试的，下面是模型算的。把两边对着看，就知道判定窗口和输入缓冲各自在解决什么问题。</p>
  </div></section>
  <div class="wrap lab">
    <section class="panel arena" id="t-arena">
      <div class="arena-stage" id="t-stage">
        <div class="enemy" aria-hidden="true"><div class="tell"><span class="tell-fill" id="t-fill"></span></div></div>
        <p class="verdict" id="t-verdict">按空格键，或者点这个方块，开始第一下。</p>
      </div>
      <div class="arena-bar">
        <button class="btn" type="button" id="t-go">开始</button>
        <p class="arena-stats" id="t-stats">还没有尝试。</p>
      </div>
      <div class="hist" id="t-hist" aria-label="每次反应的误差分布"></div>
    </section>
    <div class="panel lab-controls">
      <div class="ctl"><label for="t-windup">前摇（读招时间）<output id="t-windup-out" for="t-windup">400 毫秒</output></label><input id="t-windup" type="range" min="250" max="800" step="10" value="400"></div>
      <div class="ctl"><label for="t-window">判定窗<output id="t-window-out" for="t-window">8 帧</output></label><input id="t-window" type="range" min="2" max="15" step="1" value="8"></div>
      <label class="check"><input id="t-decay" type="checkbox" checked>连按会让判定窗变窄</label>
    </div>
    <section class="panel lab-out">
      <h2 class="title2">把出手时机当成随机变量</h2>
      <p class="section-note">假设玩家瞄准的是前摇结束的那一下，但每次都会差一点。误差服从正态分布，落在窗口里才算命中。</p>
      <div class="model-controls">
        <div class="ctl ctl--sm"><label for="t-bias">平均偏差 毫秒<output id="t-bias-out" for="t-bias">偏早 30</output></label><input id="t-bias" type="range" min="-120" max="120" step="5" value="-30"></div>
        <div class="ctl ctl--sm"><label for="t-sd">标准差 毫秒<output id="t-sd-out" for="t-sd">50</output></label><input id="t-sd" type="range" min="20" max="120" step="5" value="50"></div>
        <label class="check"><input id="t-buffer" type="checkbox">加上 100 毫秒输入缓冲</label>
      </div>
      <div id="t-model" class="chart"></div>
      <div id="t-model-stats" class="stat-inline"></div>
    </section>
    <noscript><p class="notice">这个实验室需要启用 JavaScript 才能运行。</p></noscript>
  </div>
  <div class="wrap narrow"><p class="footnote">偏差和标准差是可调的模型假设，不是对你的测量。沙盒记录的才是你自己的误差。</p></div>`;
  return page({
    depth: 2,
    title: "时机沙盒",
    description: "亲手测试判定窗口，并用反应时间模型计算不同窗口大小的命中率。",
    active: "labs",
    body,
    scripts: ["lab-timing.js"]
  });
}
