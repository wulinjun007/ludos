// Markdown rendering of one mechanic, used by the copy button, the .md endpoint and llms.txt.
import { statusOf, layerOf, neighbors } from "./data.mjs";

export function toMarkdown(m) {
  const L = layerOf(m);
  const mark = (kind, idx) => {
    const s = statusOf(kind, m.id, idx);
    if (s.key === "pending") return "（未核验）";
    return s.key === "corrected" ? `（已更正：${s.correction}）` : `（${s.label}）`;
  };
  const nb = neighbors(m.id);
  const out = [];
  out.push(`# ${m.name}（${m.enName}）`, "");
  out.push(`- 编号：\`${m.id}\``);
  out.push(`- 层级：${m.layer} ${L.name}`);
  out.push(`- 类别：${m.category}`);
  out.push(`- 体验标签：${(m.mda ?? []).join("、")}`);
  out.push(`- 评审状态：AI 起草，未经人工评审`, "");
  out.push("## 解决什么问题", "", m.problemSolved ?? "", "");
  out.push("## 机制", "");
  out.push(`- 动作：\`${m.formalSpec?.verb ?? ""}\``);
  out.push(`- 输入：${m.formalSpec?.inputSignal ?? ""}`);
  out.push(`- 状态流转：${m.formalSpec?.stateTransition ?? ""}`);
  out.push(`- 资源流向：${m.formalSpec?.resourceFlow ?? ""}`, "");
  out.push("## 可调参数", "");
  for (const [i, p] of (m.parameters ?? []).entries()) {
    out.push(`- **${p.label}**（\`${p.key}\`）`);
    out.push(`  - 参考范围${mark("parameterRange", i)}：${p.range}`);
    out.push(`  - 已知例子${mark("parameterReference", i)}：${p.reference}`);
  }
  out.push("", "## 关系", "");
  out.push(`- 协同：${[...nb.synergy].join("、") || "无"}`);
  out.push(`- 冲突或张力：${[...nb.conflict].join("、") || "无"}`, "");
  out.push("## 出现与演变", "");
  for (const [i, l] of (m.lineage ?? []).entries()) out.push(`- ${l.year} ${l.game}${mark("lineage", i)}：${l.mutation}${mark("lineageMutation", i)}`);
  out.push("", "## 会怎么坏", "", m.degenerateTrap ?? "", "", "## 对策", "", m.counterPatch ?? "", "");
  out.push("## 验收假设", "", "阈值没有实测依据，是待验证的假设。", "", m.killCriteria ?? "", "");
  out.push("## 出处线索", "");
  for (const [i, s] of (m.primarySources ?? []).entries()) out.push(`- ${s}${mark("primarySource", i)}`);
  out.push("", "## 示意代码（未经运行验证）", "", "```ts", m.codeStub ?? "", "```", "");
  return out.join("\n");
}
