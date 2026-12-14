// Home, lexicon index and mechanic detail pages.
import { html, raw, jsonForScript } from "../lib/html.mjs";
import { layers, byId, layerOf, stats, statusOf, neighbors, talksFor, rules } from "../lib/data.mjs";
import { starMap, layerStack, egoGraph, stateFlow, resourceFlow, EGO_LIMIT } from "../lib/viz.mjs";
import { vtag, draftTag, sectionHead, codeBlock } from "../lib/ui.mjs";
import { page, icon } from "../lib/layout.mjs";
import { toMarkdown } from "../lib/markdown.mjs";
import { gamesUsing, strengthOf, platformGamesUsing } from "../lib/chartData.mjs";

const sourceStats = () => {
  const v = stats.verification.primarySource ?? { total: 0 };
  return { total: stats.sources, checked: (v.confirmed ?? 0) + (v.corrected ?? 0) };
};

const STATUS_LEGEND = [
  ["ok", "已核验", "在核验时被实际找到，标题、作者、年份都对得上。"],
  ["warn", "已更正", "找到了出处，但原来的写法有错，页面显示的是更正后的内容。"],
  ["muted", "未核验", "还没有核验记录，或者核验时没能找到出处。不能当事实引用。"],
  ["draft", "AI 起草 · 未评审", "整站内容目前都是这个状态：AI 写的，没有人复核过。"]
];

// ---------------------------------------------------------------- home
export function homePage() {
  const s = sourceStats();
  const body = html`
  <section class="hero">
    <div class="wrap">
      <p class="eyebrow">游戏玩法知识库</p>
      <h1 class="display1">从一帧到一个赛季，<br><span class="grad">把玩法拆到能讨论的程度。</span></h1>
      <p class="hero-lead">${stats.mechanics} 个核心玩法机制。每一个都写清楚它解决什么问题、有哪些可调参数、会怎么坏。至于出处和数字有多可信，每一条都单独标了出来。</p>
      <div class="hero-actions">
        <a class="btn" href="lexicon/">浏览词库</a>
        <a class="link-arrow" href="reactor/">先试试组合反应堆 ${icon("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="statstrip" aria-label="数据现状">
    <div class="wrap statstrip-grid">
      <div class="stat"><span class="stat-n">${stats.mechanics}</span><span class="stat-l">机制</span></div>
      <div class="stat"><span class="stat-n">${stats.lineage}</span><span class="stat-l">演变记录</span></div>
      <div class="stat"><span class="stat-n">${s.total}</span><span class="stat-l">出处引用</span></div>
      <div class="stat"><span class="stat-n">${s.checked}</span><span class="stat-l">其中已核验</span></div>
      <div class="stat"><span class="stat-n">${stats.humanReviewed}</span><span class="stat-l">人工评审</span></div>
    </div>
    <div class="wrap"><p class="statstrip-note">${draftTag()} 数据是 AI 起草的初稿。${s.total} 条出处里，${s.checked} 条已核验，${s.total - s.checked} 条还没有。怎么标的，见 <a href="method/">方法与可信度</a>。</p></div>
  </section>

  <section class="section">
    <div class="wrap">
      ${sectionHead("一张图", `${stats.layers} 个层级，${stats.mechanics} 个机制`, "内圈是按键之后的几百毫秒，外圈是一局结束之后还剩下什么。把指针放到任意一个点上，会亮出它和其它机制的协同（实线）与冲突（虚线）。")}
      <div class="panel">
        ${starMap({ href: (id) => `lexicon/${id}/`, variant: "home" })}
        <div class="panel-foot"><span>点任何一个点进入对应条目。</span><a class="link-arrow" href="graph/">看大图 ${icon("arrow")}</a></div>
      </div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="wrap">
      ${sectionHead("怎么用", "四种打开方式")}
      <ol class="use-list">
        <li class="use"><span class="use-num">01</span><div class="use-body"><h3 class="title2">动手之前，先看组合会不会踩坑</h3><p>把打算用的机制放进组合反应堆。它按 ${rules.length} 条规则指出风险在哪，并列出能解除风险的机制。规则是启发式的，命中不代表一定出问题。</p><a class="link-arrow" href="reactor/">进入反应堆 ${icon("arrow")}</a></div></li>
        <li class="use"><span class="use-num">02</span><div class="use-body"><h3 class="title2">调数值的时候，看分布怎么变</h3><p>两个实验室。一个比较四种随机模型的长尾，一个算清楚判定窗口和输入缓冲到底值多少命中率。里面的数字都由你的浏览器当场算出来。</p><a class="link-arrow" href="labs/">进实验室 ${icon("arrow")}</a></div></li>
        <li class="use"><span class="use-num">03</span><div class="use-body"><h3 class="title2">写进 AI 的上下文</h3><p>每个条目底部可以把这一页复制成 Markdown。也有 JSON 接口和给 AI 读的 llms.txt。复制出去的内容带着同样的核验标记，AI 不会把未核验的东西当成定论。</p><a class="link-arrow" href="api/">看接口 ${icon("arrow")}</a></div></li>
        <li class="use"><span class="use-num">04</span><div class="use-body"><h3 class="title2">看看卖得最好、玩的人最多的游戏在用什么</h3><p>Steam 畅销榜和畅玩榜各取前 100，逐款列出用到的机制，并写明每个判断的依据。</p><a class="link-arrow" href="charts/">看榜单 ${icon("arrow")}</a></div></li>
      </ol>
    </div>
  </section>

  <section class="section">
    <div class="wrap split">
      <div class="split-fig panel panel--flush">${layerStack()}</div>
      <div class="split-text">
        <p class="eyebrow">编辑框架</p>
        <h2 class="display2">从内到外</h2>
        <ul class="layer-list">
          ${layers.map((L) => html`<li class="ln-${L.id}"><a href="lexicon/#${L.id}"><span class="layer-badge ln-${L.id}">${L.id}</span><span class="layer-name">${L.name}</span><span class="layer-count">${L.mechanics.length}</span></a><p>${L.question}</p></li>`)}
        </ul>
        <p class="footnote">这六层是本站自己的分法，不是业界标准。它的用处是让不同类型的游戏可以放在一起比较。</p>
      </div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="wrap narrow">
      <p class="eyebrow">可信度</p>
      <h2 class="display2">出处和数字，可信到什么程度</h2>
      <p class="lead">页面上每一条出处、每一个参考数值，旁边都挂着一个小标签。四种标签，一个意思。</p>
      <ul class="legend">
        ${STATUS_LEGEND.map(([tone, label, text]) => html`<li><span class="tag tag--${tone}">${label}</span><p>${text}</p></li>`)}
      </ul>
      <p class="footnote">“已核验”的标准只有一条：核验时在公开网络上找到了这个东西，并且标题、作者、年份都对得上。找不到就是找不到，不凑数。</p>
    </div>
  </section>`;
  return page({
    reveal: true,
    description: `LUDOS 收录 ${stats.mechanics} 个核心玩法机制，按六个层级组织。每个机制都写清楚它解决什么问题、有哪些可调参数、会怎么坏，每条出处和数值都标有核验状态。`,
    body
  });
}

