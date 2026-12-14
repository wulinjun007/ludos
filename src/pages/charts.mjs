// The charts page: Steam Top Sellers and Most Played, and which mechanics each game uses.
import { html, raw } from "../lib/html.mjs";
import { layers, layerOf, byId } from "../lib/data.mjs";
import { chartGames, chartTools, mechanicCounts, chartCaptured, countsByStrength, bestRank, platformSorted, platformStrength } from "../lib/chartData.mjs";
import { STRENGTHS } from "../lib/attributions.mjs";
import { draftTag, sectionHead } from "../lib/ui.mjs";
import { page } from "../lib/layout.mjs";

const TABS = [["steam", "Steam"], ["appstore", "App Store"], ["googleplay", "Google Play"], ["douyin", "抖音小游戏"], ["wechat", "微信小游戏"], ["android", "安卓商店"]];
const SHORT = { free: "免费", paid: "付费", bestselling: "畅销", popular: "热门", wdj: "豌豆荚", xiaomi: "小米" };

function platformTabs(current, depth) {
  const base = depth === 1 ? "./" : "../";
  return html`<nav class="chart-tabs" aria-label="平台">${TABS.map(([id, label]) => {
    const on = id === current;
    const href = id === "steam" ? base : `${base}${id}/`;
    return html`<a class="ctab${on ? " is-on" : ""}" href="${href}"${on ? raw(" aria-current=\"page\"") : ""}>${label}</a>`;
  })}</nav>`;
}


const MODES = [["Single-player", "单人"], ["Multi-player", "多人"], ["Online Co-op", "在线合作"], ["Co-op", "合作"], ["PvP", "对战"], ["MMO", "大型多人"]];
const modes = (g) => MODES.filter(([en]) => (g.categories ?? []).includes(en)).map(([, zh]) => zh);
// Steam's charts include the odd DLC or tool; keep it in place so the counts match, but say what it is.
const KIND = { dlc: "DLC", mod: "工具/模组加载器" };
const ranks = (g) => [g.topSellers ? `畅销 #${g.topSellers.rank}` : "", g.mostPlayed ? `畅玩 #${g.mostPlayed.rank}` : "", ...(KIND[g.type] ? [KIND[g.type]] : [])].filter(Boolean);
const storeUrl = (g) => `https://store.steampowered.com/app/${g.appId}/`;
const title = (g) => g.nameZh || g.name;
const short = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s);

const ordered = [...chartGames].sort((a, b) => bestRank(a) - bestRank(b) || (a.mostPlayed?.rank ?? 999) - (b.mostPlayed?.rank ?? 999));
const counts = mechanicCounts(ordered);
const byStrength = countsByStrength();
const both = ordered.filter((g) => g.topSellers && g.mostPlayed).length;

const bars = counts.slice(0, 14);
const max = Math.max(1, ...bars.map((c) => c.total));
const legend = html`<div class="rankbars">${bars.map((c) => {
  const m = byId.get(c.id);
  return html`<li class="rb ln-${m.layer}"><a class="rb-name" href="../lexicon/${m.id}/">${m.name}</a><span class="rb-track" aria-hidden="true"><i class="rb-strong" style="--w:${((c.sourced + c.strong) / max) * 100}%"></i><i class="rb-mid" style="--w:${(c.mid / max) * 100}%"></i></span><span class="rb-n">${c.total}<small>${c.sourced + c.strong} 有出处或直接对应</small></span></li>`;
})}</div>`;

const mechChip = (id, extra = "") => {
  const m = byId.get(id);
  return html`<a class="chip ln-${m.layer} ${extra}" href="../lexicon/${id}/"><i class="dot"></i>${m.name}</a>`;
};

