// Lab 02 — a playable timing sandbox plus an analytic model of the same task.
import { hitProbability } from "./models.js";

const $ = (id) => document.getElementById(id);
const stage = $("t-stage");
const fill = $("t-fill");
const verdict = $("t-verdict");
const statsEl = $("t-stats");
const histEl = $("t-hist");

const sandbox = () => ({ windup: +$("t-windup").value, frames: +$("t-window").value, decay: $("t-decay").checked });
const model = () => ({ bias: +$("t-bias").value, sd: +$("t-sd").value, buffer: $("t-buffer").checked ? 100 : 0 });

let state = "idle"; // idle | waiting | windup | window | done
let timers = [];
let windowStartAt = 0;
let windowStart = 0;
let windowEnd = 0;
let recent = [];
const errors = [];
let attempts = 0;
let hits = 0;
let absSum = 0;

const classes = (...c) => {
  stage.className = "arena-stage" + (c.length ? " " + c.join(" ") : "");
};
const clearTimers = () => {
  for (const t of timers) clearTimeout(t);
  timers = [];
};
const frameMs = (f) => Math.round((f / 60) * 1000);

function start() {
  const { windup, frames, decay } = sandbox();
  const now = performance.now();
  recent = recent.filter((t) => now - t < 700);
  const effective = decay ? Math.max(3, Math.round(frames * 0.7 ** Math.max(0, recent.length - 1))) : frames;
  state = "waiting";
  classes();
  verdict.textContent = "看住上面那条。";
  fill.style.transition = "none";
  fill.style.width = "0%";
  void fill.offsetWidth;
  timers.push(
    setTimeout(() => {
      state = "windup";
      windowStartAt = performance.now() + windup;
      stage.style.setProperty("--windup", `${windup}ms`);
      classes("is-active");
      fill.style.transition = "";
      fill.style.width = "100%";
      timers.push(setTimeout(() => openWindow(effective), windup));
    }, 450 + Math.random() * 1100)
  );
}

function openWindow(frames) {
  state = "window";
  windowStart = performance.now();
  windowEnd = windowStart + frameMs(frames);
  classes("is-window");
  verdict.textContent = "就是现在";
  timers.push(setTimeout(() => {
    if (state === "window") finish("miss", null, frames);
  }, frameMs(frames) + 280));
}

function finish(kind, err, frames) {
  clearTimers();
  state = "done";
  attempts += 1;
  const narrowed = frames < sandbox().frames ? `判定窗因为连按缩到了 ${frames} 帧。` : "";
  if (kind === "perfect") {
    hits += 1;
    classes("is-perfect");
    verdict.textContent = `命中。比窗口开始晚了 ${Math.max(0, Math.round(err))} 毫秒。${narrowed}`;
  } else if (kind === "early") {
    classes("is-early");
    verdict.textContent = `早了 ${Math.abs(Math.round(err))} 毫秒。${narrowed}`;
  } else if (kind === "late") {
    classes("is-late");
    verdict.textContent = `晚了 ${Math.round(err - frameMs(frames))} 毫秒。`;
  } else {
    classes("is-miss");
    verdict.textContent = "没有按。";
  }
  if (err !== null) {
    errors.push(err);
    absSum += Math.abs(err);
  }
  statsEl.textContent = `试了 ${attempts} 次，命中 ${((hits / attempts) * 100).toFixed(0)}%，平均差 ${Math.round(absSum / Math.max(1, errors.length))} 毫秒。`;
  drawHist(frameMs(sandbox().frames));
  timers.push(
    setTimeout(() => {
      if (state === "done") {
        state = "idle";
        classes();
        verdict.textContent = "再按一下空格键继续。";
      }
    }, 420)
  );
}

function press() {
  if (state === "idle") {
    start();
    return;
  }
  const t = performance.now();
  recent.push(t);
  if (state === "waiting" || state === "done") return;
  if (state === "windup") finish("early", t - windowStartAt, sandbox().frames);
  else if (state === "window") finish(t <= windowEnd ? "perfect" : "late", t - windowStart, sandbox().frames);
}

