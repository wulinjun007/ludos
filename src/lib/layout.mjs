// Page shell: document, navigation, footer.
import { html, raw } from "./html.mjs";
import { stats } from "./data.mjs";

export const NAV = [
  ["lexicon", "词库", "lexicon/"],
  ["charts", "榜单", "charts/"],
  ["graph", "星图", "graph/"],
  ["timeline", "时间线", "timeline/"],
  ["reactor", "反应堆", "reactor/"],
  ["labs", "实验室", "labs/"],
  ["resources", "资料库", "resources/"],
  ["method", "方法", "method/"]
];

const ICONS = {
  arrow: html`<path d="M5 12h14M13 6l6 6-6 6"/>`,
  out: html`<path d="M7 17 17 7M9 7h8v8"/>`,
  search: html`<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`,
  check: html`<path d="m5 12 4.5 4.5L19 7"/>`,
  copy: html`<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>`,
  play: html`<path d="M8 5.5v13l11-6.5z"/>`,
  sun: html`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
  moon: html`<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>`,
  info: html`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,
  play: html`<path d="M8 5.5 19 12 8 18.5z"/>`
};
export const icon = (name, cls = "") =>
  html`<svg class="ic ${cls}" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] ?? ""}</svg>`;

const brandMark = () =>
  html`<svg class="brand-mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">${[0, 1, 2, 3, 4, 5].map((i) => {
    const a = (2 * Math.PI * i) / 6 - Math.PI / 2;
    return html`<circle class="bm-${i}" cx="${(12 + 8 * Math.cos(a)).toFixed(2)}" cy="${(12 + 8 * Math.sin(a)).toFixed(2)}" r="3.1"/>`;
  })}</svg>`;

const nav = (r, active) => html`<header class="nav" id="site-menu"><div class="nav-inner">
  <a class="brand" href="${r}" aria-label="LUDOS 首页">${brandMark()}<span>LUDOS</span></a>
  <nav class="nav-links" id="nav-links" aria-label="主导航">${NAV.map(([id, label, href]) => html`<a href="${r}${href}"${active === id ? raw(' aria-current="page"') : ""}>${label}</a>`)}</nav>
  <button class="nav-menu" type="button" data-menu-toggle aria-expanded="false" aria-controls="nav-links">菜单</button>
  <button class="theme-toggle" type="button" data-theme-toggle aria-label="在深色和浅色之间切换">${icon("sun", "ic-sun")}${icon("moon", "ic-moon")}</button>
</div></header>`;

const footer = (r) => html`<footer class="footer">
  <div class="wrap footer-grid">
    <div class="footer-intro"><p class="footer-brand">${brandMark()}<span>LUDOS</span></p><p>游戏玩法知识库。内容目前是 AI 起草的初稿，还没有经过人工评审。每一条陈述都标着它可不可信。</p></div>
    <nav class="footer-col" aria-label="浏览"><p class="footer-h">浏览</p><a href="${r}lexicon/">词库</a><a href="${r}charts/">榜单</a><a href="${r}graph/">星图</a><a href="${r}timeline/">时间线</a></nav>
    <nav class="footer-col" aria-label="动手"><p class="footer-h">动手</p><a href="${r}reactor/">组合反应堆</a><a href="${r}labs/uncertainty/">不确定性实验室</a><a href="${r}labs/timing/">时机沙盒</a></nav>
    <nav class="footer-col" aria-label="依据"><p class="footer-h">依据</p><a href="${r}resources/">资料库</a><a href="${r}method/">方法与可信度</a><a href="${r}api/">JSON 接口</a><a href="${r}llms.txt">llms.txt</a></nav>
  </div>
  <div class="wrap footer-colophon"><p>静态生成。没有追踪脚本，没有 Cookie，不加载外部字体。词条页里的演讲视频，点了播放才从 YouTube 加载。${stats.mechanics} 个机制，构建于 ${BUILD_LABEL}。</p><p>六层结构和冲突规则是本站自己的编辑框架，不是业界标准。</p></div>
</footer>`;

/** Human-readable build date, set once by build.mjs before any page renders. */
export let BUILD_LABEL = "";
export const setBuildLabel = (label) => {
  BUILD_LABEL = label;
};

/**
 * @param {{depth?:number, title?:string, description:string, body:object, active?:string, scripts?:string[], head?:object, reveal?:boolean}} o
 * `reveal` opts a page into scroll-triggered entrances. Only the home page uses it; reading pages are simply there.
 */
export function page({ depth = 0, title = "", description, body, active = "", scripts = [], head = "", reveal = false }) {
  const r = "../".repeat(depth);
  const fullTitle = title ? `${title} · LUDOS` : "LUDOS · 游戏玩法知识库";
  return html`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f5f5f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0a0c10" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<link rel="icon" href="${r}assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${r}assets/site.css">
${raw('<script>try{var t=localStorage.getItem("ludos-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>')}
${head}
</head>
<body${reveal ? raw(' data-reveal="1"') : ""}>
<a class="skip" href="#main">跳到正文</a>
${nav(r, active)}
<main id="main">${body}</main>
${footer(r)}
<script type="module" src="${r}assets/app.js"></script>
${scripts.map((s) => html`<script type="module" src="${r}assets/${s}"></script>`)}
</body>
</html>`;
}
