// SVG / HTML visualisations, all generated from the data at build time.
import { html } from "./html.mjs";
import { mechanics, layers, byId, layerOf, neighbors, synergyPairs, conflictPairs, lineage } from "./data.mjs";

const f = (n) => Math.round(n * 10) / 10;
const humanize = (s) =>
  String(s)
    .replace(/\s*->\s*/g, " → ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ");

/** Splits a name onto two lines at a natural break instead of cutting it off with an ellipsis. */
const wrapLabel = (name, max = 8) => {
  if (name.length <= max) return [name];
  const slash = name.indexOf(" / ");
  let cut = slash >= 0 && slash <= max ? slash + 3 : -1;
  if (cut < 0) {
    const joins = ["与", "和", "的", "、"].map((c) => name.indexOf(c)).filter((i) => i > 2 && i <= max);
    cut = joins.length ? joins[0] + 1 : max;
  }
  return [name.slice(0, cut).trim(), name.slice(cut).trim()];
};
const svgLabel = (name, x, y, anchor, cls = "") => {
  const lines = wrapLabel(name);
  return lines.length === 1
    ? html`<text class="${cls}" x="${f(x)}" y="${f(y + 4.5)}" text-anchor="${anchor}">${lines[0]}</text>`
    : html`<text class="${cls}" x="${f(x)}" text-anchor="${anchor}"><tspan x="${f(x)}" y="${f(y - 3.5)}">${lines[0]}</tspan><tspan x="${f(x)}" y="${f(y + 12.5)}">${lines[1]}</tspan></text>`;
};

/** Radial map: one ring per layer, synergy edges solid, conflict edges dashed. */
export function starMap({ size = 960, href = (id) => `lexicon/${id}/`, withEdges = true, variant = "" } = {}) {
  const c = size / 2;
  const r0 = size * 0.135;
  const r1 = size * 0.462;
  const pos = new Map();
  const rings = [];
  layers.forEach((L, li) => {
    const r = r0 + ((r1 - r0) * li) / (layers.length - 1);
    const n = L.mechanics.length;
    // Nodes are spaced so every ring has a gap centred on the ray pointing left, where its label sits.
    const angles = L.mechanics.map((_, i) => Math.PI + Math.PI / n + (2 * Math.PI * i) / n);
    L.mechanics.forEach((m, i) => pos.set(m.id, [c + r * Math.cos(angles[i]), c + r * Math.sin(angles[i])]));
    rings.push({ r, label: L.id, lx: c - r, ly: c });
  });

  // Edges bow gently towards the centre so the resting map reads as a bundle rather than a hairball.
  const curve = (a, b) => {
    const [x1, y1] = pos.get(a);
    const [x2, y2] = pos.get(b);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return `M${f(x1)} ${f(y1)} Q${f(mx + (c - mx) * 0.24)} ${f(my + (c - my) * 0.24)} ${f(x2)} ${f(y2)}`;
  };
  const edges = [];
  if (withEdges) {
    for (const [a, b] of synergyPairs) edges.push(html`<path class="edge edge--syn" data-a="${a}" data-b="${b}" d="${curve(a, b)}"/>`);
    for (const [a, b] of conflictPairs) edges.push(html`<path class="edge edge--con" data-a="${a}" data-b="${b}" d="${curve(a, b)}"/>`);
  }

  const nodes = mechanics.map((m, i) => {
    const [x, y] = pos.get(m.id);
    return html`<a class="node ln-${m.layer}" href="${href(m.id)}" data-id="${m.id}" style="--i:${i}"><circle class="node-pulse" cx="${f(x)}" cy="${f(y)}" r="16"/><circle class="node-dot" cx="${f(x)}" cy="${f(y)}" r="7.5"/><title>${m.name} · ${m.layer} · ${m.category}</title></a>`;
  });

  return html`<div class="starmap-wrap${variant ? ` starmap-wrap--${variant}` : ""}"><svg class="starmap" viewBox="0 0 ${size} ${size}" role="img" aria-label="玩法星图：六个层级，${mechanics.length} 个机制。实线为协同，虚线为冲突。">
    ${rings.map((r) => html`<circle class="ring" cx="${c}" cy="${c}" r="${f(r.r)}"/><text class="ring-label" x="${f(r.lx)}" y="${f(r.ly)}" dominant-baseline="central">${r.label}</text>`)}
    <g class="edges">${edges}</g>
    <g class="nodes">${nodes}</g>
  </svg><div class="map-tip" aria-hidden="true"></div></div>`;
}

