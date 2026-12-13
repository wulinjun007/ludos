// Resources, method, API and 404 pages.
import { html } from "../lib/html.mjs";
import { stats, rules, resources, mentalModels, projectRisks, uncoveredByRules } from "../lib/data.mjs";
import { sectionHead, draftTag, codeBlock } from "../lib/ui.mjs";
import { page, icon } from "../lib/layout.mjs";

const GH_GROUPS = { adjacent: "思路相近的项目", list: "资源清单", tool: "设计与叙事工具", engine: "引擎与快速原型", impl: "开源参考实现", algo: "算法与工程模式", data: "数据与本体" };
const WEB_GROUPS = { theory: "理论与研究", primary: "开发者的一手资料", database: "数据库与分类", tool: "工具与方法", ui: "界面与可访问性" };
const grouped = (items, groups) =>
  Object.entries(groups)
    .map(([key, label]) => [label, items.filter((x) => x.group === key)])
    .filter(([, list]) => list.length);

const host = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// ---------------------------------------------------------------- resources
export function resourcesPage() {
  const gh = resources.github ?? [];
  const web = resources.web ?? [];
  const design = resources.design ?? [];
  const excluded = resources.excluded ?? [];
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">资料库</p>
    <h1 class="display2">别人已经做好的东西</h1>
    <p class="lead">这里只收两种东西：建站时实际访问确认过的链接，和 GitHub 公开接口返回的项目。确认日期写在每一条上。</p>
  </div></section>
  <div class="wrap">
    ${grouped(gh, GH_GROUPS).map(([label, list]) => html`<section class="res-group"><h2 class="title1">${label}</h2><div class="res-grid">${list.map((r) => html`<a class="res" href="${r.url}" target="_blank" rel="noopener noreferrer">
      <p class="res-path">${r.repo ?? host(r.url)} ${icon("out")}</p>
      <p class="res-desc">${r.note}</p>
      <p class="res-meta"><span class="res-star">★ ${Number(r.stars).toLocaleString("en-US")}</span>${r.license ? html`<span>${r.license}</span>` : ""}<span>更新于 ${r.pushed?.slice(0, 10) ?? ""}</span></p>
    </a>`)}</div><p class="footnote">星标、许可和更新日期来自 GitHub 公开接口，确认于 ${resources.githubCheckedAt?.slice(0, 10) ?? ""}。</p></section>`)}
    ${grouped(web, WEB_GROUPS).map(([label, list]) => html`<section class="res-group"><h2 class="title1">${label}</h2><div class="res-grid">${list.map((r) => html`<a class="res" href="${r.url}" target="_blank" rel="noopener noreferrer">
      <p class="res-path">${host(r.url)} ${icon("out")}</p>
      <p class="res-desc">${r.note}</p>
    </a>`)}</div><p class="footnote">链接于 ${resources.webCheckedAt?.slice(0, 10) ?? ""} 逐个访问，均返回正常页面。</p></section>`)}
    ${design.length ? html`<section class="res-group" id="design"><h2 class="title1">本站的做法参考了哪些设计规范</h2><p class="section-note">对应关系依据的是这些规范公开的设计原则，不是逐行读过它们的源码。色值和组件都是本站自己写的。</p>
      <div class="table-wrap"><table class="table table--design"><thead><tr><th scope="col">仓库</th><th scope="col">本站借用了什么</th></tr></thead><tbody>${design.map((d) => html`<tr><th scope="row"><a class="ext" href="${d.url}" target="_blank" rel="noopener noreferrer">${d.repo}</a><span class="res-star">★ ${Number(d.stars).toLocaleString("en-US")}</span></th><td>${d.took}</td></tr>`)}</tbody></table></div></section>` : ""}
    ${excluded.length ? html`<section class="res-group"><h2 class="title1">检查过，但没有收录</h2><ul class="excluded">${excluded.map((x) => html`<li><span>${x.name}</span><span>${x.reason}</span></li>`)}</ul></section>` : ""}
  </div>`;
  return page({ depth: 1, title: "资料库", description: "经过确认的开源项目、设计规范和全球参考资料，附确认日期。", active: "resources", body });
}

// ---------------------------------------------------------------- method
export function methodPage() {
  const kinds = [
    ["primarySource", "出处引用"],
    ["lineage", "演变年份"],
    ["lineageMutation", "演变说明"],
    ["parameterReference", "参数例子"],
    ["parameterRange", "参数范围"]
  ];
  const toneOf = { confirmed: "ok", corrected: "warn", partial: "warn", wrong: "bad", "not-found": "muted", unverifiable: "muted" };
  const v = stats.verification;
  const TOTALS = { primarySource: stats.sources, lineage: stats.lineage, lineageMutation: stats.lineage, parameterReference: stats.parameters, parameterRange: stats.parameters };
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">方法</p>
    <h1 class="display2">这里的东西可不可信</h1>
    <p class="lead">先说结论：机制的结构化描述是 AI 起草的，还没有人复核过。能确定的只有三样：资料库里的链接确实能打开，实验室里的数字确实是算出来的，未核验的内容确实标出来了。</p>
  </div></section>
  <div class="wrap narrow">
    <section id="status" class="m-sec"><h2 class="title1">现在的数据状态</h2>
      <div class="table-wrap"><table class="table"><thead><tr><th scope="col">内容</th><th scope="col">总数</th><th scope="col">核验情况</th></tr></thead><tbody>
        <tr><th scope="row">机制条目</th><td>${stats.mechanics}</td><td>人工评审 ${stats.humanReviewed} 条</td></tr>
        ${kinds.map(([k, label]) => { const s = v[k]; return html`<tr><th scope="row">${label}</th><td>${TOTALS[k]}</td><td>${s ? Object.entries(s).filter(([key]) => key !== "total").map(([key, n]) => html`<span class="tag tag--${toneOf[key] ?? "muted"}">${{ confirmed: "已核验", corrected: "已更正", partial: "部分核实", wrong: "有误", "not-found": "未找到", unverifiable: "无法核验" }[key] ?? key} ${n}</span>`) : html`<span class="tag tag--muted">尚未开始</span>`}</td></tr>`; })}
      </tbody></table></div>
    </section>

    <section id="evidence" class="m-sec"><h2 class="title1">标签是什么意思</h2>
      <dl class="def-list">
        <div><dt><span class="tag tag--ok">已核验</span></dt><dd>核验时在公开网络上找到了这个东西，标题、作者、年份都对得上。页面上附核验链接。</dd></div>
        <div><dt><span class="tag tag--warn">已更正</span></dt><dd>找到了，但原来的写法有错。页面显示更正后的内容。</dd></div>
        <div><dt><span class="tag tag--bad">有误</span></dt><dd>有出处显示原来的数值是错的。</dd></div>
        <div><dt><span class="tag tag--muted">未核验</span></dt><dd>还没有核验记录，或者核验时没找到。不能当事实引用。</dd></div>
        <div><dt>${draftTag()}</dt><dd>整站内容目前都是这个状态。它说明的是“谁写的、谁看过”，和出处是否真实是两回事。</dd></div>
      </dl>
      <p class="footnote">核验只有一条硬规则：本次必须真的找到出处。凭印象“好像有这篇”不算。</p>
    </section>

    <section id="frame" class="m-sec"><h2 class="title1">六层结构：是什么，不是什么</h2>
      <p>它是本站自己的编辑框架，用来让不同类型的游戏能放在一起比较。<strong>它不是业界公认的分类法。</strong>同一个机制完全可以同时属于两层，这里只是把它放在最主要的那一层。</p>
    </section>

    <section id="rules" class="m-sec"><h2 class="title1">冲突规则：是什么，不是什么</h2>
      <p>反应堆里的 ${rules.length} 条规则是人写的启发式。每条规则由两到三个条件组组成，再加一组“解除条件”。<strong>它们没有用独立案例校准过。</strong>命中只说明这个组合值得停下来看一眼，不说明一定会出问题。</p>
      <ol class="rule-list">${rules.map((r) => html`<li><span class="tag tag--sev-${r.severity}">${{ critical: "高", high: "中", medium: "低" }[r.severity]}</span><a href="../reactor/#${r.all.map((g) => g.any[0]).join(",")}">${r.name}</a><p>${r.summary}</p></li>`)}</ol>
      <p class="footnote">每条规则旁边附的案例，还没有核验。${rules.length} 条规则一共涉及 ${stats.mechanics - uncoveredByRules().length} 个机制，其余 ${uncoveredByRules().length} 个目前没有任何规则覆盖，名单写在<a href="../reactor/">反应堆</a>页面底部。</p>
    </section>

    <section id="labs" class="m-sec"><h2 class="title1">实验室里的数字</h2>
      <p>实验室没有引用任何一款游戏的真实数值。它做的是：给定一个规则，这种规则在统计上意味着什么。同一个模型在构建站点时和在你的浏览器里用的是同一份代码，首页上的预览也是这么算出来的。</p>
      <p><a class="link-arrow" href="../labs/uncertainty/">不确定性实验室 ${icon("arrow")}</a></p>
      <p><a class="link-arrow" href="../labs/timing/">时机沙盒 ${icon("arrow")}</a></p>
    </section>

    <section id="lenses" class="m-sec"><h2 class="title1">用来检查这个站的 ${mentalModels.length} 个视角</h2>
      <p class="section-note">前二十个是通用的思维模型，后六个是为知识库这类项目补的。右边一列写的是它在本站具体落在哪。</p>
      <div class="table-wrap"><table class="table table--lenses"><thead><tr><th scope="col">视角</th><th scope="col">一句话</th><th scope="col">在本站</th></tr></thead><tbody>
        ${mentalModels.map((m) => html`<tr><th scope="row">${m.name}</th><td>${m.gist}</td><td>${m.applied}</td></tr>`)}
      </tbody></table></div>
    </section>

    <section id="risks" class="m-sec"><h2 class="title1">这个项目自己的风险</h2>
      <div class="table-wrap"><table class="table"><thead><tr><th scope="col">风险</th><th scope="col">怎么发现</th><th scope="col">怎么处理</th></tr></thead><tbody>
        ${projectRisks.map((r) => html`<tr><th scope="row">${r.risk}</th><td>${r.signal}</td><td>${r.mitigation}</td></tr>`)}
      </tbody></table></div>
    </section>

    <section id="contribute" class="m-sec"><h2 class="title1">发现问题怎么办</h2>
      <p>最需要的帮忙不是写新条目，是核验旧条目：随便打开一个机制页，展开“还没有核验记录的线索”，去搜一搜那几条出处到底存不存在。找到或找不到，都是有用的信息。</p>
    </section>
  </div>`;
  return page({ depth: 1, title: "方法与可信度", description: "LUDOS 的数据状态、证据标签的含义、编辑框架和冲突规则的适用范围。", active: "method", body });
}

