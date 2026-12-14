# 击杀滚雪球（Kill-Snowball & Tempo Lead Amplification）

- 编号：`kill-snowball-bounty`
- 层级：L5 长线、对抗与生态
- 类别：对抗平衡
- 体验标签：Fantasy、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

让前期打出的优势变成实打实的装备和等级领先，胜方滚起来，对局也因此能结束。

## 机制

- 动作：`ON_KILL() => GOLD_BURST + XP_DENY -> HIGHER_STATS -> EASIER_NEXT_KILL`
- 输入：击杀对手不仅直接获得金币/经济，还剥夺对方发育时间与兵线经验，加速优势滚大。
- 状态流转：EvenLane -> SoloKill -> ItemSpike -> MapControl -> ThreatenCloseout
- 资源流向：Machinations: Lead(Δx) -> PositiveFeedback(K>1) -> AcceleratedWinCondition

## 可调参数

- **单次击杀总经济差**（`killSwingGold`）
  - 参考范围（未核验）：300g 直接赏金 + ~250g 兵线损失
  - 已知例子（未核验）：CS2 手枪局赢下带来的长枪经济压制同样属于典型滚雪球

## 关系

- 协同：bounty-shutdown-sink、rubber-banding-comeback、pvp-zero-sum-duel
- 冲突或张力：无

## 出现与演变

- 2000 Counter-Strike（已核验）：回合胜负金钱系统创造 Eco局/强起局深层战术节奏（未核验）
- 2009 League of Legends（已核验）：前期靠击杀滚雪球，后期靠大龙留一个翻盘点，整局的节奏曲线被很多 MOBA 沿用（未核验）

## 会怎么坏

没有赏金回收与追赶阻尼的纯正反馈会让对局前 5 分钟定胜负，后 25 分钟变成毫无希望的垃圾折磨时间。

## 对策

必须成对绑定「连杀终结赏金(Shutdown Bounty)」+「CS2 阶梯连败经济补贴」+「后期复活时间拉长」。

## 验收假设

阈值没有实测依据，是待验证的假设。

10 分钟领先 3000 经济方的最终胜率落在 72%–82% 之间（优势确实管用，但绝非 99% 毫无翻盘可能）。

## 出处线索

- Riot Games Snowballing & Game Length Telemetry Dev Blogs（未核验）
- Valve CS:GO 2019 Loss-Bonus Economy Overhaul Patch Notes（未核验）

## 示意代码（未经运行验证）

```ts
export function calcKillAdvantage(baseBounty: number, deniedWaveGold: number, leadRatio: number) {
  return baseBounty + deniedWaveGold; // Requires paired shutdown bounty to prevent runaway
}
```
