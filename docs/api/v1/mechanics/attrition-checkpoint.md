# 检查点与敌人复活（Bonfire Attrition & World-Reset Tradeoff）

- 编号：`attrition-checkpoint`
- 层级：L4 空间与节奏
- 类别：节奏控制
- 体验标签：Challenge、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

在检查点休息会回满状态，但敌人也会全部复活，玩家要决定走多远再休息。

## 机制

- 动作：`REST_AT_CHECKPOINT() => REFILL_ESTUS + RESPAWN_ALL_ENEMIES`
- 输入：玩家携带有限恢复药瓶(如 5–10 瓶)推进长箱庭；每次休整补满药瓶但重置路上所有怪物，开启捷径是真正永久存档。
- 状态流转：PushForward(FlasksDwindling) -> [FindShortcut? PermanentRelief : RestAndRespawn]
- 资源流向：Machinations: FiniteFlaskPool -> LevelAttrition -> CheckpointReset(Cost = Respawn)

## 可调参数

- **阶段药瓶配额**（`estusCount`）
  - 参考范围（未核验）：5 瓶(开荒) → 12–14 瓶(后期)
  - 已知例子（未核验）：确保玩家单趟探索最多容忍 5–8 次中度失误
- **坐火到 Boss 门跑图耗时**（`runbackTime`）
  - 参考范围（未核验）：≤ 15 秒（较新的游戏）
  - 已知例子（未核验）：Elden Ring 玛莉卡楔石大幅砍掉恶魂/黑魂1 的 2 分钟枯燥跑尸

## 关系

- 协同：ability-gate-metroidvania、corpse-run-tension、stamina-commitment
- 冲突或张力：passive-regen

## 出现与演变

- 2011 Dark Souls（未核验）：篝火、元素瓶和单向捷径门，定了后来同类游戏的消耗战做法（未核验）
- 2022 Elden Ring（未核验）：引入玛莉卡楔石解耦「大地图探索消耗」与「Boss 战重开摩擦」（未核验）

## 会怎么坏

若 Boss 门前跑尸时间长达 2 分钟且路上满是必打杂兵，会把挑战 Boss 的兴奋磨灭成纯粹垃圾时间。

## 对策

把“长消耗战”留给大箱庭探索（靠开单向门捷径奖励），但在 Boss 门前直接放置复活楔石实现 5 秒零摩擦重开。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家空血瓶却强行推进终于踢开单向捷径门时的心率/情绪释放峰值显著高于普通宝箱。

## 出处线索

- FromSoftware Level Checkpoint Spacing Analysis (Dark Souls vs Elden Ring)（未核验）
- Matthewmatosis / GMTK Dark Souls Bonfire Economy Breakdown（未核验）

## 示意代码（未经运行验证）

```ts
export function restAtBonfire(player: Player, world: World) {
  player.hp = player.maxHp; player.flasks = player.maxFlasks;
  world.respawnNonBossEnemies(); // Meaningful cost for full refill
}
```