// ---------------------------------------------------------------- api
export function apiPage() {
  const rows = [
    ["api/v1/mechanics.json", "全部机制的列表（精简字段）"],
    ["api/v1/mechanics/{id}.json", "单个机制的全部字段，每个字段带核验状态"],
    ["api/v1/mechanics/{id}.md", "同一个机制的 Markdown 版本"],
    ["api/v1/rules.json", "组合反应堆用的规则"],
    ["api/v1/resources.json", "资料库"],
    ["api/v1/status.json", "数据状态汇总"],
    ["llms.txt", "给 AI 读的纯文本入口"]
  ];
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">接口</p>
    <h1 class="display2">给程序和 AI 用的入口</h1>
    <p class="lead">都是静态文件，不需要密钥，没有调用次数限制。每个字段都带着它的核验状态。</p>
  </div></section>
  <div class="wrap narrow">
    <section class="m-sec"><h2 class="title1">地址</h2>
      <div class="table-wrap"><table class="table"><thead><tr><th scope="col">路径</th><th scope="col">内容</th></tr></thead><tbody>${rows.map(([p, d]) => html`<tr><th scope="row"><code>${p}</code></th><td>${d}</td></tr>`)}</tbody></table></div>
    </section>
    <section class="m-sec"><h2 class="title1">怎么读状态字段</h2>
      <p>每个机制都有 <code>review</code> 字段，现在全部是 <code>ai-draft</code>：AI 起草，没有人复核过。每一条出处、参数和年份旁边都有 <code>status</code>，取值是 <code>confirmed</code>、<code>corrected</code>、<code>not-found</code>、<code>unverifiable</code> 或 <code>pending</code>。</p>
      ${codeBlock(`{
  "id": "parry-deflection",
  "review": "ai-draft",
  "parameters": [
    { "key": "activeWindow", "status": "pending", "reference": "..." }
  ],
  "sources": [
    { "text": "...", "status": "not-found" }
  ]
}`)}
    </section>
    <section class="m-sec"><h2 class="title1">例子</h2>
      ${codeBlock(`curl -s /api/v1/mechanics/parry-deflection.md\n\nfetch("/api/v1/mechanics.json")\n  .then((r) => r.json())\n  .then((list) => list.filter((m) => m.layer === "L0"));`)}
    </section>
    <section class="m-sec"><h2 class="title1">给 AI 的三条使用约定</h2>
      <ol class="plain-list">
        <li>状态不是 <code>confirmed</code> 的内容，不要当作事实转述。</li>
        <li>引用时带上编号和状态，比如 <code>parry-deflection（未核验）</code>。</li>
        <li>发现一条不存在的出处，就是一处可以提交的更正。</li>
      </ol>
    </section>
  </div>`;
  return page({ depth: 1, title: "JSON 接口", description: "LUDOS 的静态 JSON 接口、Markdown 导出和给 AI 的使用约定。", body });
}

// ---------------------------------------------------------------- 404
export function notFoundPage() {
  const body = html`
  <section class="section"><div class="wrap narrow center">
    <p class="eyebrow">404</p>
    <h1 class="display2">这一页没有</h1>
    <p class="lead">可能是链接写错了，也可能是这个条目还没写。词库里现在有 ${stats.mechanics} 个机制。</p>
    <p><a class="btn" href="./">回到首页</a> <a class="link-arrow" href="lexicon/">去词库 ${icon("arrow")}</a></p>
  </div></section>`;
  return page({ title: "找不到这一页", description: "页面不存在。", body });
}
