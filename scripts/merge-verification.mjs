// Merge reviewer verdicts (audit/verdicts.jsonl) into data/verification.json.
// One line per claim key; the last line for a key wins. Keys that no longer exist in the data are dropped.
//   node scripts/merge-verification.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { mechanics } from "../src/lib/data.mjs";

const SRC = "audit/verdicts.jsonl";
const OUT = "data/verification.json";
const VERDICTS = new Set(["confirmed", "corrected", "partial", "wrong", "not-found", "unverifiable"]);

const known = new Set();
for (const m of mechanics) {
  (m.lineage ?? []).forEach((_, i) => known.add(`lineage:${m.id}:${i}`));
  (m.primarySources ?? []).forEach((_, i) => known.add(`primarySource:${m.id}:${i}`));
}

if (!existsSync(SRC)) {
  console.log(`no ${SRC}; nothing to merge`);
  process.exit(0);
}

const latest = new Map();
let lines = 0;
const problems = [];
for (const raw of readFileSync(SRC, "utf8").split("\n")) {
  if (!raw.trim()) continue;
  let row;
  try {
    row = JSON.parse(raw);
  } catch {
    problems.push(`unparseable line: ${raw.slice(0, 80)}`);
    continue;
  }
  lines += 1;
  if (!known.has(row.key)) {
    problems.push(`unknown key: ${row.key}`);
    continue;
  }
  if (!VERDICTS.has(row.verdict)) {
    problems.push(`unknown verdict "${row.verdict}" for ${row.key}`);
    continue;
  }
  if ((row.verdict === "confirmed" || row.verdict === "corrected") && !row.evidence) {
    problems.push(`${row.verdict} without evidence URL: ${row.key}`);
    continue;
  }
  latest.set(row.key, { verdict: row.verdict, evidence: row.evidence ?? "", correction: row.correction ?? "", note: row.note ?? "", checkedAt: row.checkedAt ?? "" });
}

const counts = {};
for (const v of latest.values()) counts[v.verdict] = (counts[v.verdict] ?? 0) + 1;
const rows = Object.fromEntries([...latest.entries()].sort(([a], [b]) => a.localeCompare(b)));

writeFileSync(
  OUT,
  JSON.stringify(
    {
      note: "Verdicts merged from audit/verdicts.jsonl. Only claims with a row here have a status other than 未核验. Verification means: the source was opened on the public web and title/author/year matched; numbers inside citations are not verified by this.",
      mergedAt: new Date().toISOString().slice(0, 10),
      counts,
      rows
    },
    null,
    2
  ) + "\n"
);
console.log(`read ${lines} lines, merged ${latest.size} claims: ${JSON.stringify(counts)}`);
if (problems.length) console.log(`skipped ${problems.length}:\n  ${problems.slice(0, 20).join("\n  ")}`);