function drawHist(windowMs) {
  const width = 25;
  const from = -150;
  const to = 150;
  const n = Math.round((to - from) / width);
  const counts = new Array(n + 2).fill(0);
  for (const e of errors) {
    const i = Math.floor((e - from) / width);
    counts[Math.min(n + 1, Math.max(0, i))] += 1;
  }
  const max = Math.max(1, ...counts);
  const label = (i) => {
    if (i === 0) return `早于 ${from} 毫秒`;
    if (i > n) return `晚于 ${to} 毫秒`;
    const a = from + (i - 1) * width;
    return `${a} 到 ${a + width} 毫秒`;
  };
  histEl.innerHTML = counts
    .map((c, i) => {
      const a = i === 0 ? -Infinity : i > n ? to : from + (i - 1) * width;
      const b = i === 0 ? from : i > n ? Infinity : a + width;
      const inside = a < windowMs && b > 0 && i > 0 && i <= n;
      return `<span class="${inside ? "is-in" : ""}" style="height:${(c / max) * 100}%" title="${label(i)}：${c} 次"></span>`;
    })
    .join("");
}

function modelChart() {
  const { bias, sd, buffer } = model();
  $("t-bias-out").textContent = bias === 0 ? "不偏" : `偏${bias < 0 ? "早" : "晚"} ${Math.abs(bias)}`;
  $("t-sd-out").textContent = `${sd}`;
  const W = 560, H = 230, L = 46, R = 12, T = 18, B = 30;
  const x = (f) => L + ((f - 2) / 13) * (W - L - R);
  const y = (p) => T + (1 - p) * (H - T - B);
  const cur = sandbox().frames;
  const bars = [];
  for (let f = 2; f <= 15; f += 1) {
    const p = hitProbability(400 + bias, sd, 400, 400 + frameMs(f), buffer);
    bars.push(`<rect class="${f === cur ? "" : "is-dim"}" x="${(x(f) - 11).toFixed(1)}" y="${y(p).toFixed(1)}" width="22" height="${(H - B - y(p)).toFixed(1)}" rx="4"><title>${f} 帧：${(p * 100).toFixed(1)}%</title></rect>`);
  }
  $("t-model").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="不同判定窗的命中率">${[0, 0.25, 0.5, 0.75, 1].map((p) => `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}"/><text class="tick" x="${L - 8}" y="${y(p) + 4}" text-anchor="end">${(p * 100).toFixed(0)}%</text>`).join("")}${[2, 4, 6, 8, 10, 12, 14].map((f) => `<text class="tick" x="${x(f)}" y="${H - 10}" text-anchor="middle">${f}</text>`).join("")}<g class="bars ln-L0">${bars.join("")}</g><line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/></svg><p class="chart-cap">横轴是判定窗的帧数（每秒 60 帧）。亮着的那根，是上面沙盒当前的设置。</p>`;
  const at = (b) => hitProbability(400 + bias, sd, 400, 400 + frameMs(cur), b);
  $("t-model-stats").innerHTML = `<span><b>${(at(0) * 100).toFixed(0)}%</b>不加缓冲时，${cur} 帧的命中率</span><span><b>${(at(100) * 100).toFixed(0)}%</b>加 100 毫秒缓冲后</span><span><b>${frameMs(cur)}</b>窗口时长（毫秒）</span>`;
}

stage.addEventListener("click", press);
$("t-go").addEventListener("click", () => {
  if (state === "idle") start();
});
document.addEventListener("keydown", (e) => {
  const typing = /INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement?.tagName ?? "");
  if ((e.code === "Space" || e.code === "KeyJ") && !typing && stage.getBoundingClientRect().top < innerHeight) {
    e.preventDefault();
    press();
  }
});
for (const id of ["t-windup", "t-window", "t-decay", "t-bias", "t-sd", "t-buffer"]) $(id).addEventListener("input", update);

function update() {
  $("t-windup-out").textContent = `${$("t-windup").value} 毫秒`;
  $("t-window-out").textContent = `${$("t-window").value} 帧`;
  modelChart();
  if (errors.length) drawHist(frameMs(sandbox().frames));
}
update();
