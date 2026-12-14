# 终结悬赏（Shutdown Bounty & Risk-Transfer Valve）

- 编号：`bounty-shutdown-sink`
- 层级：L5 长线、对抗与生态
- 类别：对抗平衡
- 体验标签：Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

领跑者的装备照拿，但头上挂一笔赏金：劣势方只要协力击杀他一次，就能追回不少经济。

## 机制

- 动作：`BOUNTY(streak, gold_lead) => HIGH_PAYOUT_ON_SHUTDOWN(up to 1000g)`
- 输入：连杀或补刀大幅领先的玩家头顶自动累积高额悬赏金；只要阵亡一次，悬赏一次性转交击杀方。
- 状态流转：DominantCarry(Bounty+700g) -> Overextends -> Co-opShutdown -> MassiveComebackSwing
- 资源流向：Machinations: ExcessLead -> RiskConcentration -> SingleMistakeTransfer -> Re-Equilibrium

## 可调参数

- **单次终结赏金上限**（`maxBountyCap`）
  - 参考范围（未核验）：总计 700–1000g (~3.3 个人头)
  - 已知例子（未核验）：既给劣势方明确翻盘战术焦点，又不过分惩罚领跑者

## 关系

- 协同：pvp-zero-sum-duel、kill-snowball-bounty、rubber-banding-comeback
- 冲突或张力：无

## 出现与演变

- 2014 Dota 2 (6.82 Rubberband)（已核验）：引入净资产差赏金公式，经多次调优建立现代 MOBA 翻盘数学（未核验）
- 2018 League of Legends（已更正：2009（游戏发售年；2018 年的改动没有核实到））：把补刀发育领先也纳入动态悬赏与战略点悬赏体系（未核验）

## 会怎么坏

如果赏金计算漏洞允许玩家故意“送死刷零赏金”或连杀太高一次失误直接输掉全盘，反而鼓励领跑方消极避战。

## 对策

单次死亡赏金设上限(剩余部分留待下次死亡兑现) + 结合团队防御塔战略点悬赏分散单一英雄压力。

## 验收假设

阈值没有实测依据，是待验证的假设。

劣势方在落后 5000 经济下的翻盘率维持在 12%–22% 健康区间，投降率下降 ≥ 20%。

## 出处线索

- Riot Games《Objective & Champion Bounties Math》Patch 11.23 / 14.x Engineering Docs（未核验）
- Dota 2 Kill Gold Net-Worth Factor Formula（未核验）

## 示意代码（未经运行验证）

```ts
export function calcShutdownBounty(killStreak: number, goldLeadOverAvg: number): number {
  const streakBounty = killStreak >= 2 ? Math.min(700, (killStreak - 1) * 150) : 0;
  const farmBounty = goldLeadOverAvg > 1000 ? Math.min(400, Math.floor((goldLeadOverAvg - 1000) / 400) * 50) : 0;
  return 300 + Math.min(700, streakBounty + farmBounty);
}
```
