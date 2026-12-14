import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LAYERS, SYSTEMIC_CONFLICT_RULES, MENTAL_MODELS, PROJECT_RISKS } from "../../data/schema.mjs";
import { MECHANICS_L0_L1 } from "../../data/mechanics-l0-l1.mjs";
import { MECHANICS_L2_L3 } from "../../data/mechanics-l2-l3.mjs";
import { MECHANICS_L4_L5 } from "../../data/mechanics-l4-l5.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const readJson = (rel, fallback) => {
  try {
    return JSON.parse(readFileSync(join(root, rel), "utf8"));
  } catch {
    return fallback;
  }
};

const authored = [...MECHANICS_L0_L1, ...MECHANICS_L2_L3, ...MECHANICS_L4_L5];
const layerIndex = new Map(LAYERS.map((l, i) => [l.id, i]));

/** Mechanics in display order: by layer, then authoring order. */
export const mechanics = authored
  .map((m, i) => ({ ...m, _n: i }))
  .sort((a, b) => layerIndex.get(a.layer) - layerIndex.get(b.layer) || a._n - b._n);

export const byId = new Map(mechanics.map((m) => [m.id, m]));
export const layers = LAYERS.map((l) => ({ ...l, mechanics: mechanics.filter((m) => m.layer === l.id) }));
export const layerOf = (m) => LAYERS.find((l) => l.id === m.layer);

export const rules = SYSTEMIC_CONFLICT_RULES;

/** Mechanics that no rule ever looks at. Shown on the site rather than papered over with rules written to hit a coverage number. */
export const uncoveredByRules = () => {
  const referenced = new Set(rules.flatMap((r) => [...r.all.flatMap((g) => g.any), ...r.none.any]));
  return mechanics.filter((m) => !referenced.has(m.id));
};
export const mentalModels = MENTAL_MODELS;
export const projectRisks = PROJECT_RISKS;

// Verification verdicts, talks and resources are produced by scripts/ and read in at build time.
export const verification = readJson("data/verification.json", { rows: {} });
export const talks = readJson("data/talks.json", { talks: [] });
export const charts = readJson("data/charts.json", { games: [] });
export const chartOverrides = readJson("data/chart-overrides.json", { drop: {}, add: [] });
export const platformCharts = readJson("data/charts-platforms.json", { platforms: [] });
export const resources = readJson("data/resources.json", { github: [], web: [], design: [] });

export const VERDICTS = {
  confirmed: { label: "已核验", tone: "ok" },
  corrected: { label: "已更正", tone: "warn" },
  partial: { label: "部分核实", tone: "warn" },
  wrong: { label: "有误", tone: "bad" },
  "not-found": { label: "未找到出处", tone: "muted" },
  unverifiable: { label: "无法核验", tone: "muted" }
};
const PENDING = { key: "pending", label: "未核验", tone: "muted" };

export const vstat = (kind, mechanicId, idx = 0) => verification.rows[`${kind}:${mechanicId}:${idx}`] ?? null;

/** Display status for one claim string. Anything without a verdict is "未核验". */
export function statusOf(kind, mechanicId, idx = 0) {
  const v = vstat(kind, mechanicId, idx);
  if (!v) return PENDING;
  return { key: v.verdict, ...(VERDICTS[v.verdict] ?? VERDICTS.unverifiable), evidence: v.evidence ?? "", correction: v.correction ?? "" };
}

// Symmetrised relations for ego graphs and neighbour lists.
const rel = new Map();
const link = (a, b, type) => {
  if (!byId.has(a) || !byId.has(b)) return;
  if (!rel.has(a)) rel.set(a, { synergy: new Set(), conflict: new Set() });
  rel.get(a)[type].add(b);
};
for (const m of mechanics) {
  for (const t of m.synergies ?? []) { link(m.id, t, "synergy"); link(t, m.id, "synergy"); }
  for (const t of m.conflicts ?? []) { link(m.id, t, "conflict"); link(t, m.id, "conflict"); }
}
export const neighbors = (id) => rel.get(id) ?? { synergy: new Set(), conflict: new Set() };

function uniquePairs(field) {
  const pairs = [];
  const seen = new Set();
  for (const m of mechanics) {
    for (const t of m[field] ?? []) {
      if (!byId.has(t) || t === m.id) continue;
      const key = [m.id, t].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push([m.id, t]);
    }
  }
  return pairs;
}
export const synergyPairs = uniquePairs("synergies");
export const conflictPairs = uniquePairs("conflicts");

/** Year to plot for a lineage row: the corrected one when verification gave a single clean year. */
export function effectiveYear(statedYear, mechanicId, idx) {
  const st = statusOf("lineage", mechanicId, idx);
  const y = st.key === "corrected" ? /^\s*(\d{4})/.exec(st.correction ?? "") : null;
  return y ? +y[1] : statedYear;
}

/** Every lineage row with its verification state attached. `year` is the year to plot. */
export const lineage = mechanics
  .flatMap((m) =>
    (m.lineage ?? []).map((l, idx) => {
      const st = statusOf("lineage", m.id, idx);
      return { ...l, mechanicId: m.id, idx, statedYear: l.year, year: effectiveYear(l.year, m.id, idx), status: st.key, correction: st.correction };
    })
  )
  .sort((a, b) => a.year - b.year || a.game.localeCompare(b.game));

/** Games mentioned in lineage, deduplicated by exact title. */
export const games = (() => {
  const map = new Map();
  for (const e of lineage) {
    const key = e.game.toLowerCase();
    if (!map.has(key)) map.set(key, { game: e.game, year: e.year, entries: [] });
    map.get(key).entries.push(e);
  }
  return [...map.values()].sort((a, b) => a.game.localeCompare(b.game));
})();

function verificationSummary() {
  const out = {};
  for (const [key, v] of Object.entries(verification.rows)) {
    const kind = key.split(":")[0];
    out[kind] ??= { total: 0 };
    out[kind].total += 1;
    out[kind][v.verdict] = (out[kind][v.verdict] ?? 0) + 1;
  }
  return out;
}

export const stats = {
  mechanics: mechanics.length,
  layers: layers.length,
  lineage: lineage.length,
  games: games.length,
  sources: mechanics.reduce((s, m) => s + (m.primarySources?.length ?? 0), 0),
  synergyPairs: synergyPairs.length,
  conflictPairs: conflictPairs.length,
  parameters: mechanics.reduce((s, m) => s + (m.parameters?.length ?? 0), 0),
  verification: verificationSummary(),
  /** No human has reviewed any entry yet. This number must not be derived from AI self-assessment. */
  humanReviewed: 0,
  talks: talks.talks.length,
  resources: (resources.github?.length ?? 0) + (resources.web?.length ?? 0) + (resources.design?.length ?? 0)
};

export const talksFor = (mechanicId) => talks.talks.filter((t) => (t.mechanicIds ?? []).includes(mechanicId));
