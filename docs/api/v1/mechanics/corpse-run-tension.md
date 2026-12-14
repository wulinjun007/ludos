# 死亡掉落与跑尸（Corpse-Run Stakes & Double-or-Nothing Tension）

- 编号：`corpse-run-tension`
- 层级：L4 空间与节奏
- 类别：死亡惩罚
- 体验标签：Sensation、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

死后掉落的东西留在原地，跑回去可以捡回，再死一次就没了。

## 机制

- 动作：`ON_DEATH(drop_currency_at_pos) -> SECOND_DEATH_WIPES_PREVIOUS_DROP`
- 输入：死亡后身上未花费的魂/金币全部掉落在死处；玩家必须活着跑回原位拾取，若中途二次阵亡则永久清零。
- 状态流转：CarryingStakes -> FirstDeath(DropCreated) -> HighStakesRecoveryRun -> [Touch? Relief | DieAgain? Wipe]
- 资源流向：Machinations: UnbankedPool -> RiskExposure -> DoubleOrNothingGate

## 可调参数

- **单次携带升级阈值**（`bankThreshold`）
  - 参考范围（未核验）：通常携带 1.2–2.0 级经验时紧张感达峰
  - 已知例子（未核验）：触发“见好就收回家升级 vs 贪前面那个宝箱”经典心理战

## 关系

- 协同：stamina-commitment、rally-regain、ability-gate-metroidvania、attrition-checkpoint
- 冲突或张力：passive-regen、output-rng-crit

## 出现与演变

- 1999 EverQuest / Diablo II（已更正：1999（EverQuest）、2000（Diablo II））：早期跑尸捡装备机制雏形（未核验）
- 2009 Demon’s Souls / Dark Souls（已更正：2009（Demon’s Souls）、2011（Dark Souls））：细化成“只掉没花掉的货币，等级和装备保留”（未核验）
- 2023 Lies of P（已核验）：优化掉魂落点至 Boss 门外，消除多余挫败（未核验）

## 会怎么坏

如果掉魂在 Boss 房正中央而玩家进去只想拿完就跑，会把严肃挑战变成尴尬的“进去摸尸退出大法”。

## 对策

像《匹诺曹的谎言》直接把死亡掉落的魂放在 Boss 雾门外侧，保留跑图紧张、去除 Boss 房内垃圾摩擦。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在成功捡回大额掉落魂后的情绪心率骤降（宽慰感）与二次掉光时的失落感形成强记忆锚点，且不引发直接退游。

## 出处线索

- Kahneman & Tversky Prospect Theory (Loss Aversion ~2x Weight) Applied to Souls Design（未核验）
- Hidetaka Miyazaki Interviews on Death as Learning Currency（未核验）

## 示意代码（未经运行验证）

```ts
export function onPlayerDeath(player: Player, pos: Vec3) {
  world.activeBloodstain = { pos, souls: player.souls }; // Overwrites prior unclaimed drop!
  player.souls = 0;
}
```
