# 缩圈（Shrinking Safe-Zone Spatial Convergence）

- 编号：`shrinking-zone`
- 层级：L4 空间与节奏
- 类别：节奏控制
- 体验标签：Challenge、Sensation、Fellowship
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

可活动范围不断缩小，分散的玩家被逼到一起，对局一定会打起来。

## 机制

- 动作：`SHRINK_RADIUS(R_t -> R_next) + DAMAGE_OUTSIDE(zone_phase)`
- 输入：随时间递增的边界伤害圆圈逐步向随机圆心收缩，把分散在数十平方公里的百名玩家压进最终 50 米决赛圈。
- 状态流转：LootPhase(LowDensity) -> RotationPinch -> MidCircleSkirmish -> FinalCircleShowdown
- 资源流向：Machinations: Time -> ShrinkingPlayableArea -> ForcedPlayerCollisionDensity↑

## 可调参数

- **毒圈阶段伤害递增**（`circleDamageRamp`）
  - 参考范围（未核验）：1圈 0.4%/s → 5圈 3%/s → 终圈 10%/s
  - 已知例子（未核验）：PUBG / Apex 后期绝对禁止在圈外苟活打药
- **圈心偏移随机性**（`centerBias`）
  - 参考范围（未核验）：制造跑毒转点博弈，打破固定守点最优解
  - 已知例子（未核验）：强迫先占优势点位的队伍也可能被迫转移

## 关系

- 协同：extraction-wipe、fog-of-war-vision、pvp-zero-sum-duel、anti-heal-attrition
- 冲突或张力：无

## 出现与演变

- 2017 PUBG 绝地求生（未核验）：把大逃杀缩圈机制推向全球亿级现象（未核验）
- 2019 Apex Legends（未核验）：引入侦察信标提前读圈与英雄位移，把缩圈与快节奏小队博弈融合（未核验）

## 会怎么坏

如果最终圈刷在绝壁/水面，或者前期跑毒时间短到只能全程马拉松，玩家会因“被天命圈劝退”感到极度挫败。

## 对策

给安全区圆心设地形白名单 + 提前预告下一圈扫描道具(Apex 侦察信标) + 载具/滑索机动补偿。

## 验收假设

阈值没有实测依据，是待验证的假设。

单局时长方差控制在 ±15% 以内，决赛圈(前 5 队)交战密度达到开局 10 倍以上。

## 出处线索

- PUBG Bluezone Phase Timing & DPS Table（未核验）
- GDC 2018 Brendan Greene《Designing Battle Royale》（未核验）

## 示意代码（未经运行验证）

```ts
export function outsideZoneDps(pos: Vec2, center: Vec2, radius: number, phase: number): number {
  const dist = Math.hypot(pos.x - center.x, pos.y - center.y);
  return dist > radius ? [0.4, 0.8, 1.5, 3.0, 7.0, 11.0][Math.min(5, phase)] : 0;
}
```