const gameItem = (g) => {
  const main = g.uses.filter((u) => u.strength !== "weak");
  const weak = g.uses.filter((u) => u.strength === "weak");
  const shown = main.slice(0, 8);
  const search = [g.name, g.nameZh, ...(g.tags ?? []), ...(g.genres ?? [])].join(" ").toLowerCase();
  return html`<li class="gitem" id="app-${g.appId}" data-search="${search}" data-m="${g.uses.map((u) => u.id).join(" ")}" data-lists="${[g.topSellers ? "top" : "", g.mostPlayed ? "play" : ""].join(" ").trim()}">
    <details${main.length === 0 ? raw(" open") : ""}>
      <summary>
        <span class="ranks">${ranks(g).map((r) => html`<span class="rank${r.startsWith("畅玩") ? " rank--play" : ""}${KIND[g.type] === r ? " rank--kind" : ""}">${r}</span>`)}</span>
        <span class="gname">${title(g)}${g.nameZh && g.nameZh !== g.name ? html`<small>${g.name}</small>` : ""}</span>
        <span class="gmodes">${modes(g).join(" · ")}${g.peakToday ? html` · 今日峰值 ${g.peakToday.toLocaleString("en-US")}` : ""}</span>
        <span class="gchips">${shown.length ? shown.map((u) => mechChip(u.id, `is-${u.strength}`)) : html`<span class="gempty">从标签和简介里认不出词库里的机制</span>`}${main.length > shown.length ? html`<span class="gmore">+${main.length - shown.length}</span>` : ""}</span>
      </summary>
      <div class="gbody">
        <p class="gdesc">${g.description ? html`“${short(g.description, 150)}” ` : ""}<a class="ext" href="${storeUrl(g)}" target="_blank" rel="noopener noreferrer">Steam 商店页${""}</a>${g.releaseDate ? html` · ${g.releaseDate}` : ""}${g.price ? html` · ${g.price}` : ""}</p>
        ${main.length ? html`<h4 class="gh">用到的机制</h4><dl class="gbasis">${main.map((u) => html`<div class="gb gb--${u.strength}"><dt>${mechChip(u.id)}</dt><dd><b>${STRENGTHS[u.strength].label}</b> · ${u.basis.join("；")}${u.source ? html`<a class="ext gsrc" href="${u.source.url}" target="_blank" rel="noopener noreferrer">出处：${u.source.label}</a><q class="gquote">${u.source.quote}</q>` : ""}</dd></div>`)}</dl>` : ""}
        ${weak.length ? html`<h4 class="gh">可能相关</h4><p class="gweak">${weak.map((u) => mechChip(u.id, "is-weak"))}</p>` : ""}
        ${(g.tags ?? []).length ? html`<p class="gtags"><span>Steam 标签</span>${g.tags.slice(0, 10).join("、")}</p>` : html`<p class="gtags"><span>Steam 标签</span>没有取到（可能有年龄确认页）</p>`}
      </div>
    </details>
  </li>`;
};