/** Every lineage entry as a dot on a year axis, stacked when several share a year. */
export function timeline({ width = 1000, href = (id) => `../lexicon/${id}/` } = {}) {
  const entries = lineage.filter((e) => Number.isFinite(e.year));
  const years = entries.map((e) => e.year);
  const y0 = Math.floor(Math.min(...years) / 10) * 10;
  const y1 = Math.ceil(Math.max(...years) / 10) * 10;
  const pad = 34;
  const x = (yr) => pad + ((yr - y0) / (y1 - y0)) * (width - pad * 2);
  const byYear = new Map();
  for (const e of entries) byYear.set(e.year, [...(byYear.get(e.year) ?? []), e]);
  const maxStack = Math.max(...[...byYear.values()].map((a) => a.length));
  const step = 15;
  const base = 46 + maxStack * step;
  const height = base + 40;

  const ticks = [];
  for (let yr = y0; yr <= y1; yr += 10) {
    ticks.push(html`<line class="tl-axis" x1="${f(x(yr))}" y1="${base}" x2="${f(x(yr))}" y2="${base + 6}"/><text class="tl-tick" x="${f(x(yr))}" y="${base + 24}">${yr}</text>`);
  }
  const dots = [...byYear.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([yr, list]) =>
      list
        .sort((a, b) => layerOf(byId.get(a.mechanicId)).id.localeCompare(layerOf(byId.get(b.mechanicId)).id))
        .map((e, i) => {
          const m = byId.get(e.mechanicId);
          return html`<a class="tl-dot ln-${m.layer}" href="${href(m.id)}" transform="translate(${f(x(yr))},${f(base - 8 - i * step)})"><circle r="5.5"/><title>${yr} · ${e.game} — ${m.name}</title></a>`;
        })
    );

  return html`<svg class="tl" viewBox="0 0 ${width} ${height}" role="img" aria-label="时间线：${entries.length} 条出现与演变记录，按年份排列。">${ticks}<line class="tl-axis tl-axis--base" x1="${pad}" y1="${base}" x2="${width - pad}" y2="${base}"/>${dots}</svg>`;
}

/** Neighbourhood of one mechanic: synergies on the left, conflicts on the right. */
export const EGO_LIMIT = 7;
export function egoGraph(m, { width = 720, href = (id) => `../${id}/` } = {}) {
  const nb = neighbors(m.id);
  const limit = EGO_LIMIT;
  const syn = [...nb.synergy].slice(0, limit);
  const con = [...nb.conflict].slice(0, limit);
  const rows = Math.max(syn.length, con.length, 1);
  const rowH = 36;
  const height = 56 + rows * rowH;
  const cy = height / 2;
  const cx = width / 2;
  const lx = width * 0.27;
  const rx = width * 0.73;
  const side = (ids, x, anchor, type) =>
    ids.map((id, i) => {
      const n = byId.get(id);
      const y = 56 + i * rowH;
      return html`<line class="ego-edge ego-edge--${type}" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/><a class="ego-node ln-${n.layer}" href="${href(id)}"><circle cx="${x}" cy="${y}" r="7"/>${svgLabel(n.name, x + (anchor === "end" ? -15 : 15), y, anchor)}<title>${n.name} · ${n.layer}</title></a>`;
    });
  return html`<svg class="ego" viewBox="0 0 ${width} ${height}" role="img" aria-label="${m.name} 的关系：左侧为协同，右侧为冲突。">
    <text class="ego-cap" x="${lx}" y="22" text-anchor="end">协同</text><text class="ego-cap" x="${rx}" y="22">冲突或张力</text>
    ${side(syn, lx, "end", "syn")}${side(con, rx, "start", "con")}
    <circle class="ego-center ln-${m.layer}" cx="${cx}" cy="${cy}" r="13"/>
    ${svgLabel(m.name, cx, cy + 30, "middle", "ego-cap ego-cap--name")}
    ${syn.length + con.length === 0 ? html`<text class="ego-cap" x="${cx}" y="${cy - 24}" text-anchor="middle">暂无关系标注</text>` : ""}
  </svg>`;
}