// ---------------------------------------------------------------- lexicon index
const mechanicCard = (m) => html`<a class="mcard ln-${m.layer}" href="${m.id}/" data-layer="${m.layer}" data-search="${[m.name, m.enName, m.category, m.layer, layerOf(m).name, layerOf(m).question, m.problemSolved, ...(m.genreDNA ?? [])].join(" ").toLowerCase()}">
  <div class="mcard-top"><span class="chip chip--plain">${m.category}</span></div>
  <h3 class="mcard-name">${m.name}</h3>
  <p class="mcard-en">${m.enName}</p>
  <p class="mcard-problem">${m.problemSolved}</p>
</a>`;

export function lexiconPage() {
  const body = html`
  <section class="page-head">
    <div class="wrap">
      <p class="eyebrow">词库</p>
      <h1 class="display2">${stats.mechanics} 个机制</h1>
      <p class="lead">按层级排列。可以搜中英文名称，也可以直接描述你的问题，比如“玩家总是躲在掩体后面”。</p>
      <div class="toolbar">
        <label class="search">${icon("search")}<input id="q" type="search" placeholder="搜索机制，或者描述一个问题" autocomplete="off" aria-label="搜索机制"></label>
        <div class="seg" role="group" aria-label="按层级筛选" id="layer-seg">
          <button class="seg-btn is-on" type="button" data-layer="">全部</button>
          ${layers.map((L) => html`<button class="seg-btn ln-${L.id}" type="button" data-layer="${L.id}"><i class="dot"></i>${L.id}</button>`)}
        </div>
      </div>
    </div>
  </section>
  <div class="wrap"><p class="result-count" id="count" aria-live="polite"></p><p class="section-note">${draftTag()} 所有条目都是 AI 起草的初稿，没有经过人工评审。</p></div>
  ${layers.map((L) => html`<section class="wrap layer-section ln-${L.id}" id="${L.id}" data-layer-section="${L.id}">
    <header class="layer-head">
      <span class="layer-badge ln-${L.id}">${L.id}</span>
      <div class="layer-title"><h2 class="title1">${L.name}</h2><p class="layer-en">${L.enName}</p></div>
      <p class="layer-desc">${L.question}<span>${L.description}</span></p>
    </header>
    <div class="card-grid">${L.mechanics.map(mechanicCard)}</div>
  </section>`)}
  <p class="wrap empty" id="empty" hidden>没有匹配的机制。换个说法试试，或者到 <a href="../method/#contribute">方法页</a> 告诉我们缺了什么。</p>`;
  return page({
    title: "词库",
    depth: 1,
    description: `按六个层级浏览 ${stats.mechanics} 个核心玩法机制，可按名称、类别或问题描述搜索。`,
    active: "lexicon",
    body
  });
}

