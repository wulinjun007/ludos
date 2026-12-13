import test from "node:test";
import assert from "node:assert/strict";
import { tokens, contrast, over, contrastPairs } from "../src/lib/tokens.mjs";
import { tokensCss } from "../src/lib/tokens.mjs";

const hex = (rgb) => "#" + rgb.map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");

test("every text/background token pair meets WCAG AA (4.5:1) in both themes", () => {
  const failures = [];
  for (const theme of ["light", "dark"]) {
    const t = tokens[theme];
    for (const [fg, bg] of contrastPairs) {
      const effective = bg.endsWith("-bg") ? hex(over(t[bg], t.surface)) : t[bg];
      const ratio = contrast(t[fg], effective);
      if (ratio < 4.5) failures.push(`${theme}: ${fg} on ${bg} = ${ratio.toFixed(2)}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("the emitted CSS carries both themes, by system preference and by explicit choice", () => {
  const css = tokensCss();
  assert.match(css, /--bg: #f5f5f7;/);
  assert.equal(css.match(/--bg: #0a0c10;/g)?.length, 2, "dark tokens appear for system preference and for explicit choice");
});