const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">榜单</p>
    <h1 class="display2">Steam 榜单上的游戏，用了哪些机制</h1>
    <p class="lead">畅销榜和畅玩榜各取前 100，去掉重复后一共 ${ordered.length + chartTools.length} 项，其中 ${chartTools.length} 项是实用工具，不分析机制。每一项下面列出它用到的机制，以及这个判断是怎么来的。</p>
    <p class="doc-status">${draftTag()}<span>机制匹配是按 Steam 公开的类型标签和商店简介做的推断，没有逐款试玩确认。四种强度：「有出处」${byStrength.sourced} 条（按公开资料补充，带出处），「直接对应」${byStrength.strong} 条，「类型常见」${byStrength.mid} 条，「可能相关」${byStrength.weak} 条。</span></p>
    <dl class="chart-meta">
      <div><dt>快照日期</dt><dd>${chartCaptured()}</dd></div>
      <div><dt>畅销榜</dt><dd><a class="ext" href="https://store.steampowered.com/charts/topselling" target="_blank" rel="noopener noreferrer">Steam 畅销榜前 100</a>，按销量</dd></div>
      <div><dt>畅玩榜</dt><dd><a class="ext" href="https://store.steampowered.com/charts/mostplayed" target="_blank" rel="noopener noreferrer">Steam 畅玩榜前 100</a>，按当前在线人数</dd></div>
      <div><dt>两张榜都在</dt><dd>${both} 款</dd></div>
      ${chartTools.length ? html`<div class="chart-meta-wide"><dt>实用工具</dt><dd>${chartTools.map((g) => g.name).join("、")}，Steam 把它们也排进了榜</dd></div>` : ""}
    </dl>
    ${platformTabs("steam", 1)}
  </div></section>

  <section class="section">
    <div class="wrap">
      ${sectionHead("看整体", "最常见的机制", "数的是「有出处」「直接对应」加「类型常见」的次数。深色是有出处或直接对应，浅色是类型常见。")}
      <div class="panel panel--pad">${legend}<p class="footnote">只看 Steam 这两张榜，不代表全部游戏；主机和手机平台不在里面。</p></div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${sectionHead("看细节", "逐款看", "点开一行，能看到每个机制的判断依据。")}
    <div class="toolbar">
      <label class="search"><input id="cq" type="search" placeholder="搜游戏名或标签" autocomplete="off" aria-label="搜索游戏"></label>
      <label class="select-wrap"><span class="visually-hidden">按机制筛选</span><select id="cm" aria-label="按机制筛选"><option value="">全部机制</option>${counts.map((c) => html`<option value="${c.id}">${byId.get(c.id).name}（${c.total}）</option>`)}</select></label>
      <div class="seg" role="group" aria-label="按榜单筛选" id="clist">
        <button class="seg-btn is-on" type="button" data-list="">全部</button>
        <button class="seg-btn" type="button" data-list="top">畅销榜</button>
        <button class="seg-btn" type="button" data-list="play">畅玩榜</button>
        <button class="seg-btn" type="button" data-list="top play">两张都在</button>
      </div>
    </div>
    <p class="result-count" id="ccount" aria-live="polite">显示 ${ordered.length} 个，一共 ${ordered.length} 个</p>
    <ol class="glist" id="glist">${ordered.map(gameItem)}</ol>
      <p class="empty" id="cempty" hidden>没有匹配的游戏。</p>
    </div>
  </section>`;

export function chartsPage() {
  return page({ depth: 1, title: "榜单", description: `Steam 畅销榜和畅玩榜各前 100，共 ${ordered.length} 款游戏，每款列出它用到的机制和判断依据。`, active: "charts", body, scripts: ["charts.js"] });
}
// ---------------------------------------------------------------- other platforms
const pChip = (id, extra = "") => {
  const m = byId.get(id);
  return html`<a class="chip ln-${m.layer} ${extra}" href="../../lexicon/${id}/"><i class="dot"></i>${m.name}</a>`;
};

function platformLegend(games) {
  const bars = mechanicCounts(games).slice(0, 14);
  const max = Math.max(1, ...bars.map((c) => c.total));
  return html`<div class="rankbars">${bars.map((c) => {
    const m = byId.get(c.id);
    return html`<li class="rb ln-${m.layer}"><a class="rb-name" href="../../lexicon/${m.id}/">${m.name}</a><span class="rb-track" aria-hidden="true"><i class="rb-strong" style="--w:${((c.sourced + c.strong) / max) * 100}%"></i><i class="rb-mid" style="--w:${(c.mid / max) * 100}%"></i></span><span class="rb-n">${c.total}<small>${c.sourced + c.strong} 有出处或直接对应</small></span></li>`;
  })}</div>`;
}

function platformItem(p, g) {
  const main = g.uses.filter((u) => u.strength !== "weak");
  const weak = g.uses.filter((u) => u.strength === "weak");
  const shown = main.slice(0, 8);
  const tags = [...new Set([...(g.tags ?? []), ...(g.genres ?? [])])].filter(Boolean);
  const search = [g.name, g.developer, g.description, ...tags].filter(Boolean).join(" ").toLowerCase();
  const rankChips = p.lists.filter((l) => g.lists[l.id]).map((l) => html`<span class="rank${SHORT[l.id] === "免费" || SHORT[l.id] === "付费" ? "" : " rank--play"}">${SHORT[l.id] ?? l.label} #${g.lists[l.id]}</span>`);
  const listIds = p.lists.filter((l) => g.lists[l.id]).map((l) => l.id).join(" ");
  return html`<li class="gitem" id="app-${g.id}" data-search="${search}" data-m="${g.uses.map((u) => u.id).join(" ")}" data-lists="${listIds}">
    <details${main.length === 0 ? raw(" open") : ""}>
      <summary>
        <span class="ranks">${rankChips}</span>
        <span class="gname">${g.name}${g.developer ? html`<small>${g.developer}</small>` : ""}</span>
        <span class="gmodes">${tags.slice(0, 3).join(" · ")}</span>
        <span class="gchips">${shown.length ? shown.map((u) => pChip(u.id, `is-${u.strength}`)) : html`<span class="gempty">从标签和简介里认不出词库里的机制</span>`}${main.length > shown.length ? html`<span class="gmore">+${main.length - shown.length}</span>` : ""}</span>
      </summary>
      <div class="gbody">
        ${g.description || g.url ? html`<p class="gdesc">${g.description ? html`“${short(g.description, 150)}” ` : ""}${g.url ? html`<a class="ext" href="${g.url}" target="_blank" rel="noopener noreferrer">商店页</a>` : ""}</p>` : ""}
        ${main.length ? html`<h4 class="gh">用到的机制</h4><dl class="gbasis">${main.map((u) => html`<div class="gb gb--${u.strength}"><dt>${pChip(u.id)}</dt><dd><b>${STRENGTHS[u.strength].label}</b> · ${u.basis.join("；")}</dd></div>`)}</dl>` : ""}
        ${weak.length ? html`<h4 class="gh">可能相关</h4><p class="gweak">${weak.map((u) => pChip(u.id, "is-weak"))}</p>` : ""}
        ${tags.length ? html`<p class="gtags"><span>商店标签</span>${tags.join("、")}</p>` : ""}
      </div>
    </details>
  </li>`;
}

