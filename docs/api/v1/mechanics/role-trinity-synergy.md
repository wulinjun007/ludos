# 职业分工（Tank-DPS-Support Role Trinity）

- 编号：`role-trinity-synergy`
- 层级：L5 长线、对抗与生态
- 类别：多人协作
- 体验标签：Fellowship、Fantasy、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

坦克、输出、治疗各缺一块，谁也替不了谁，组队因此有意义。

## 机制

- 动作：`COOP_COMPOSITION(Tank_Space + DPS_Kill + Support_Sustain) > 3 * Solo`
- 输入：坦克用仇恨/屏障换取空间，辅助用治疗与增益维持战线，输出抓住空间倾泻爆发；彼此缺一不可。
- 状态流转：TankEngages -> SupportEnables -> DPSCapitalizes -> SharedVictoryBond
- 资源流向：Machinations: AsymmetricRoleCaps -> MutualDependency -> SocialRetentionBond

## 可调参数

- **队列人数供需失衡风险**（`queueRatioRisk`）
  - 参考范围（未核验）：通常 60% 玩家想玩 DPS，仅 15% 愿玩 Tank
  - 已知例子（未核验）：Overwatch 2 从 6v6(2T) 改 5v5(1T) 核心动因即缓解坦克排队瓶颈

## 关系

- 协同：elemental-gauge-reaction、anti-heal-attrition、objective-zone-control
- 冲突或张力：passive-regen

## 出现与演变

- 1999 EverQuest / World of Warcraft（已更正：1999（EverQuest）、2004（World of Warcraft））：仇恨列表加上团队副本，把战法牧的分工固定了下来，后来的网游大多照搬（未核验）
- 2016 Overwatch（已核验）：把 MMO 铁三角成功移植到第一人称竞技射击（未核验）

## 会怎么坏

两个常见问题：一是治疗和护盾太强，大家全用坦克辅助，输出没人玩；二是坦克和辅助不好玩，排输出的人太多，匹配排队很长。

## 对策

给坦克和辅助赋予高主动操作高光（击杀助攻/强控制开团）+ 引入减疗压制防奶量通胀 + 必要时软化纯铁三角职责。

## 验收假设

阈值没有实测依据，是待验证的假设。

三大职责排位等待时间方差 < 2x，且各职责玩家赛后正反馈 MVP/高光占比均 ≥ 25%。

## 出处线索

- Blizzard Overwatch 2 5v5 Role Queue Telemetry & Queue-Time Analysis（未核验）
- GDC MMO Raid Role Dependency Postmortems（未核验）

## 示意代码（未经运行验证）

```ts
export function evaluateCompBalance(tanks: number, dps: number, supports: number) {
  const healInflationRisk = supports >= 3 && tanks >= 2;
  return { valid: tanks >= 1 && dps >= 1 && supports >= 1, healInflationRisk };
}
```
