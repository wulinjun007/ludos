// CLI entry: writes the in-memory build to docs/.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { buildAll, ROOT } from "./src/build.mjs";

const out = join(ROOT, "docs");
const { pages, files, report } = buildAll();

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const p of pages) {
  const file = join(out, p.url);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, p.html);
}
for (const f of files) {
  const file = join(out, f.url);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, f.content);
}

console.log(`built ${report.pages} pages + ${report.files} files in ${report.ms} ms`);
console.log(`html total ${(report.htmlBytes / 1024).toFixed(0)} KB (median page ${(report.medianHtmlBytes / 1024).toFixed(1)} KB), whole site ${(report.totalBytes / 1024).toFixed(0)} KB`);
for (const l of report.largest) console.log(`  ${(l.size / 1024).toFixed(1).padStart(7)} KB  ${l.url}`);
