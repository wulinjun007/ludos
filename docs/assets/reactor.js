// Combination reactor: picks mechanics, runs the heuristic rules, shows what would relieve each hit.
import { evaluateRules } from "./rules.js";

const data = JSON.parse(document.getElementById("rx-data").textContent);
const known = new Set(data.mechanics.map((m) => m.id));
const byId = new Map(data.mechanics.map((m) => [m.id, m]));
const SEV = { critical: "高风险", high: "中风险", medium: "低风险" };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const chip = (id) => {
  const m = byId.get(id);
  return `<a class="chip ln-${m.layer}" href="../lexicon/${id}/"><i class="dot"></i>${esc(m.name)}</a>`;
};

let selected = new Set(location.hash.slice(1).split(",").filter((id) => known.has(id)));
const short = (id) => { const n = byId.get(id).name; return n.length > 9 ? n.slice(0, 8) + "…" : n; };
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function render() {
  for (const b of document.querySelectorAll("[data-pick]")) b.setAttribute("aria-pressed", String(selected.has(b.dataset.pick)));
  history.replaceState(null, "", selected.size ? `#${[...selected].join(",")}` : location.pathname);

  const out = document.getElementById("rx-out");
  if (!selected.size) {
    out.innerHTML = `<div class="panel rx-empty"><p class="title2">还没有选任何机制。</p><p>从左边选几个，或者点一个示例。选好的组合会写进网址，可以直接分享。</p></div>`;
    return;
  }

  const results = evaluateRules(selected, data.rules, known);
  const fired = results.filter((r) => r.fired);

  const picked = [...selected].map(chip).join("");
  const cards = fired.length
    ? fired
        .map(
          (r, i) => `
      <article class="rx-card sev-${r.rule.severity}" style="animation-delay:${i * 60}ms">
        <div class="rx-head"><span class="tag tag--sev-${r.rule.severity}">${SEV[r.rule.severity]}</span><h2>${esc(r.rule.name)}</h2></div>
        <p class="rx-sum">${esc(r.rule.summary)}</p>
        <div>${r.groups.map((g) => `<div class="rx-cond"><span class="rx-cond-l">${esc(g.label)}</span><div class="chiprow">${g.hits.map(chip).join("")}</div></div>`).join("")}</div>
        <div class="rx-fix"><p class="rx-h">加上其中任何一个，这条就解除</p><div class="chiprow">${r.rule.none.any.map((id) => `<button class="pick ln-${byId.get(id).layer}" type="button" data-add="${id}">+ ${esc(byId.get(id).name)}</button>`).join("")}</div></div>
        <p class="rx-ex">相关案例（未核验）：${esc(r.rule.example)}</p>
      </article>`
        )
        .join("")
    : `<article class="rx-card"><p class="title2">这个组合没有命中任何一条规则。</p><p class="rx-sum">它检查了 ${data.rules.length} 类已知的坑，都没踩到。这只说明没踩到这几类，不说明设计一定成立。</p></article>`;

  const pairs = [];
  for (const a of selected) for (const b of data.links[a] ?? []) if (b !== a && selected.has(b) && a < b) pairs.push([a, b]);
  const syn = pairs.length
    ? `<div class="panel rx-empty" style="padding:24px"><p class="title2">其中 ${pairs.length} 对常一起出现</p><div class="chiprow">${pairs.slice(0, 10).map(([a, b]) => `<span class="chip">${esc(short(a))} + ${esc(short(b))}</span>`).join("")}</div><p class="footnote">完整的关系在<a href="../graph/">星图</a>里。</p></div>`
    : "";

  out.innerHTML = `
    <div class="rx-top"><p>已选 ${selected.size} 个</p><button class="pick" type="button" data-clear>全部清掉</button></div>
    <div class="chiprow">${picked}</div>
    ${cards}${syn}
    <p class="footnote">规则是人写的启发式，一共 ${data.rules.length} 条，没有用独立案例校准过。命中不代表一定出问题，只说明值得停下来看一眼。规则原文在<a href="../api/v1/rules.json">这里</a>。</p>`;
}
render();

document.addEventListener("click", (e) => {
  const pick = e.target.closest("[data-pick]");
  const preset = e.target.closest("[data-preset]");
  const add = e.target.closest("[data-add]");
  if (pick) {
    const id = pick.dataset.pick;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
  } else if (preset) {
    selected = new Set(data.presets.find((p) => p.id === preset.dataset.preset).ids);
    document.getElementById("rx-out").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  } else if (add) {
    selected.add(add.dataset.add);
  } else if (e.target.closest("[data-clear]")) {
    selected = new Set();
  } else return;
  render();
});
const rxq = document.getElementById("rx-q");
rxq.addEventListener("input", () => {
  const v = rxq.value.trim().toLowerCase();
  for (const b of document.querySelectorAll(".reactor-pick [data-pick]")) b.hidden = v !== "" && !b.dataset.search.includes(v);
});
