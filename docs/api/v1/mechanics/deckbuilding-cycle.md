# 牌库构筑（Deckbuilding & Thinning Loop）

- 编号：`deckbuilding-cycle`
- 层级：L2 资源与成长经济
- 类别：构筑
- 体验标签：Discovery、Expression、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

玩家改的是自己的牌库，删掉一张废牌有时比拿到强牌更有用。

## 机制

- 动作：`CYCLE_DECK(Draw -> Play -> Discard -> Reshuffle) + MUTATE(Add | Remove | Upgrade)`
- 输入：玩家每回合从有限牌库抽固定张数，用完进入弃牌堆并重洗；战后三选一加牌或花钱删牌，动态改变单张核心牌的出现周期。
- 状态流转：DrawPile -> Hand -> Play(EnergyCost) -> DiscardPile -> [Empty? Shuffle]
- 资源流向：Machinations: DeckSize(DilutionFriction) <-> CardRemoval(EfficiencyBoost) -> EngineCombo

## 可调参数

- **每回合抽牌数**（`handSize`）
  - 参考范围（未核验）：4 – 6 张
  - 已知例子（未核验）：Dominion / Slay the Spire 黄金常量: 5 张（恰好适配工作记忆上限）
- **删牌递增税**（`deckThinningCost`）
  - 参考范围（未核验）：75g + 25g/次
  - 已知例子（未核验）：防止牌组被精简到几张就形成无限循环

## 关系

- 协同：tactical-time-dilation、turn-based-phase-split、input-rng-draw、visible-enemy-intent、exponential-multiplier-scaling、elixir-positive-trade、permadeath-run
- 冲突或张力：parry-deflection、hitstop-cancel-chain、commitment-animation

## 出现与演变

- 2008 Dominion 领土（已核验）：Donald X. Vaccarino 发明桌游牌库构筑品类（未核验）
- 2017 Slay the Spire 杀戮尖塔（已核验）：与肉鸽爬塔+遗物+敌方意图预告结合，引爆全球电子牌库浪潮（未核验）
- 2024 Balatro 小丑牌（已核验）：把牌库修改和“小丑牌”的全局乘区分开，组合空间一下子变大（未核验）

## 会怎么坏

如果删牌太便宜、抽牌又不要钱，就会出现“0 费无限循环”，Boss 战变成看动画。

## 对策

给商店删牌加递增税 + 引入牌库污染机制（状态牌/诅咒牌）+ 少数 Boss 设单回合出牌上限(时光老头)。

## 验收假设

阈值没有实测依据，是待验证的假设。

高手局中「主动跳过选牌(Skip Card)」的决策占比应达到 25%–45%（证明加牌存在真实稀释权衡）。

## 出处线索

- GDC 2019 Anthony Giovannetti《Slay the Spire: Metrics Driven Design and Balance》（已核验）
- Donald X. Vaccarino《The Secret History of Dominion》Primary Essay（未核验）

## 示意代码（未经运行验证）

```ts
export function drawCards(drawPile: Card[], discardPile: Card[], n: number): Card[] {
  const hand: Card[] = [];
  for (let i = 0; i < n; i++) {
    if (drawPile.length === 0 && discardPile.length > 0) drawPile.push(...shuffle(discardPile.splice(0)));
    if (drawPile.length > 0) hand.push(drawPile.pop()!);
  }
  return hand;
}
```
