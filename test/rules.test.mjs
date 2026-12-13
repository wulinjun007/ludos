import test from "node:test";
import assert from "node:assert/strict";
import { evaluateRules, ruleDefects } from "../src/lib/rules.mjs";
import { rules, mechanics, uncoveredByRules } from "../src/lib/data.mjs";

const known = new Set(mechanics.map((m) => m.id));
const fired = (ids) => evaluateRules(ids, rules, known).filter((r) => r.fired).map((r) => r.rule.id);

test("rules are structurally sound: known ids only, no id in two places within one rule", () => {
  assert.deepEqual(ruleDefects(rules, known), []);
});

test("a selection that satisfies nothing fires nothing", () => {
  assert.deepEqual(fired([]), []);
  assert.deepEqual(fired(["coyote-input-buffer", "kishotenketsu-level-arc"]), []);
});

test("each rule fires on its own preset and on nothing else", () => {
  for (const r of rules) {
    const preset = r.all.map((g) => g.any[0]);
    assert.deepEqual(fired(preset), [r.id], `preset for ${r.id}`);
  }
});

test("a relief mechanic switches the rule off", () => {
  assert.deepEqual(fired(["passive-regen", "corpse-run-tension"]), ["turtling-stalemate"]);
  assert.deepEqual(fired(["passive-regen", "corpse-run-tension", "push-forward-sustain"]), []);
});

test("the XCOM-like combination reports the randomness problem, not turtling", () => {
  assert.deepEqual(fired(["permadeath-run", "output-rng-crit", "fog-of-war-vision"]), ["post-decision-rng-stakes"]);
});

test("the GOATS-like composition reports sustain, not turtling", () => {
  assert.deepEqual(fired(["role-trinity-synergy", "passive-regen", "objective-zone-control", "pvp-zero-sum-duel"]), ["sustain-standoff"]);
});

test("the auction-house combination reports both economic risks", () => {
  assert.deepEqual(fired(["loot-tier-gacha", "free-market-auction", "meta-progression-unlock"]).sort(), ["loot-drought", "sinkless-growth"]);
});

test("time separation relieves the dual-channel rule", () => {
  assert.deepEqual(fired(["parry-deflection", "deckbuilding-cycle"]), ["dual-channel-overload"]);
  assert.deepEqual(fired(["parry-deflection", "deckbuilding-cycle", "tactical-time-dilation"]), []);
});

// Coverage gaps are declared on the reactor page instead of being closed with rules invented to hit a number.
const DECLARED_UNCOVERED = [
  "momentum-portal-conservation", "auto-fire-movement-focus", "chemistry-state-engine", "part-break-stagger", "elemental-gauge-reaction",
  "input-rng-draw", "fog-of-war-vision", "knowledge-gate-metroidbrainia", "asymmetric-social-deduction", "ability-gate-metroidvania",
  "kishotenketsu-level-arc", "sandbox-emergent-affordance", "nemesis-procedural-rivalry"
];

test("the mechanics no rule looks at are exactly the ones the site declares", () => {
  assert.deepEqual(uncoveredByRules().map((m) => m.id), DECLARED_UNCOVERED);
});
