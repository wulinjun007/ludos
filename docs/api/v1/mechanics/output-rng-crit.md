# 决策后随机（Output Randomness (Post-Decision Roll)）

- 编号：`output-rng-crit`
- 层级：L3 信息与不确定性
- 类别：随机
- 体验标签：Sensation、Narrative、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

随机发生在做决定之后（命中、暴击），同一套操作可能出不同的结果。

## 机制

- 动作：`CHOOSE_ACTION() -> ROLL_OUTCOME(p_hit, p_crit)`
- 输入：玩家锁定目标并提交指令后，系统抽取随机数判定命中、未命中或暴击倍率。
- 状态流转：PlayerCommits -> RNGRoll -> [Hit/Crit: HighDrama | Miss: PlanShattered]
- 资源流向：Machinations: PlayerDecision -> StochasticGate(Post-Choice) -> HighVariancePayoff

## 可调参数

- **安全方差边界**（`varianceBand`）
  - 参考范围（未核验）：±15% 浮动 或 暴击 1.5x–2.0x
  - 已知例子（未核验）：小方差增戏剧性；二元 0%/100% 命中极易引发暴怒
- **人类概率错觉修正**（`psychologicalBias`）
  - 参考范围（未核验）：Fire Emblem 2RN 双骰均值系统
  - 已知例子（未核验）：显示 85% 实际命中 95.3%，贴合人类主观体感

## 关系

- 协同：pseudo-random-prd、stress-affliction-spiral、meta-insurance-floor
- 冲突或张力：parry-deflection、permadeath-run、extraction-wipe、deterministic-preview、stress-affliction-spiral、corpse-run-tension

## 出现与演变

- 1974 Dungeons & Dragons（未核验）：D20 检定成了后来 RPG 里输出随机的源头（未核验）
- 2002 Fire Emblem 封印之剑（未核验）：发明隐藏 2RN 双随机数取均值机制，驯服人类概率直觉偏差（未核验）

## 会怎么坏

与永久死亡或一击必杀叠加时，95% 贴脸 Miss 会直接摧毁玩家的因果正义感（经典 XCOM 梗）。

## 对策

改用 Fire Emblem 2RN 双骰加权 / Dota 2 伪随机分布(PRD) / 或取消 Miss 改为“擦伤半伤 vs 全伤”。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家连续遭遇 ≥ 2 次“高概率(>85%)完全落空且致死”的极端事件比例必须 < 0.5%。

## 出处线索

- Serenes Forest: Fire Emblem True Hit (2RN) Probability Distribution Table（未核验）
- Sid Meier GDC 2010《Everything You Know Is Wrong》on Player Probability Psychology（未核验）

## 示意代码（未经运行验证）

```ts
// Fire Emblem 2RN True-Hit: rolls 2 numbers and averages them to bend extreme frustration
export function rollTrueHit2RN(displayedChance: number): boolean {
  const avgRoll = (Math.random() * 100 + Math.random() * 100) / 2;
  return avgRoll < displayedChance;
}
```
