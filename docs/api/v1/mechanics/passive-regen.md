# 脱战自动回血（Passive Out-of-Combat Regeneration）

- 编号：`passive-regen`
- 层级：L1 技能原子与微循环
- 类别：战斗循环
- 体验标签：Submission、Fantasy
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

一段时间没受伤就自动回血，不用满地图找血包，每场战斗都能以满状态开始。

## 机制

- 动作：`AUTO_RECOVER(no_damage_sec > delay)`
- 输入：连续 N 秒未受伤害后自动高速恢复生命或护盾至上限。
- 状态流转：Damaged -> WaitInCover(4-6s) -> FastRegen -> FullReady
- 资源流向：Machinations: Time(NoHit) -> FreeSource(HP/Shield) -> Pool(Health)

## 可调参数

- **脱战触发延迟**（`delaySec`）
  - 参考范围（未核验）：4.0 – 7.0s
  - 已知例子（未核验）：Halo CE 护盾: 5s | Call of Duty 呼吸回血: ~4.5s
- **护盾+实血混合比**（`hybridSplit`）
  - 参考范围（未核验）：50% 可再生护盾 + 50% 永久耗损血
  - 已知例子（未核验）：Halo CE / Borderlands：回血快，紧张感也还在

## 关系

- 协同：ai-director-pacing、objective-zone-control
- 冲突或张力：iframes-dodge-roll、stamina-commitment、combo-decay-meter、posture-gauge、push-forward-sustain、rally-regain、attrition-checkpoint、corpse-run-tension、pvp-zero-sum-duel、role-trinity-synergy、elixir-positive-trade、fog-of-war-vision、oxygen-depth-tether、extraction-wipe

## 出现与演变

- 2001 Halo: Combat Evolved（已核验）：能量护盾再生 + 底层血包双层架构改变全球射击游戏史（未核验）
- 2005 Call of Duty 2（已核验）：完全取消血包改为纯呼吸回血，催生掩体射击时代（未核验）

## 会怎么坏

极易诱发“缩墙角呼吸回血”龟缩最优解，并让长期资源管理与治疗道具彻底失效。

## 对策

采用 Halo 混合模式（仅护盾自动恢复，底血需搜集）或叠加区域毒圈/限时推进目标。

## 验收假设

阈值没有实测依据，是待验证的假设。

单场交火中玩家躲在掩体后纯等回血的时间占比不得超过总交战时长的 20%。

## 出处线索

- Bungie Jaime Griesemer《Halo Combat Design》Interviews（未核验）
- GDC Postmortems on Regenerating Health vs Medkits（未核验）

## 示意代码（未经运行验证）

```ts
export function tickShieldRegen(p: Player, dt: number) {
  p.sinceLastHit += dt;
  if (p.sinceLastHit >= 5.0) p.shield = Math.min(p.maxShield, p.shield + p.maxShield * 0.4 * dt);
}
```
