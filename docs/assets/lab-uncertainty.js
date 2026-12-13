// Lab 01 — four randomness models, simulated in the browser.
import { runIndependent, runTwoRoll, runPrd, runSoftPity, prdConstant, twoRollActual, softPityProb, survival, summarize, quantile } from "./models.js";

const $ = (id) => document.getElementById(id);
const MODELS = [
  ["独立随机", "L0", "每次都重新掷骰"],
  ["双骰取平均", "L1", "两颗骰子取平均再判定"],
  ["伪随机分布", "L2", "没触发的次数越多，下一次越容易触发"],
  ["软保底", "L3", "前段固定概率，之后递增，最后必出"]
];
const NAMES = MODELS.map((m) => m[0]);
const pct = (x, d = 2) => `${(x * 100).toFixed(d)}%`;

const cfg = () => ({ base: (+$("u-base").value || 0.6) / 100, start: Math.max(2, +$("u-start").value || 74), step: (+$("u-step").value || 6) / 100, hard: Math.max(3, +$("u-hard").value || 90) });

// Suffix-sum survival counts so the curve costs one pass per model.
function survivalCurve(samples, maxK) {
  const counts = new Float64Array(Math.min(maxK, 400) + 2);
  for (const s of samples) counts[Math.min(s, maxK + 1)] += 1;
  const out = new Float64Array(maxK + 1);
  let acc = 0;
  for (let k = maxK + 1; k >= 1; k--) {
    acc += counts[k];
    if (k <= maxK) out[k] = acc / samples.length;
  }
  return out;
}