export function platformPage(p) {
  const ordered = platformSorted(p);
  const counts = mechanicCounts(ordered);
  const byStrength = platformStrength(p);
  const both = p.lists.length >= 2 ? ordered.filter((g) => p.lists.every((l) => g.lists[l.id])).length : 0;
  const listCounts = p.lists.map((l) => `${l.label} ${ordered.filter((g) => g.lists[l.id]).length} 款`).join("，");
  const body = html`
  <section class="page-head"><div class="wrap">
    <p class="eyebrow">榜单 · ${p.name}（${p.region}）</p>
    <h1 class="display2">${p.name}${/^[A-Za-z]/.test(p.name) ? " " : ""}榜单上的游戏，用了哪些机制</h1>
    <p class="lead">${listCounts}，合并去重后一共 ${ordered.length} 款。每一款下面列出它用到的机制，以及这个判断是怎么来的。</p>
    <p class="doc-status">${draftTag()}<span>机制匹配是按商店公开的标签和简介做的推断，没有逐款试玩确认。四种强度：「有出处」${byStrength.sourced} 条，「直接对应」${byStrength.strong} 条，「类型常见」${byStrength.mid} 条，「可能相关」${byStrength.weak} 条。</span></p>
    <dl class="chart-meta">
      <div><dt>快照日期</dt><dd>${p.source.capturedAt || "—"}</dd></div>
      <div><dt>来源</dt><dd><a class="ext" href="${p.source.url}" target="_blank" rel="noopener noreferrer">${p.source.name}</a></dd></div>
      ${p.lists.length >= 2 ? html`<div><dt>几张榜都在</dt><dd>${both} 款</dd></div>` : ""}
      <div class="chart-meta-wide"><dt>说明</dt><dd>${p.source.note}</dd></div>
    </dl>
    ${platformTabs(p.id, 2)}
  </div></section>

  <section class="section">
    <div class="wrap">
      ${sectionHead("看整体", "最常见的机制", "数的是「有出处」「直接对应」加「类型常见」的次数。深色是有出处或直接对应，浅色是类型常见。")}
      <div class="panel panel--pad">${platformLegend(ordered)}<p class="footnote">只看 ${p.name} 的榜单；其他平台见上方标签。</p></div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${sectionHead("看细节", "逐款看", "点开一行，能看到每个机制的判断依据。")}
      <div class="toolbar">
        <label class="search"><input id="cq" type="search" placeholder="搜游戏名或标签" autocomplete="off" aria-label="搜索游戏"></label>
        <label class="select-wrap"><span class="visually-hidden">按机制筛选</span><select id="cm" aria-label="按机制筛选"><option value="">全部机制</option>${counts.map((c) => html`<option value="${c.id}">${byId.get(c.id).name}（${c.total}）</option>`)}</select></label>
        <div class="seg" role="group" aria-label="按榜单筛选" id="clist">
          <button class="seg-btn is-on" type="button" data-list="">全部</button>
          ${p.lists.map((l) => html`<button class="seg-btn" type="button" data-list="${l.id}">${SHORT[l.id] ?? l.label}</button>`)}
          ${p.lists.length >= 2 ? html`<button class="seg-btn" type="button" data-list="${p.lists.map((l) => l.id).join(" ")}">都在</button>` : ""}
        </div>
      </div>
      <p class="result-count" id="ccount" aria-live="polite">显示 ${ordered.length} 个，一共 ${ordered.length} 个</p>
      <ol class="glist" id="glist">${ordered.map((g) => platformItem(p, g))}</ol>
      <p class="empty" id="cempty" hidden>没有匹配的游戏。</p>
    </div>
  </section>`;
  return page({ depth: 2, title: `${p.name}榜单`, description: `${p.name}（${p.region}）榜单上的 ${ordered.length} 款游戏，每款列出它用到的机制和判断依据。`, active: "charts", body, scripts: ["charts.js"] });
}

