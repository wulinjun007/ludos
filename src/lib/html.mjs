// Minimal auto-escaping HTML template. Interpolated values are escaped unless
// wrapped in raw(); arrays are joined; null/undefined/false render as nothing.

const RAW = Symbol("raw");

export const raw = (s) => ({ [RAW]: true, s: String(s) });
export const isRaw = (v) => v !== null && typeof v === "object" && v[RAW] === true;

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);

function render(v) {
  if (v === null || v === undefined || v === false) return "";
  if (isRaw(v)) return v.s;
  if (Array.isArray(v)) return v.map(render).join("");
  return esc(v);
}

export function html(strings, ...vals) {
  let out = "";
  for (let i = 0; i < strings.length; i++) {
    out += strings[i];
    if (i < vals.length) out += render(vals[i]);
  }
  return raw(out);
}

// Safe inline JSON for <script type="application/json"> blocks.
export const jsonForScript = (value) =>
  JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export const fmtInt = (n) => Number(n).toLocaleString("en-US");
