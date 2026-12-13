// Probability models shared by the build (previews, tests) and the browser (labs).
// Everything here is plain, deterministic-given-a-seed simulation.

/** Small seeded PRNG so previews and tests are reproducible. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const maxPulls = 100000;

/** Independent draws with fixed probability p. Returns trials-to-first-success per trial (O(1) each). */
export function runIndependent(p, trials, rng) {
  const out = new Array(trials);
  const logQ = Math.log(1 - p);
  for (let i = 0; i < trials; i++) out[i] = Math.floor(Math.log(1 - rng()) / logQ) + 1;
  return out;
}

/** Two dice are rolled and averaged; a hit needs the average below the displayed chance. */
export function runTwoRoll(displayedP, trials, rng) {
  const out = new Array(trials);
  const x = displayedP * 100;
  for (let i = 0; i < trials; i++) {
    let n = 1;
    while ((rng() * 100 + rng() * 100) / 2 >= x && n < maxPulls) n++;
    out[i] = n;
  }
  return out;
}

/** Closed form of the two-roll model's real hit chance for a displayed chance. */
export function twoRollActual(displayedP) {
  const x = Math.min(1, Math.max(0, displayedP)) * 100;
  return x <= 50 ? (x * x) / 5000 : 1 - ((100 - x) ** 2) / 5000;
}

/** Expected pulls under PRD constant C, by summing the truncated series. */
export function prdMean(C) {
  let mean = 0;
  let survive = 1;
  for (let k = 1; k <= Math.ceil(1 / C); k++) {
    const p = Math.min(1, C * k);
    mean += k * p * survive;
    survive *= 1 - p;
  }
  return mean + survive * Math.ceil(1 / C);
}

/** Finds the PRD constant whose long-run mean equals 1/p. */
export function prdConstant(p) {
  let lo = 1e-6;
  let hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (prdMean(mid) > 1 / p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function runPrd(C, trials, rng) {
  const out = new Array(trials);
  const cap = Math.ceil(1 / C);
  for (let i = 0; i < trials; i++) {
    let n = 1;
    while (rng() >= Math.min(1, C * n) && n < cap) n++;
    out[i] = n;
  }
  return out;
}

export const DEFAULT_PITY = { base: 0.006, start: 74, step: 0.06, hard: 90 };

/** Chance of success on pull n under a flat-then-ramp-then-guaranteed curve. */
export function softPityProb(n, cfg = DEFAULT_PITY) {
  if (n >= cfg.hard) return 1;
  if (n < cfg.start) return cfg.base;
  return Math.min(1, cfg.base + (n - cfg.start + 1) * cfg.step);
}

export function runSoftPity(cfg = DEFAULT_PITY, trials, rng) {
  const out = new Array(trials);
  for (let i = 0; i < trials; i++) {
    let n = 1;
    while (rng() >= softPityProb(n, cfg) && n < cfg.hard) n++;
    out[i] = n;
  }
  return out;
}

/** Share of trials that needed more than k attempts. */
export function survival(samples, k) {
  let over = 0;
  for (const s of samples) if (s > k) over++;
  return over / samples.length;
}

export function summarize(samples) {
  let sum = 0;
  let longest = 0;
  for (const s of samples) {
    sum += s;
    if (s - 1 > longest) longest = s - 1;
  }
  return { mean: sum / samples.length, longestDry: longest };
}

export function quantile(sorted, q) {
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (i - lo);
}

// --- reaction-time model (lab 2) ---
export function normalCdf(x) {
  // Abramowitz & Stegun 7.1.26, |error| < 1.5e-7
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

/** P(reaction lands inside the window), with optional early-press buffer before it. */
export function hitProbability(mu, sigma, windowStartMs, windowEndMs, bufferMs = 0) {
  const z = (ms) => (ms - mu) / sigma;
  return Math.max(0, normalCdf(z(windowEndMs)) - normalCdf(z(windowStartMs - bufferMs)));
}
