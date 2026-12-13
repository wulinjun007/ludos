// Small shared components.
import { html } from "./html.mjs";
import { statusOf } from "./data.mjs";

export { statusOf };

export const tag = (tone, label) => html`<span class="tag tag--${tone}">${label}</span>`;

/** Status chip for one claim string. */
export const vtag = (kind, mechanicId, idx = 0) => {
  const st = statusOf(kind, mechanicId, idx);
  return html`<span class="tag tag--${st.tone}" title="${st.evidence ? `核验依据：${st.evidence}` : "尚无核验记录"}">${st.label}</span>`;
};

export const DRAFT = "AI 起草 · 未评审";
export const draftTag = () => html`<span class="tag tag--draft" title="这段内容由 AI 起草，尚未经过人工评审。">${DRAFT}</span>`;

/** One-line notice used above AI-drafted sections. */
export const draftNote = (what = "以下内容") =>
  html`<p class="notice">${draftTag()} ${what}由 AI 起草，未经人工评审，也没有实测依据。把它当作待验证的假设，而不是结论。</p>`;

export const sectionHead = (eyebrow, title, lead) =>
  html`<header class="section-head"><p class="eyebrow">${eyebrow}</p><h2 class="display2">${title}</h2>${lead ? html`<p class="lead">${lead}</p>` : ""}</header>`;

export const extLink = (href, text) => html`<a class="ext" href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

export const codeBlock = (src) => html`<pre class="code"><code>${src}</code></pre>`;

export const layerBadge = (layerId) => html`<span class="layer-badge ln-${layerId}">${layerId}</span>`;
