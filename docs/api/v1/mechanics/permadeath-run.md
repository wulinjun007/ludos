# 永久死亡（Permadeath Single-Run Reset）

- 编号：`permadeath-run`
- 层级：L5 长线、对抗与生态
- 类别：单局结构
- 体验标签：Challenge、Discovery、Narrative
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

死了就重开，这一局的一切都清零，所以单局里可以给很大胆的构筑。

## 机制

- 动作：`ON_RUN_END() => WIPE_BUILD_AND_LEVEL() -> NEW_SEED_RUN()`
- 输入：角色死亡即本局构筑、道具、进度全部清零，从第 1 层重新生成随机地图开跑。
- 状态流转：FreshRun -> SnowballBuild -> WinOrDie -> CleanSlate -> NextDistinctStory
- 资源流向：Machinations: HardRunReset -> Eliminates Long-Term Inflation -> Enables Extreme Power Spikes

## 可调参数

- **黄金单局时长**（`runDurationMin`）
  - 参考范围（未核验）：25 – 55 分钟
  - 已知例子（未核验）：超过 90 分钟的永久死亡会显著放大重开倦怠感

## 关系

- 协同：exponential-multiplier-scaling、stress-affliction-spiral、deckbuilding-cycle、input-rng-draw、meta-progression-unlock
- 冲突或张力：output-rng-crit、loot-tier-gacha

## 出现与演变

- 1980 Rogue（已核验）：ASCII 字符随机地牢+永久死亡开创整条 Roguelike 血脉（未核验）
- 2008 Spelunky（已核验）：Derek Yu 将永久死亡与即时动作平台结合，开启现代肉鸽黄金时代（未核验）

## 会怎么坏

纯硬核零继承(Traditional Roguelike)在前 5 局连续惨死时，容易让泛用户产生“白玩 2 小时毫无收获”的虚无感。

## 对策

区分「横向解锁池（新卡牌/新武器/剧情对话，如 Hades/杀戮尖塔）」与「纵向数值膨胀」，优先用横向丰富度驱动重开。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在单局阵亡后的 10 秒内直接点击“再来一局(One More Run)”的比率 ≥ 55%。

## 出处线索

- Derek Yu《Spelunky》(Boss Fight Books, 2016) Primary Design Reflections（未核验）
- Berlin Interpretation of Roguelikes (2008)（未核验）

## 示意代码（未经运行验证）

```ts
export function startNewRun(metaPool: UnlockPool, seed = Date.now()) {
  return { seed, floor: 1, hp: 80, deck: createStarterDeck(), availableRewards: metaPool.unlockedIds };
}
```
