# 伪随机分布（Pseudo-Random Distribution (PRD)）

- 编号：`pseudo-random-prd`
- 层级：L3 信息与不确定性
- 类别：随机
- 体验标签：Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

触发过的概率会重置，一直没触发则更容易触发，减少连续暴击或连续不出。

## 机制

- 动作：`P(N) = min(1.0, C * N); reset N=1 on proc, N++ on miss`
- 输入：第 1 次触发概率低于标称值(C)，每次未触发概率线性叠加 +C，一旦触发立刻重置 N=1，长期均值仍严格等于标称概率 P。
- 状态流转：Miss(N=1, P=C) -> Miss(N=2, P=2C) -> ... -> Proc -> Reset(N=1)
- 资源流向：Machinations: NegativeAutocorrelation -> SmoothVariance -> FairCompetitiveSkill

## 可调参数

- **PRD 常数 C (对应标称 25%)**（`cConstant`）
  - 参考范围（未核验）：P=25% => C ≈ 0.084744
  - 已知例子（未核验）：Dota 2 / Warcraft III 核心暴击与重击底层公式
- **理论最大连续未触发**（`maxDryStreak`）
  - 参考范围（未核验）：ceil(1 / C) 次必出
  - 已知例子（未核验）：25% 暴击最多 12 刀必暴，而纯随机 12 刀不暴概率达 3.2%

## 关系

- 协同：output-rng-crit、pvp-zero-sum-duel、loot-tier-gacha
- 冲突或张力：无

## 出现与演变

- 2002 Warcraft III（未核验）：暴雪首次在 RTS 引擎底层实装 PRD 驯服剑圣致命一击方差（未核验）
- 2013 Dota 2（未核验）：全面将暴击、眩晕、闪避迁移至精确 PRD 常数表（未核验）

## 会怎么坏

高手可故意“对小兵空砍 3 刀不出暴击来垫刀(Priming)”，然后闪现秒杀敌方英雄（Dota 2 幻影刺客经典垫刀技）。

## 对策

PVP 竞技中可决定是拥抱“垫刀深度”，还是按目标/脱战 5 秒后重置计数防提前蓄刀。

## 验收假设

阈值没有实测依据，是待验证的假设。

10 万次模拟下长期触发频率与标称值误差 < 0.1%，且连串方差比纯独立随机下降 ≥ 40%。

## 出处线索

- Liquipedia / Dota 2 Wiki: Exact PRD Constant Table (P=5%..85% analytical C solutions)（未核验）
- Warcraft III Engine Reverse-Engineered Critical Strike Algorithm（未核验）

## 示意代码（未经运行验证）

```ts
// Exact PRD solver & roller (for nominal 25%, C = 0.084744)
export function rollPRD(state: { misses: number }, C = 0.084744): boolean {
  const proc = Math.random() < Math.min(1, C * (state.misses + 1));
  state.misses = proc ? 0 : state.misses + 1;
  return proc;
}
```
