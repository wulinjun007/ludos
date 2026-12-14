# 决策前随机（Input Randomness (Pre-Decision Entropy)）

- 编号：`input-rng-draw`
- 层级：L3 信息与不确定性
- 类别：随机
- 体验标签：Discovery、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

随机发生在做决定之前（抽牌、生成地图），给玩家出新题，而不是拆玩家的计划。

## 机制

- 动作：`ROLL_PROBLEM_BEFORE_CHOICE() -> DETERMINISTIC_EXECUTION()`
- 输入：回合/关卡开始先随机发牌或生成地形，随后玩家的每一步操作 100% 按规则精确结算，绝不莫名其妙 Miss。
- 状态流转：RandomProblemPresented -> PlayerAnalyzesAllInfo -> ExactExecution -> NewRandomProblem
- 资源流向：Machinations: Entropy(Pre-Decision) -> ProblemVariety -> HighSkillExpression

## 可调参数

- **防鬼抽调节手段**（`mitigationTools`）
  - 参考范围（未核验）：调度(Mulligan) / 过牌 / 保留手牌
  - 已知例子（未核验）：Slay the Spire / Into the Breach 让高手能把烂牌打成神局

## 关系

- 协同：auto-fire-movement-focus、turn-based-phase-split、deckbuilding-cycle、visible-enemy-intent、deterministic-preview、permadeath-run
- 冲突或张力：无

## 出现与演变

- 2012 FTL / Spelunky（已核验）：过程化房间与遭遇生成把输入随机推向现代肉鸽主流（未核验）
- 2017 Slay the Spire（已核验）：完全去除命中率输出随机，确立“纯输入随机+透明结算”黄金范式（未核验）

## 会怎么坏

若题面存在“绝对无解的死亡发牌”(如首回合全废牌吃满 40 点斩杀)，输入随机也会退化为隐性不公平。

## 对策

给初始发牌设保底约束（例如必含至少 1 张低费防御/启动牌）并提供 1 次免费起手换牌(Mulligan)。

## 验收假设

阈值没有实测依据，是待验证的假设。

顶级高手在最高难度下的连续胜率能稳定达到 60%–85%（证明随机提供变数但技巧统治胜负）。

## 出处线索

- Greg Costikyan《Uncertainty in Games》(MIT Press 2013)（未核验）
- Geoff Engelstein《Input Randomness vs Output Randomness》GDC / Ludology Analysis（未核验）

## 示意代码（未经运行验证）

```ts
// Guaranteed playable opening hand: ensures at least 1 low-cost card
export function drawFairOpeningHand(deck: Card[], size = 5): Card[] {
  const hand = shuffle(deck).slice(0, size);
  if (!hand.some(c => c.cost <= 1)) { /* swap 1 slot with a 1-cost card */ }
  return hand;
}
```
