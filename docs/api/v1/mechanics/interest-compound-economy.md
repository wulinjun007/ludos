# 利息与连胜（Interest Compounding & Streak Economy）

- 编号：`interest-compound-economy`
- 层级：L2 资源与成长经济
- 类别：局内经济
- 体验标签：Challenge、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

存钱有利息，花钱能保血量，玩家每回合都要在两者之间选。

## 机制

- 动作：`ROUND_INCOME = Base + min(Cap, floor(Gold * 0.1)) + StreakBonus(Win | Loss)`
- 输入：每存 10 金币每回合额外生息 1 金币(上限 5)；连胜与连败均给递增补贴，断连收益暴跌。
- 状态流转：HoldGold(Greed) vs RollDown(Tempo) -> HP_vs_Economy Tradeoff
- 资源流向：Machinations: Pool(Gold) -> PositiveFeedback(10% Interest) <-> Drain(HP Loss Risk)

## 可调参数

- **每回合利率与封顶**（`interestRate`）
  - 参考范围（未核验）：10% 利率 / 50 金封顶 (+5/回合)
  - 已知例子（未核验）：Auto Chess / TFT 黄金参数：防无限复利崩坏
- **连败经济补贴**（`lossStreakSubsidy`）
  - 参考范围（未核验）：2–3连 +1g / 4连 +2g / 5+连 +3g
  - 已知例子（未核验）：把劣势转化成可控“空城卖血”追赶通道

## 关系

- 协同：shared-pool-draft、rubber-banding-comeback、turn-based-phase-split
- 冲突或张力：free-market-auction

## 出现与演变

- 2019 Dota Auto Chess 刀塔自走棋（未核验）：把麻将共享池与 50 块 10% 利息模型结合，诞生自走棋品类（未核验）
- 2019 Teamfight Tactics 云顶之弈（未核验）：精细化连胜连败阶梯与阶段伤害公式（未核验）

## 会怎么坏

如果前期掉血太少，全员都会无脑“空城卖血存 50 块”，前 10 分钟彻底失去对抗意义。

## 对策

随阶段提高玩家战败扣血基数 + 连胜同时保留血量容错与免费刷新收益。

## 验收假设

阈值没有实测依据，是待验证的假设。

高段位吃鸡阵容中，早期走连胜压制与早期走连败理财的占比稳定在 45%–55% 动态平衡。

## 出处线索

- Riot Games TFT Economy & Player Damage Scaling Patch Tables（未核验）
- Joris Dormans《Machinations》Positive Feedback Loop Capping Theory（未核验）

## 示意代码（未经运行验证）

```ts
export function calcRoundIncome(gold: number, streak: number): number {
  const interest = Math.min(5, Math.floor(gold / 10));
  const streakBonus = streak >= 5 ? 3 : streak >= 4 ? 2 : streak >= 2 ? 1 : 0;
  return 5 + interest + streakBonus;
}
```