// ---------------------------------------------------------------- mechanic detail
/** Games on the Steam charts that use this mechanic; the basis for each is on the charts page. */
const chartExamples = (id) => {
  const sourced = gamesUsing(id, "sourced").filter((g) => strengthOf(g, id) === "sourced");
  const strong = gamesUsing(id, "strong").filter((g) => !sourced.includes(g));
  const mid = gamesUsing(id, "mid").filter((g) => !strong.includes(g)).slice(0, 8);
  const label = (g) => g.nameZh || g.name;
  const plat = platformGamesUsing(id, "mid");
  const platBlock = plat.length ? html`<p class="section-note">手机与小游戏榜单</p><ul class="chiprow">${plat.map((x) => html`<li><a class="chip" href="../../charts/${x.platform.id}/">${x.platform.name} ${x.count} 款</a></li>`)}</ul>` : "";
  if (!sourced.length && !strong.length && !mid.length) return html`<p class="footnote">Steam 两张榜单上，暂时没有能对上这个机制的游戏。</p>${platBlock}`;
  return html`<p class="section-note">按 Steam 的类型标签和商店简介推断，每一条的依据写在榜单页。</p>
    ${sourced.length ? html`<p class="section-note">有出处</p><ul class="chiprow">${sourced.slice(0, 12).map((g) => html`<li><a class="chip is-sourced" href="../../charts/#app-${g.appId}">${label(g)}</a></li>`)}</ul>` : ""}
    ${strong.length ? html`<p class="section-note">直接对应</p><ul class="chiprow">${strong.slice(0, 12).map((g) => html`<li><a class="chip" href="../../charts/#app-${g.appId}">${label(g)}</a></li>`)}</ul>` : ""}
    ${mid.length ? html`<p class="section-note">类型常见</p><ul class="chiprow">${mid.map((g) => html`<li><a class="chip is-dim" href="../../charts/#app-${g.appId}">${label(g)}</a></li>`)}</ul>` : ""}
    ${platBlock}
    <p class="footnote"><a href="../../charts/">到榜单页逐款看</a></p>`;
};

