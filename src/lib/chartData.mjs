// Joins the chart snapshots with the mechanic-attribution heuristic: the Steam charts
// (data/charts.json) and the other platforms (data/charts-platforms.json).
import { charts, byId, platformCharts } from "./data.mjs";
import { attributeGame, mechanicCounts, isTool } from "./attributions.mjs";

export { mechanicCounts };
export const STRENGTH_ORDER = ["sourced", "strong", "mid", "weak"];

/** Store entries the charts rank but that are utilities rather than games; they get no mechanics. */
export const chartTools = charts.games.filter((g) => g.name && isTool(g));

/** Every distinct game on either Steam chart, with its inferred mechanics attached. */
export const chartGames = charts.games.filter((g) => g.name && !isTool(g)).map((g) => ({ ...g, uses: attributeGame(g) }));

/** Best position on either Steam chart; 999 means it is only on one list or neither. */
export const bestRank = (g) => Math.min(g.topSellers?.rank ?? 999, g.mostPlayed?.rank ?? 999);

/** Games that use a mechanic at `min` strength or better, best-ranked first. */
export function gamesUsing(mechanicId, min = "mid") {
  const allowed = STRENGTH_ORDER.slice(0, STRENGTH_ORDER.indexOf(min) + 1);
  return chartGames.filter((g) => g.uses.some((u) => u.id === mechanicId && allowed.includes(u.strength))).sort((a, b) => bestRank(a) - bestRank(b));
}

/** Strongest inference recorded for a mechanic on one game. */
export const strengthOf = (game, mechanicId) => game.uses.find((u) => u.id === mechanicId)?.strength ?? null;

export const chartCaptured = () => charts.source.capturedAt.slice(0, 10);
export const countsByStrength = () => {
  const out = { sourced: 0, strong: 0, mid: 0, weak: 0 };
  for (const g of chartGames) for (const u of g.uses) out[u.strength] += 1;
  return out;
};

// ------------------------------------------------------------------ other platforms
/** App Store (CN), Google Play (US), Douyin / WeChat mini games, Chinese Android stores. */
export const platforms = (platformCharts.platforms ?? []).map((p) => ({
  ...p,
  games: p.items.filter((g) => g.name).map((g) => ({ ...g, uses: attributeGame(g) }))
}));
export const platformById = new Map(platforms.map((p) => [p.id, p]));

/** Best rank on any of the platform's charts. */
export const platformBestRank = (p, g) => Math.min(999, ...p.lists.map((l) => g.lists[l.id] ?? 999));

export const platformSorted = (p) => [...p.games].sort((a, b) => platformBestRank(p, a) - platformBestRank(p, b) || a.name.localeCompare(b.name, "zh"));

export const platformStrength = (p) => {
  const out = { sourced: 0, strong: 0, mid: 0, weak: 0 };
  for (const g of p.games) for (const u of g.uses) out[u.strength] += 1;
  return out;
};

/** Which platforms have games using this mechanic (strong or mid or sourced), with counts. */
export function platformGamesUsing(mechanicId, min = "mid") {
  const allowed = STRENGTH_ORDER.slice(0, STRENGTH_ORDER.indexOf(min) + 1);
  return platforms
    .map((p) => ({ platform: p, count: p.games.filter((g) => g.uses.some((u) => u.id === mechanicId && allowed.includes(u.strength))).length }))
    .filter((x) => x.count > 0);
}

export { byId };
