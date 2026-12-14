# 软保底（Soft-Pity & Hard-Pity Escalation Curve）

- 编号：`soft-pity-curve`
- 层级：L2 资源与成长经济
- 类别：随机
- 体验标签：Submission、Fantasy
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

砍掉独立随机的长尾，避免有人几百抽都不出；中段开始加速，让人更早出货。

## 机制

- 动作：`P(n) = n < SoftStart ? p0 : min(1, p0 + k * (n - SoftStart + 1))`
- 输入：前 73 抽保持基础概率 0.6%，从第 74 抽起每抽斜率猛增 +6%，至第 90 抽强制 100% 触发硬保底。
- 状态流转：FlatBase(1..73) -> SoftPityRamp(74..89, P rises +6%/pull) -> HardCap(90, P=1.0)
- 资源流向：Machinations: FailedPullCounter -> EscalatingProbabilityGate -> BoundedTailRisk

## 可调参数

- **基础单抽概率**（`baseRate`）
  - 参考范围（未核验）：0.6% – 2.0%
  - 已知例子（未核验）：Genshin Impact: 0.6% 基础 / 第74抽启动软保底 +6%/抽 / 90硬保底
- **含保底综合期望**（`consolidatedRate`）
  - 参考范围（未核验）：1.6% – 2.5% (~62.5 抽期望)
  - 已知例子（未核验）：软保底使 80% 玩家在第 75–81 抽提前出金，远好于卡死第 90 抽

## 关系

- 协同：deterministic-crafting-converter、loot-tier-gacha、meta-progression-unlock
- 冲突或张力：无

## 出现与演变

- 2016 Granblue Fantasy（已更正：2014）：“猴门事件”推动日本业界设立 300 抽天井硬保底行业自律（未核验）
- 2020 Genshin Impact（已核验）：74 抽陡峭软保底 + 大小保底跨池继承，建立现代抽卡数学范本（未核验）

## 会怎么坏

若商业化完全凌驾于核心玩法乐趣之上且信息不透明，会引发严重社区反噬与合规监管风险。

## 对策

100% 公开真实综合概率、继承跨卡池保底计数，并确保零氪玩家靠玩法内容能完整体验主线。

## 验收假设

阈值没有实测依据，是待验证的假设。

99.9% 样本在硬保底前完成交付，实际大样本实测均值与公示综合概率偏差 < 0.05%。

## 出处线索

- Paimon.moe Millions-Pull Empirical Dataset (Confirming Pull 74 +6%/pull Soft Pity Piecewise Curve)（未核验）
- CESA Japan Gacha Probability Disclosure Guidelines（未核验）

## 示意代码（未经运行验证）

```ts
export function softPityProb(pullIndex: number, p0 = 0.006, softStart = 74, step = 0.06, hard = 90): number {
  if (pullIndex >= hard) return 1.0;
  if (pullIndex < softStart) return p0;
  return Math.min(1.0, p0 + (pullIndex - softStart + 1) * step);
}
```
