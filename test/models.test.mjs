import test from "node:test";
import assert from "node:assert/strict";
import {
  mulberry32, runIndependent, runTwoRoll, runPrd, runSoftPity, prdConstant, prdMean, twoRollActual,
  softPityProb, DEFAULT_PITY, summarize, survival, quantile, normalCdf, hitProbability
} from "../src/lib/models.mjs";

test("seeded generator is reproducible", () => {
  const a = mulberry32(42);
  const b = mulberry32(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test("PRD constant makes the long-run mean equal 1/p", () => {
  for (const p of [0.05, 0.15, 0.25, 0.5]) {
    const C = prdConstant(p);
    assert.ok(Math.abs(prdMean(C) - 1 / p) < 1e-6, `analytic mean for p=${p}`);
    const s = summarize(runPrd(C, 200000, mulberry32(7)));
    assert.ok(Math.abs(s.mean - 1 / p) < 0.05 / p, `simulated mean for p=${p}: ${s.mean}`);
  }
});

test("PRD bounds the worst dry streak at ceil(1/C) - 1", () => {
  const p = 0.25;
  const C = prdConstant(p);
  const cap = Math.ceil(1 / C);
  const s = summarize(runPrd(C, 100000, mulberry32(3)));
  assert.ok(s.longestDry <= cap - 1);
  assert.ok(s.longestDry >= cap - 1, "with 100k trials the bound is reached");
});

test("two-roll simulation matches the closed form", () => {
  for (const d of [0.25, 0.5, 0.75, 0.9]) {
    const s = summarize(runTwoRoll(d, 200000, mulberry32(11)));
    assert.ok(Math.abs(1 / s.mean - twoRollActual(d)) < 0.004, `displayed ${d}: simulated ${1 / s.mean} vs ${twoRollActual(d)}`);
  }
});

test("independent model is geometric", () => {
  const p = 0.25;
  const s = summarize(runIndependent(p, 400000, mulberry32(5)));
  assert.ok(Math.abs(s.mean - 4) < 0.03);
  assert.ok(Math.abs(survival(runIndependent(p, 400000, mulberry32(6)), 5) - 0.75 ** 5) < 0.004);
});

test("soft pity is flat, then monotone, then guaranteed", () => {
  assert.equal(softPityProb(1), DEFAULT_PITY.base);
  assert.equal(softPityProb(DEFAULT_PITY.start - 1), DEFAULT_PITY.base);
  assert.ok(softPityProb(DEFAULT_PITY.start) > DEFAULT_PITY.base);
  for (let n = DEFAULT_PITY.start; n < DEFAULT_PITY.hard; n++) assert.ok(softPityProb(n + 1) > softPityProb(n));
  assert.equal(softPityProb(DEFAULT_PITY.hard), 1);
  const s = summarize(runSoftPity(DEFAULT_PITY, 100000, mulberry32(9)));
  assert.ok(s.longestDry <= DEFAULT_PITY.hard - 1);
});

test("a 100 ms buffer never lowers the hit probability and raises it for a narrow window", () => {
  const narrow = hitProbability(370, 50, 400, 433, 0);
  const buffered = hitProbability(370, 50, 400, 433, 100);
  assert.ok(buffered > narrow);
  assert.equal(hitProbability(370, 50, 400, 433, 0), hitProbability(370, 50, 400, 433, 0));
  assert.ok(hitProbability(370, 50, 400, 433, 100) <= 1 && narrow >= 0);
});

test("normal CDF is sane and quantiles interpolate", () => {
  assert.ok(Math.abs(normalCdf(0) - 0.5) < 1e-6, "the published approximation error is below 1.5e-7");
  assert.ok(normalCdf(1.96) > 0.974 && normalCdf(1.96) < 0.976);
  assert.equal(quantile([1, 2, 3, 4], 0.5), 2.5);
});
