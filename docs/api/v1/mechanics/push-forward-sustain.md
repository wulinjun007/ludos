# 处决回血（Push-Forward Combat Sustain (Glory Kill Loop)）

- 编号：`push-forward-sustain`
- 层级：L1 技能原子与微循环
- 类别：战斗循环
- 体验标签：Sensation、Challenge、Fantasy
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

残血时回血要靠近敌人处决，越缺血越得往前冲，躲起来回不了血。

## 机制

- 动作：`AGGRESS_TO_HEAL(staggered_enemy -> health | ammo | armor)`
- 输入：地图常规血包极少；将敌人打入濒死闪烁后近身处决掉血包，电锯/特定技能处决掉弹药，火焰灼烧掉护甲。
- 状态流转：LowHP/LowAmmo -> ForcedRushIn -> Finisher(iFrames) -> ResourceRefill -> KeepPushing
- 资源流向：Machinations: LowPool(HP/Ammo) -> Forces Aggression -> EnemyConverter -> RefillPools

## 可调参数

- **残血动态掉血倍率**（`lowHpDropBoost`）
  - 参考范围（未核验）：1.5x – 3.0x (HP < 30%)
  - 已知例子（未核验）：DOOM 2016/Eternal 在玩家低血时大幅提高处决血包产出
- **处决无敌保护**（`finisherIFrames`）
  - 参考范围（未核验）：全动画无敌 (0.6–1.1s)
  - 已知例子（未核验）：防止冲进怪堆回血反被秒杀

## 关系

- 协同：combo-decay-meter、posture-gauge、ai-director-pacing、anti-heal-attrition
- 冲突或张力：passive-regen

## 出现与演变

- 2016 DOOM (2016)（已核验）：确立了靠进攻回复血量的做法，后来的射击游戏大量沿用（未核验）
- 2020 DOOM Eternal（已核验）：把血(处决)/甲(喷火)/弹(电锯)拆成三元资源三角形闭环（未核验）
- 2020 ULTRAKILL（已核验）：更极端化：近距离喷血直接溅射回血，零动画打断（未核验）

## 会怎么坏

若处决动画过长(>1.5s)且不可缩短，高频触发后会割裂战斗流畅度并产生视觉审美疲劳。

## 对策

把处决时长压在 0.5–0.9 秒内，按切入方向制作 4+ 种变体动画，并提供加速符文选项。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家血量低于 35% 后的 5 秒内，朝敌人移动的矢量占比应 > 65%（而非逃离）。

## 出处线索

- GDC 2017 Hugo Martin & Marty Stratton《Embracing Push-Forward Combat in DOOM》（未核验）
- DOOM Eternal Combat Loop Resource Triangle Breakdown（未核验）

## 示意代码（未经运行验证）

```ts
export function gloryKillHealthDrop(playerHpRatio: number): number {
  return playerHpRatio < 0.30 ? 35 : playerHpRatio < 0.60 ? 20 : 10; // Adaptive risk reward
}
```