function survivalChart(samples, hard) {
  const W = 560, H = 250, L = 62, R = 12, T = 12, B = 30;
  const maxK = Math.max(40, hard) + 4;
  const x = (k) => L + ((k - 1) / (maxK - 1)) * (W - L - R);
  const y = (p) => (p <= 0 ? H - B : T + (-Math.log10(Math.max(p, 1e-5)) / 5) * (H - T - B));
  const grid = [1, 1e-1, 1e-2, 1e-3, 1e-4, 1e-5].map((p) => `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}"/><text class="tick" x="${L - 8}" y="${y(p) + 4}" text-anchor="end">${pct(p, p < 0.01 ? 3 : p < 0.1 ? 1 : 0)}</text>`);
  const ticks = [1, 10, 20, 30, 40, 60, 80, 100].filter((k) => k <= maxK).map((k) => `<text class="tick" x="${x(k)}" y="${H - 10}" text-anchor="middle">${k}</text>`);
  const lines = NAMES.map((name, i) => {
    const curve = survivalCurve(samples[name], maxK);
    const pts = [];
    for (let k = 1; k <= maxK; k += 1) pts.push(`${x(k).toFixed(1)},${y(curve[k]).toFixed(1)}`);
    return `<polyline class="line ln-${MODELS[i][1]}" points="${pts.join(" ")}"/>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="四种模型的连续未触发概率曲线">${grid}${ticks}${lines}<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/></svg>
    <div class="legend-inline">${MODELS.map((m) => `<span class="ln-${m[1]}"><i></i>${m[0]}</span>`).join("")}</div>
    <p class="chart-cap">横轴是连续多少次没有触发。</p>`;
}

function twoRollChart(displayedP) {
  const W = 560, H = 230, L = 46, R = 12, T = 12, B = 30;
  const x = (p) => L + p * (W - L - R);
  const y = (p) => T + (1 - p) * (H - T - B);
  const pts = [];
  for (let d = 0; d <= 100; d += 1) pts.push(`${x(d / 100).toFixed(1)},${y(twoRollActual(d / 100)).toFixed(1)}`);
  const a = twoRollActual(displayedP);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="显示命中率与实际命中率的对应曲线">${[0, 0.25, 0.5, 0.75, 1].map((p) => `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}"/><text class="tick" x="${L - 8}" y="${y(p) + 4}" text-anchor="end">${pct(p, 0)}</text>`).join("")}${[0, 0.25, 0.5, 0.75, 1].map((p) => `<text class="tick" x="${x(p)}" y="${H - 10}" text-anchor="middle">${pct(p, 0)}</text>`).join("")}<line class="line--ref" x1="${x(0)}" y1="${y(0)}" x2="${x(1)}" y2="${y(1)}"/><polyline class="line ln-L1" points="${pts.join(" ")}"/><line class="grid-line" x1="${x(displayedP)}" x2="${x(displayedP)}" y1="${y(a)}" y2="${y(displayedP)}"/><circle class="ln-L1" cx="${x(displayedP)}" cy="${y(a)}" r="5" fill="var(--ln-fill)" stroke="var(--surface)" stroke-width="2"/><text class="tick" x="${x(displayedP) + 10}" y="${y(a) - 8}" text-anchor="start">显示 ${pct(displayedP, 0)}，实际 ${pct(a, 1)}</text><line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/></svg>
    <p class="chart-cap">虚线是“显示多少就是多少”。曲线越往上弯，玩家越觉得“比标称的准”。</p>`;
}

function pityChart(samples, cfg) {
  const W = 560, H = 230, L = 46, R = 12, T = 14, B = 30;
  const x = (n) => L + ((n - 1) / (cfg.hard - 1)) * (W - L - R);
  const y = (p) => T + (1 - p) * (H - T - B);
  const sorted = samples.slice().sort((a, b) => a - b);
  const mean = summarize(samples).mean;
  const median = quantile(sorted, 0.5);
  const q80 = quantile(sorted, 0.8);
  const bars = [];
  for (let n = 1; n <= cfg.hard; n += 1) {
    const p = softPityProb(n, cfg);
    bars.push(`<rect x="${(x(n) - 2.2).toFixed(1)}" y="${y(p).toFixed(1)}" width="4.4" height="${(H - B - y(p)).toFixed(1)}" rx="1"/>`);
  }
  const mark = (n, label) => `<line class="line--ref" x1="${x(n)}" x2="${x(n)}" y1="${T}" y2="${H - B}"/><text class="tick" x="${x(n)}" y="${T - 2}" text-anchor="middle">${label}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="软保底模型中每一抽的触发概率">${[0, 0.5, 1].map((p) => `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}"/><text class="tick" x="${L - 8}" y="${y(p) + 4}" text-anchor="end">${pct(p, 0)}</text>`).join("")}${[1, cfg.start, cfg.hard].map((n) => `<text class="tick" x="${x(n)}" y="${H - 10}" text-anchor="middle">第 ${n} 抽</text>`).join("")}<g class="bars ln-L3">${bars.join("")}</g>${mark(Math.round(median), "一半的人")}${mark(Math.round(q80), "八成的人")}<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/></svg>
    <div class="stat-inline"><span><b>${mean.toFixed(1)}</b>平均抽数</span><span><b>${Math.round(median)}</b>一半的人在此之前出</span><span><b>${Math.round(q80)}</b>八成的人在此之前出</span><span><b>${cfg.hard}</b>最多</span></div>`;
}

function run() {
  const p = (+$("u-p").value) / 100;
  $("u-p-out").textContent = `${$("u-p").value}%`;
  const n = +$("u-n").value;
  const c = cfg();
  const C = prdConstant(p);
  const t0 = performance.now();
  const samples = {
    独立随机: runIndependent(p, n, Math.random),
    双骰取平均: runTwoRoll(p, n, Math.random),
    伪随机分布: runPrd(C, n, Math.random),
    软保底: runSoftPity(c, n, Math.random)
  };
  const ms = performance.now() - t0;

  $("u-table").innerHTML = `<table><thead><tr><th>模型</th><th>平均多少次</th><th>最长连续没触发</th><th>连续 ≥ 5 次</th><th>连续 ≥ 10 次</th></tr></thead><tbody>${MODELS.map(
    ([name, cls, note]) => {
      const s = summarize(samples[name]);
      return `<tr><th scope="row"><span class="ln-${cls}">${name}</span><em>${note}</em></th><td>${s.mean.toFixed(1)}</td><td>${s.longestDry}</td><td>${pct(survival(samples[name], 5))}</td><td>${pct(survival(samples[name], 10))}</td></tr>`;
    }
  ).join("")}</tbody></table><p class="chart-cap">这一次 ${n.toLocaleString("en-US")} 次模拟用了 ${ms.toFixed(0)} 毫秒。伪随机分布的常数是 ${C.toFixed(6)}，它让长期平均值恰好等于 ${ (1 / p).toFixed(1) } 次。软保底那一行不跟随标称触发率，用的是左边四个参数。</p>`;

  $("u-surv").innerHTML = survivalChart(samples, c.hard);
  $("u-2rn").innerHTML = twoRollChart(p);
  $("u-2rn-table").innerHTML = `<table><thead><tr>${[50, 70, 80, 85, 90, 95, 99].map((d) => `<th>显示 ${d}%</th>`).join("")}</tr></thead><tbody><tr>${[50, 70, 80, 85, 90, 95, 99].map((d) => `<td>${pct(twoRollActual(d / 100), 1)}</td>`).join("")}</tr></tbody></table>`;
  $("u-pity").innerHTML = pityChart(samples["软保底"], c);
}

for (const id of ["u-p", "u-n", "u-base", "u-start", "u-step", "u-hard"]) $(id).addEventListener("input", run);
run();
