// Design tokens. Single source of truth for colour: the build emits them as CSS
// (light, dark-by-system, dark-by-choice) and test/tokens.test.mjs checks contrast.

export const tokens = {
  light: {
    bg: "#f5f5f7",
    surface: "#ffffff",
    "surface-2": "#fbfbfd",
    "surface-3": "#eceaef",
    text: "#1d1d1f",
    "text-2": "#4b4b4f",
    "text-3": "#6b6b70",
    hairline: "rgba(0,0,0,0.10)",
    "hairline-strong": "rgba(0,0,0,0.20)",
    link: "#0066cc",
    focus: "#0071e3",
    "btn-bg": "#1d1d1f",
    "btn-text": "#ffffff",
    "nav-bg": "rgba(255,255,255,0.72)",
    shadow: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
    ok: "#0f6b2d", "ok-bg": "rgba(52,199,89,0.16)",
    warn: "#8a4b00", "warn-bg": "rgba(255,149,0,0.18)",
    bad: "#a81e14", "bad-bg": "rgba(255,59,48,0.13)",
    draft: "#533a9e", "draft-bg": "rgba(175,82,222,0.13)",
    l0: "#c2410c", l1: "#0e7490", l2: "#047857", l3: "#6d28d9", l4: "#8a5a06", l5: "#be185d"
  },
  dark: {
    bg: "#0a0c10",
    surface: "#13161c",
    "surface-2": "#181c24",
    "surface-3": "#232936",
    text: "#f2f3f5",
    "text-2": "#b7bdc9",
    "text-3": "#949bab",
    hairline: "rgba(255,255,255,0.10)",
    "hairline-strong": "rgba(255,255,255,0.22)",
    link: "#7cc0ff",
    focus: "#2997ff",
    "btn-bg": "#f2f3f5",
    "btn-text": "#0a0c10",
    "nav-bg": "rgba(18,20,26,0.80)",
    shadow: "0 8px 24px rgba(0,0,0,0.35)",
    ok: "#5ee08a", "ok-bg": "rgba(74,222,128,0.16)",
    warn: "#fcd34d", "warn-bg": "rgba(251,191,36,0.16)",
    bad: "#ff8a80", "bad-bg": "rgba(248,113,113,0.17)",
    draft: "#cdbbfb", "draft-bg": "rgba(196,181,253,0.16)",
    l0: "#ffa25c", l1: "#4fd8ee", l2: "#4ee0a3", l3: "#b79bfd", l4: "#fcd34d", l5: "#ff8aa6"
  }
};

// Saturated fills for dots, bars and star-map nodes (same in both themes).
export const layerFills = { l0: "#f97316", l1: "#06b6d4", l2: "#10b981", l3: "#8b5cf6", l4: "#f59e0b", l5: "#f43f5e" };

const block = (vars, indent = "  ") =>
  Object.entries(vars)
    .map(([k, v]) => `${indent}--${k}: ${v};`)
    .join("\n");

/** Emits the :root token blocks, including the dark set twice (system preference and explicit choice). */
export function tokensCss() {
  const dark = tokens.dark;
  return [
    ":root {",
    block(tokens.light),
    "}",
    "@media (prefers-color-scheme: dark) {",
    "  :root:not([data-theme='light']) {",
    block(dark, "    "),
    "  }",
    "}",
    ":root[data-theme='dark'] {",
    block(dark),
    "}",
    `:root {\n  --l0-fill: ${layerFills.l0};\n  --l1-fill: ${layerFills.l1};\n  --l2-fill: ${layerFills.l2};\n  --l3-fill: ${layerFills.l3};\n  --l4-fill: ${layerFills.l4};\n  --l5-fill: ${layerFills.l5};\n}`
  ].join("\n");
};

// --- colour maths for the contrast test ---
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export function parseColor(c) {
  if (c.startsWith("#")) {
    const h = c.slice(1);
    const n = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
    return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  const [r, g, b, a = 1] = m[1].split(",").map((x) => parseFloat(x));
  return [r / 255, g / 255, b / 255, a];
}
const lum = ([r, g, b]) => {
  const f = (x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const over = (fg, bg) => {
  const [r, g, b, a = 1] = parseColor(fg);
  const [br, bgr, bb] = parseColor(bg);
  return [r * a + br * (1 - a), g * a + bgr * (1 - a), b * a + bb * (1 - a)];
};
export const contrast = (fg, bg) => {
  const l1 = lum(fg.includes("rgba") ? over(fg, bg) : parseColor(fg));
  const l2 = lum(parseColor(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

// Pairs that must meet WCAG AA (>= 4.5) for the text sizes actually used.
export const contrastPairs = [
  ["text", "bg"], ["text", "surface"], ["text-2", "bg"], ["text-2", "surface"], ["text-3", "surface"],
  ["link", "surface"], ["btn-text", "btn-bg"],
  ["ok", "ok-bg"], ["warn", "warn-bg"], ["bad", "bad-bg"], ["draft", "draft-bg"],
  ["l0", "surface"], ["l1", "surface"], ["l2", "surface"], ["l3", "surface"], ["l4", "surface"], ["l5", "surface"]
];
