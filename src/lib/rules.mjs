// Heuristic conflict engine. Shared by the build (tests, llms output) and the browser (reactor.js).
// A rule fires when every group in `all` has at least one selected mechanic and
// nothing in `none` is selected.

export function evaluateRules(selected, rules, knownIds) {
  const chosen = new Set([...selected].filter((id) => knownIds.has(id)));
  const results = [];
  for (const rule of rules) {
    const groups = rule.all.map((g) => ({ ...g, hits: g.any.filter((id) => chosen.has(id)) }));
    const relief = rule.none.any.filter((id) => chosen.has(id));
    results.push({ rule, groups, relief, fired: groups.every((g) => g.hits.length > 0) && relief.length === 0 });
  }
  return results;
}

export const firedRules = (selected, rules, knownIds) =>
  evaluateRules(selected, rules, knownIds).filter((r) => r.fired);

// Structural checks used by the test-suite.
export function ruleDefects(rules, knownIds) {
  const defects = [];
  for (const rule of rules) {
    const seen = new Map();
    const check = (id, where) => {
      if (!knownIds.has(id)) defects.push(`${rule.id}: unknown mechanic "${id}" in ${where}`);
      if (seen.has(id)) defects.push(`${rule.id}: "${id}" appears in both ${seen.get(id)} and ${where}`);
      seen.set(id, where);
    };
    rule.all.forEach((g, i) => g.any.forEach((id) => check(id, `group "${g.key}"`)));
    rule.none.any.forEach((id) => check(id, "none"));
  }
  return defects;
}
