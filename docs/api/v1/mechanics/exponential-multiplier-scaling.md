# 乘区叠乘（Multiplicative Scaling & Build Synergy Explosion）

- 编号：`exponential-multiplier-scaling`
- 层级：L2 资源与成长经济
- 类别：构筑
- 体验标签：Discovery、Fantasy、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

把“+5 攻击力”这种线性成长，换成“加法 × 倍率 × 独立乘区 × 再次触发”的叠乘成长，后期能高出几个数量级。

## 机制

- 动作：`EVAL_SCORE((Base + ∑Add) * (Mult + ∑AddMult) * ∏XMult^Retriggers)`
- 输入：系统将词条严格划分为多个正交乘区（如基础值、加算倍率、独立乘算、触发次数），组合跨乘区产生超线性爆发。
- 状态流转：LinearEarlyGame -> CrossBucketSynergyFound -> ExponentialTakeoff -> ScreenMeltingPayoff
- 资源流向：Machinations: BucketA × BucketB × Retrigger -> Non-Linear Output Surge

## 可调参数

- **独立乘区数量**（`bucketCount`）
  - 参考范围（未核验）：3 – 5 个正交乘区
  - 已知例子（未核验）：Balatro: Chips × (+Mult) × (×Mult) × Retrigger | Path of Exile: Increased vs More
- **敌人需求指数底数**（`anteGrowthBase`）
  - 参考范围（未核验）：1.6x – 2.5x / 关
  - 已知例子（未核验）：Balatro 底注分数呈指数爬升，倒逼玩家从加算转向乘算

## 关系

- 协同：auto-fire-movement-focus、elemental-gauge-reaction、deckbuilding-cycle、socket-combinatorics、permadeath-run
- 冲突或张力：free-market-auction、pvp-zero-sum-duel

## 出现与演变

- 2013 Path of Exile（已核验）：明确区分词缀措辞 "Increased"(加算) 与 "More"(独立乘算)，奠定刷宝公式语言（未核验）
- 2024 Balatro（已核验）：把 Chips × (+Mult) × (×Mult) 从左到右的乘法顺序本身变成核心策略排序玩法（未核验）

## 会怎么坏

在跨局持久化经济或 PVP 中引入无约束指数乘区，会在 1 周内击穿数值边界，导致老玩家伤害溢出亿倍、新内容无法平衡。

## 对策

把指数增长限制在单局清空的 Roguelike 或赛季制里，玩得再夸张也会重置。

## 验收假设

阈值没有实测依据，是待验证的假设。

第 1 关到第 8 关的单次结算数值跨度达到 100x–10,000x，同时存在 ≥ 6 条不同乘区通关流派。

## 出处线索

- Path of Exile Wiki: Increased vs More Modifier Mathematical Spec（未核验）
- LocalThunk (Balatro) Scoring Order & Ante Scaling Curve Table（未核验）

## 示意代码（未经运行验证）

```ts
export function evaluateBalatroHand(chips: number, addMults: number[], xMults: number[]): number {
  let mult = addMults.reduce((acc, v) => acc + v, 1);
  for (const xm of xMults) mult *= xm; // Order matters: +Mult before xMult!
  return Math.round(chips * mult);
}
```