/** Six stacked slabs, L0 at the bottom. */
export function layerStack() {
  const slabs = [...layers].reverse().map((L, i) => {
    const y = 52 + i * 38;
    const ox = (layers.length - 1 - i) * 18;
    return html`<g class="slab ln-${L.id}"><polygon points="${70 + ox},${y} ${330 + ox},${y} ${362 + ox},${y + 24} ${102 + ox},${y + 24}"/><text x="${116 + ox}" y="${y + 17}">${L.id}</text></g>`;
  });
  return html`<svg class="stack" viewBox="0 0 440 300" role="img" aria-label="六个层级，从下到上：${layers.map((L) => `${L.id} ${L.name}`).join("，")}。">${slabs}</svg>`;
}

/** Turns "A -> B -> [cond? yes : no]" into a left-to-right flow. A ";" separates independent rows. */
export function stateFlow(spec) {
  if (!spec) return html``;
  const row = (line) =>
    html`<div class="flow">${String(line)
      .split("->")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((t, i) => {
        const bracket = t.match(/^\[(.+)\]$/);
        let node;
        if (bracket) {
          const inner = bracket[1];
          const colon = inner.indexOf(":");
          if (colon >= 0) {
            const yes = inner.slice(0, colon).trim();
            const q = yes.indexOf("?");
            node = q >= 0 ? { kind: "branch", cond: yes.slice(0, q).trim(), yes: yes.slice(q + 1).trim(), no: inner.slice(colon + 1).trim() } : { kind: "alt", options: [yes, inner.slice(colon + 1).trim()] };
          } else {
            const parts = inner.split("|").map((s) => s.trim());
            const first = parts[0];
            const q = first.indexOf("?");
            node = q >= 0 ? { kind: "branch", cond: first.slice(0, q).trim(), yes: first.slice(q + 1).trim(), no: parts[1] ?? "" } : { kind: "alt", options: parts };
          }
        } else node = { kind: "state", label: humanize(t) };
        return { node, first: i === 0 };
      })
      .map(
        ({ node, first }) => html`${first ? "" : html`<span class="flow-arrow" aria-hidden="true">→</span>`}${
          node.kind === "state"
            ? html`<span class="flow-node">${node.label}</span>`
            : node.kind === "branch"
            ? html`<span class="flow-node flow-node--branch"><span class="flow-cond">当 ${humanize(node.cond)}</span><span class="flow-opt"><b class="flow-yn">是</b>${humanize(node.yes)}</span>${node.no ? html`<span class="flow-opt flow-opt--no"><b class="flow-yn">否</b>${humanize(node.no)}</span>` : ""}</span>`
            : html`<span class="flow-node flow-node--branch"><span class="flow-cond">分支</span>${node.options.map((o) => html`<span class="flow-opt">${humanize(o)}</span>`)}</span>`
        }`
      )}</div>`;
  return String(spec)
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(row);
}

/**
 * "A -> B(Type) <-> C" as a wrapping chain of labelled boxes. It is drafting shorthand for a chain of
 * causes and conversions, not a formal Machinations diagram, and the page says so.
 */
export function resourceFlow(spec) {
  if (!spec) return html``;
  const parts = String(spec)
    .replace(/^Machinations:\s*/i, "")
    .split(/\s*(<->|->)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  return html`<div class="flow flow--res">${parts.map((part) => {
    if (part === "->" || part === "<->") return html`<span class="flow-arrow" aria-hidden="true">${part === "<->" ? "↔" : "→"}</span>`;
    const m = part.match(/^([^()]+?)\((.+)\)(.*)$/);
    const label = humanize(m ? m[1] : part);
    return html`<span class="flow-node flow-node--res"><span>${label}${m && m[3].trim() ? html` <span class="flow-tail">${humanize(m[3])}</span>` : ""}</span>${m ? html`<span class="flow-opt">${humanize(m[2])}</span>` : ""}</span>`;
  })}</div>`;
}
