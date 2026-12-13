# 技能组合（Socketed Skill-Modifier Combinatorics）

- 编号：`socket-combinatorics`
- 层级：L2 资源与成长经济
- 类别：构筑
- 体验标签：Expression、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

几个主动技能配上若干修饰项就能组合出大量技能，不用手写几百个换皮技能。

## 机制

- 动作：`COMPOSE_SKILL(ActiveGem, SupportModifiers[])`
- 输入：玩家将「投射物/法术」与「多重发射/连锁弹跳/命中触发另一法术/血量替代蓝耗」通过插槽或法杖顺序动态拼接。
- 状态流转：BaseFireball + Fork + CastOnCrit(IceNova) -> CustomChainEngine
- 资源流向：Machinations: ModularParts -> CombinatorialConverter -> EmergentSkillSpace

## 可调参数

- **单技能最大连携槽位**（`maxLinks`）
  - 参考范围（未核验）：4 – 6 连 (或 Noita 26 槽法杖)
  - 已知例子（未核验）：PoE 6-Link 成本曲线同时充当高级经济回收槽
- **辅助词缀蓝耗惩罚**（`manaMultiplier`）
  - 参考范围（未核验）：1.2x – 1.5x / 槽
  - 已知例子（未核验）：防止无代价全塞增伤辅助，迫使配套回蓝机制

## 关系

- 协同：tactical-time-dilation、exponential-multiplier-scaling、hard-resource-sink、seasonal-ladder-reset、loot-tier-gacha
- 冲突或张力：parry-deflection、commitment-animation

## 出现与演变

- 1997 Final Fantasy VII（未核验）：魔晶石(Materia)连结插槽（全员化/反击/吸收）开创技能编排先河（未核验）
- 2013 Path of Exile（未核验）：技能宝石、连携孔和天赋盘叠在一起，构筑深度很深（未核验）
- 2019 Noita（未核验）：法杖施法栈变成真实的图灵完备法术编程语言（未核验）

## 会怎么坏

很容易出现纯增伤的辅助宝石全面压过改变玩法的辅助宝石的情况；说明文字一复杂，也会劝退不少玩家。

## 对策

把核心增伤分离，确保机制改型辅石（散射/追踪/弹跳/触发）自带伤害补偿系数，并提供实时 DPS/弹道沙盘试射。

## 验收假设

阈值没有实测依据，是待验证的假设。

赛季热门前 20 名 BD 中，至少包含 12 种以上非同质技能形态组合。

## 出处线索

- GDC 2019 Chris Wilson《Designing Path of Exile to Be Played Forever》（未核验）
- Noita Wand Mechanics Reverse-Engineered Cast-State Stack Documentation（未核验）

## 示意代码（未经运行验证）

```ts
export function compileSpell(base: Spell, supports: SupportMod[]): Spell {
  return supports.reduce((sp, mod) => ({
    ...sp, projectiles: sp.projectiles + (mod.extraProj ?? 0),
    manaCost: Math.round(sp.manaCost * mod.manaMult),
    behaviors: [...sp.behaviors, ...(mod.behaviors ?? [])]
  }), base);
}
```
