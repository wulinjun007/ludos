# 敌人意图公开（Visible Enemy Intent Telegraphing）

- 编号：`visible-enemy-intent`
- 层级：L3 信息与不确定性
- 类别：信息透明
- 体验标签：Challenge、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

敌人下一回合要做什么、打多少伤害都提前公开，玩家可以算。

## 机制

- 动作：`EXPOSE_NEXT_ACTION(enemy.intent = {type, exact_dmg, target})`
- 输入：玩家回合开始前，所有敌人头顶标出下一回合要做的动作和精确伤害数值。
- 状态流转：EnemyLocksIntent -> DisplayExactMath -> PlayerSolvesOptimizationPuzzle -> Resolve
- 资源流向：Machinations: HiddenAIState -> TransparencyLens -> TacticalPrecision(+200%)

## 可调参数

- **信息披露颗粒度**（`infoGranularity`）
  - 参考范围（未核验）：完整伤害数值 (StS) vs 目标格+顺序 (Into the Breach)
  - 已知例子（未核验）：披露越精确，策略解谜密度越高

## 关系

- 协同：telegraphed-windup、turn-based-phase-split、deckbuilding-cycle、input-rng-draw、deterministic-preview
- 冲突或张力：无

## 出现与演变

- 2017 Slay the Spire（已核验）：用极简头顶意图图标彻底重构现代回合制卡牌体验（未核验）
- 2018 Into the Breach（已核验）：把敌人下一回合的精确伤害和结算顺序全部公开，战斗变成可以推算的谜题（未核验）

## 会怎么坏

若敌人只有单调重复意图且无组合威胁，完全透明会退化成无聊的加减法算术题。

## 对策

给敌人配置「动态意图变化/状态反制」与「多敌交叉威胁」（防住 A 就必须卖血杀掉即将招怪的 B）。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家每回合防御值溢出浪费（多叠无用护甲）的比例比盲猜制降低 60% 以上。

## 出处线索

- GDC 2019 Anthony Giovannetti《Slay the Spire》Intent UI Iteration History（未核验）
- GDC 2019 Matthew Davis《Into the Breach Design Postmortem》（未核验）

## 示意代码（未经运行验证）

```ts
export interface EnemyIntent {
  kind: 'ATTACK' | 'DEFEND' | 'DEBUFF' | 'MULTI_ATTACK';
  exactDamage?: number; hits?: number; targetId: string;
}
```