export function mechanicPage(m) {
  const L = layerOf(m);
  const nb = neighbors(m.id);
  const syn = [...nb.synergy].map((id) => byId.get(id));
  const con = [...nb.conflict].map((id) => byId.get(id));
  const drawn = new Set([...[...nb.synergy].slice(0, EGO_LIMIT), ...[...nb.conflict].slice(0, EGO_LIMIT)]);
  const more = [...syn, ...con].filter((n) => !drawn.has(n.id));
  const sources = (m.primarySources ?? []).map((text, i) => ({ text, i, st: statusOf("primarySource", m.id, i) }));
  const checked = sources.filter((x) => x.st.key === "confirmed" || x.st.key === "corrected");
  const rest = sources.filter((x) => !(x.st.key === "confirmed" || x.st.key === "corrected"));
  const myTalks = talksFor(m.id);
  const cell = (kind, i, text) => {
    const st = statusOf(kind, m.id, i);
    return html`<span class="vcell">${st.correction || text}${html` ${vtag(kind, m.id, i)}`}</span>`;
  };
  const chips = (list) => (list.length ? html`<ul class="chiprow">${list.map((n) => html`<li><a class="chip ln-${n.layer}" href="../${n.id}/"><i class="dot"></i>${n.name}</a></li>`)}</ul>` : html`<p class="footnote">暂无标注。</p>`);
  const chap = [
    ["mechanism", "机制"], ["params", "参数"], ["relations", "关系"], ["charts", "榜单"], ["lineage", "演变"], ["failure", "失效"], ["criteria", "验收"], ["sources", "出处"], ["code", "代码"]
  ];
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: m.name,
    alternateName: m.enName,
    description: m.problemSolved,
    termCode: m.id,
    inDefinedTermSet: { "@type": "DefinedTermSet", name: "LUDOS 游戏玩法知识库" }
  };
  const body = html`
  <header class="doc-head">
    <div class="wrap">
      <p class="crumbs"><a href="../">词库</a><span aria-hidden="true">/</span><a href="../#${L.id}">${L.id} ${L.name}</a></p>
      <div class="doc-meta"><span class="layer-badge ln-${L.id}">${L.id}</span><span class="chip chip--plain">${m.category}</span></div>
      <h1 class="display2 doc-title">${m.name}<span class="doc-en">${m.enName}</span></h1>
      <p class="lead">${m.problemSolved}</p>
      <p class="doc-status">${draftTag()}<span>这一页的正文由 AI 起草，没有经过人工评审，也没有实测依据。数字和出处旁边的标签，说明它有没有被核验过。</span></p>
    </div>
  </header>
  <nav class="chapnav" aria-label="本页章节"><div class="wrap chapnav-inner">${chap.map(([id, label]) => html`<a href="#${id}">${label}</a>`)}</div></nav>
  <div class="wrap doc-grid">
    <article class="doc-main">
      <section id="mechanism" class="doc-sec">
        <h2 class="title1">机制怎么运作</h2>
        <h3 class="title2">玩家给什么输入</h3>
        <p>${m.formalSpec?.inputSignal}</p>
        <h3 class="title2">状态怎么流转</h3>
        ${stateFlow(m.formalSpec?.stateTransition)}
        <h3 class="title2">资源怎么流动</h3>
        ${resourceFlow(m.formalSpec?.resourceFlow)}
        <p class="footnote">箭头只表示先后和转化关系，是起草时的速记，不是严格的建模图。</p>
      </section>

      <section id="params" class="doc-sec">
        <h2 class="title1">可调参数</h2>
        <div class="table-wrap"><table class="table">
          <thead><tr><th scope="col">参数</th><th scope="col">参考范围</th><th scope="col">例子</th></tr></thead>
          <tbody>${(m.parameters ?? []).map((p, i) => html`<tr><th scope="row"><span class="pname">${p.label}</span><code class="pkey">${p.key}</code></th><td>${cell("parameterRange", i, p.range)}</td><td>${cell("parameterReference", i, p.reference)}</td></tr>`)}</tbody>
        </table></div>
      </section>

      <section id="relations" class="doc-sec">
        <h2 class="title1">和谁有关</h2>
        ${egoGraph(m, { href: (id) => `../${id}/` })}
        <p class="footnote">关系标注同样是 AI 起草的，没有经过评审。</p>
        ${more.length ? html`<p class="section-note">图上每侧最多画 ${EGO_LIMIT} 个，其余 ${more.length} 个：</p>${chips(more)}` : ""}
      </section>

      <section id="charts" class="doc-sec">
        <h2 class="title1">榜单上的例子</h2>
        ${chartExamples(m.id)}
      </section>

      <section id="lineage" class="doc-sec">
        <h2 class="title1">出现与演变</h2>
        <ol class="lineage">${(m.lineage ?? []).map((l, i) => {
          const ys = statusOf("lineage", m.id, i);
          const off = ys.key === "corrected" || ys.key === "wrong";
          return html`<li><span class="yr${off ? " yr--off" : ""}">${l.year}</span><span class="game">${l.game}${ys.correction ? html`<span class="yr-fix${off ? "" : " yr-fix--note"}">${off ? "应为 " : ""}${ys.correction}</span>` : ""}</span>${vtag("lineage", m.id, i)}<p>${l.mutation}${html` ${vtag("lineageMutation", m.id, i)}`}</p></li>`;
        })}</ol>
      </section>

      <section id="failure" class="doc-sec">
        <h2 class="title1">失效与修补</h2>
        <div class="failure">
          <div><h3 class="title2">它会怎么坏</h3><p>${m.degenerateTrap}</p></div>
          <div><h3 class="title2">怎么补</h3><p>${m.counterPatch}</p></div>
        </div>
      </section>

      <section id="criteria" class="doc-sec">
        <h2 class="title1">验收假设</h2>
        <p class="section-note">阈值是起草时凭经验写的，没有实测依据。先照着去测，再用真实数据把它改对。</p>
        <p>${m.killCriteria}</p>
      </section>

      ${myTalks.length
        ? html`<section id="talks" class="doc-sec"><h2 class="title1">公开演讲</h2><p class="section-note">链接在核验时被实际打开过。</p><div class="talks">${myTalks.map((t) => html`<figure class="talk">${t.youtubeId ? html`<div class="talk-frame" data-embed="${t.youtubeId}"><button class="talk-load" type="button" data-load-embed data-title="${t.title}" aria-label="播放：${t.title}">${icon("play", "talk-play")}<span>按一下，从 YouTube 加载这部演讲</span></button></div>` : ""}<figcaption><a href="${t.url}" target="_blank" rel="noopener noreferrer">${t.title}</a><span class="talk-meta">${[t.speaker, t.year].filter(Boolean).join(" · ")}</span></figcaption></figure>`)}</div></section>`
        : ""}

      <section id="sources" class="doc-sec">
        <h2 class="title1">出处</h2>
        <p class="section-note">一共 ${sources.length} 条引用，其中 ${checked.length} 条有核验记录。</p>
        ${checked.length ? html`<ol class="src-list">${checked.map((x) => html`<li>${x.st.correction || x.text} ${vtag("primarySource", m.id, x.i)}${x.st.evidence ? html` <a class="ext" href="${x.st.evidence}" target="_blank" rel="noopener noreferrer">核验链接 ${icon("out")}</a>` : ""}</li>`)}</ol>` : ""}
        ${rest.length ? html`<details class="src-pending"${checked.length ? "" : raw(" open")}><summary>还没有核验记录的线索（${rest.length} 条）</summary><p class="notice">这些出处是 AI 起草的，可能并不存在，或者细节不对。在核验之前，请不要把它们当作事实来源。</p><ul class="src-raw">${rest.map((x) => html`<li>${x.text} ${vtag("primarySource", m.id, x.i)}${x.st.correction ? html`<p class="footnote">更正：${x.st.correction}</p>` : ""}</li>`)}</ul></details>` : ""}
      </section>

      <section id="code" class="doc-sec">
        <h2 class="title1">示意代码</h2>
        <p class="section-note">用来说明机制的伪代码。它没有被运行和测试过，不能直接用在项目里。</p>
        ${codeBlock(m.codeStub)}
      </section>
    </article>

    <aside class="doc-aside" aria-label="机制档案">
      <div class="panel fact">
        <p class="fact-h">档案</p>
        <dl class="fact-list">
          <div><dt>层级</dt><dd><a class="chip ln-${L.id}" href="../#${L.id}"><i class="dot"></i>${L.id} ${L.name}</a></dd></div>
          <div><dt>类别</dt><dd>${m.category}</dd></div>
          <div><dt>体验标签</dt><dd>${(m.mda ?? []).join("、")}</dd></div>
          <div><dt>常见于</dt><dd>${(m.genreDNA ?? []).join("、")}</dd></div>
          <div><dt>协同 / 张力</dt><dd>${syn.length} / ${con.length}</dd></div>
        </dl>
        <div class="fact-actions">
          <button class="act" type="button" data-copy="md">${icon("copy")}<span>复制本页为 Markdown</span></button>
          <a class="act" href="../../api/v1/mechanics/${m.id}.json" download>${icon("out")}<span>下载 JSON</span></a>
          <a class="act" href="../../reactor/#${m.id}">${icon("arrow")}<span>在反应堆里试这个机制</span></a>
        </div>
        <textarea class="md-src" id="md-${m.id}" readonly aria-hidden="true" tabindex="-1">${toMarkdown(m)}</textarea>
      </div>
    </aside>
  </div>`;
  return page({
    depth: 2,
    title: `${m.name} ${m.enName}`,
    description: m.problemSolved,
    active: "lexicon",
    body,
    head: raw(`<script type="application/ld+json">${jsonForScript(jsonld)}</script>`)
  });
}
