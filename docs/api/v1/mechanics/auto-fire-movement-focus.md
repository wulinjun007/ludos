# 自动攻击与走位（Auto-Fire & Movement-Only Focus）

- 编号：`auto-fire-movement-focus`
- 层级：L0 核心动词与手感
- 类别：操作简化
- 体验标签：Sensation、Submission、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

去掉瞄准和连按的负担，玩家只需要管走位和构筑三选一。

## 机制

- 动作：`AUTO_CAST(weapon_cd) + VECTOR_MOVE(xy)`
- 输入：仅需单摇杆/WASD 控制位移；武器按冷却、朝向或最近目标自动倾泻弹幕。
- 状态流转：Move & Dodge -> AutoTriggerWeapons -> CollectXP -> Pause & DraftUpgrade(1 of 3)
- 资源流向：Machinations: Time(CD) -> AutoSource(Projectiles) -> Kills -> Pool(XP) -> ExponentialBuild

## 可调参数

- **核心输入通道数**（`inputChannels`）
  - 参考范围（未核验）：仅 1 个 (2D 方向矢量)
  - 已知例子（未核验）：Vampire Survivors 单手即可玩完 30 分钟全流程
- **升级间隔**（`upgradeIntervalSec`）
  - 参考范围（未核验）：前期 15–30s / 后期 60–90s
  - 已知例子（未核验）：前 3 分钟高密度升级建立正反馈钩子

## 关系

- 协同：exponential-multiplier-scaling、input-rng-draw、meta-progression-unlock、ai-director-pacing
- 冲突或张力：parry-deflection、commitment-animation

## 出现与演变

- 2019 Archero 弓箭传说（已核验）：停步自动射击开创移动端单手动作肉鸽浪潮（未核验）
- 2021 Vampire Survivors（部分核实）：彻底取消停步限制+全自动武器进化，引爆全球类幸存者品类（未核验）

## 会怎么坏

中后期数值成型后若怪物无压迫机制，游戏会退化为“站桩挂机屏幕保护程序”，失去任何操作意义。

## 对策

引入强制位移目标（限时宝箱/激光圈/精英撞击预警）与《Brotato》式波次间商店深度决策。

## 验收假设

阈值没有实测依据，是待验证的假设。

第 15 分钟时，玩家完全松开方向键站桩存活时间不得超过 15 秒。

## 出处线索

- Luca Galante (poncle) GDC / BAFTA Postmortem on Vampire Survivors Slot-Machine Feedback（未核验）
- Brotato Wave Economy & Risk-Reward Analysis（未核验）

## 示意代码（未经运行验证）

```ts
export function tickAutoWeapon(w: Weapon, dt: number, nearestEnemy: Entity | null) {
  w.timer -= dt;
  if (w.timer <= 0 && nearestEnemy) { fireToward(w, nearestEnemy); w.timer = w.cooldown; }
}
```
