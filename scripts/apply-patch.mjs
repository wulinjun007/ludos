// Applies exact-match text patches from a JSON file: { "path": [[from, to], ...] }.
// Fails loudly when a target is missing or ambiguous; nothing is written unless every pair in a file matches.
import { readFileSync, writeFileSync } from "node:fs";

const patch = JSON.parse(readFileSync(process.argv[2], "utf8"));
for (const [file, pairs] of Object.entries(patch)) {
  let s = readFileSync(file, "utf8");
  for (const [from, to] of pairs) {
    const count = s.split(from).length - 1;
    if (count !== 1) throw new Error(`${count === 0 ? "not found" : "ambiguous"} in ${file}: ${from.slice(0, 90)}`);
    s = s.replace(from, () => to);
  }
  writeFileSync(file, s);
  console.log(`patched ${file} (${pairs.length})`);
}
