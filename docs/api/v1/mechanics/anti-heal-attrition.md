# 治疗衰减与禁疗（Anti-Heal / Healing Dampening Pressure）

- 编号：`anti-heal-attrition`
- 层级：L1 技能原子与微循环
- 类别：战斗循环
- 体验标签：Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

给治疗设上限或衰减，避免回血比伤害还快、谁都打不死谁。

## 机制

- 动作：`DAMPEN_HEAL(base_heal * (1 - wound_pct - overtime_dampen))`
- 输入：受击施加短暂重伤 Debuff(-20%至-40%受治疗量)，或随竞技场时间推移全局递减所有治疗效果。
- 状态流转：NormalHeal(100%) -> CombatHit -> GrievousWounds(60-80%) -> [Overtime? Dampening -> 20%]
- 资源流向：Machinations: CombatPressure -> NegativeValve(Dampening) -> Caps Heal/s < BurstDPS

## 可调参数

- **战斗受击减疗幅度**（`combatAntiHeal`）
  - 参考范围（未核验）：20% – 40% (持续 2–3s)
  - 已知例子（未核验）：Overwatch 2 S9 DPS 被动 -20% 治疗 | LoL 重伤 -40%
- **超时全局衰减斜率**（`overtimeDampen`）
  - 参考范围（未核验）：每 15s 全局减疗 +10%
  - 已知例子（未核验）：WoW Arena Dampening 彻底消灭无限耗蓝局

## 关系

- 协同：push-forward-sustain、role-trinity-synergy、pvp-zero-sum-duel、objective-zone-control、shrinking-zone
- 冲突或张力：无

## 出现与演变

- 2013 World of Warcraft Arena（已更正：2004（2013 年是一次平衡补丁，不是发售））：引入全局随时间递增的 Dampening 终结 45 分钟奶妈耗局（未核验）
- 2024 Overwatch 2 Season 9（已核验）：为全输出位赋予 20% 命中减疗被动，修复长期治疗膨胀顽疾（未核验）

## 会怎么坏

减疗数值若直接给到 80%–100%，会直接摧毁治疗职业的玩家成就感，引发辅助位匹配荒。

## 对策

把减疗做成「可反制窗口」（如躲掩体 2 秒清除重伤，迫使队友通过走位与掩体配合治疗，而非站着硬奶）。

## 验收假设

阈值没有实测依据，是待验证的假设。

竞技对战中平均击杀时间(TTK)被稳定控制在目标带宽内，纯回复阵容胜率不超过 53%。

## 出处线索

- Blizzard Overwatch 2 Season 9 Patch Design Rationale (DPS Passive -20% Healing)（未核验）
- Riot Games Systemic Healing & Grievous Wounds Engineering Blog（未核验）

## 示意代码（未经运行验证）

```ts
export function effectiveHeal(rawHeal: number, wounded: boolean, overtimeSec: number): number {
  const woundMult = wounded ? 0.8 : 1.0;
  const dampenMult = Math.max(0.2, 1 - Math.floor(overtimeSec / 15) * 0.1);
  return rawHeal * woundMult * dampenMult;
}
```
