# 对称竞技（Zero-Sum Competitive Duel & RPS Yomi Layers）

- 编号：`pvp-zero-sum-duel`
- 层级：L5 长线、对抗与生态
- 类别：对抗平衡
- 体验标签：Challenge、Fellowship
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

用“攻击克投技、投技克防御、防御克攻击”的循环克制和读心博弈，让人类对手成为练不完的对手。

## 机制

- 动作：`PAYOFF_MATRIX(Action_P1, Action_P2) // Mixed-Strategy Nash Equilibrium`
- 输入：任何选项都存在清晰的风险反制手段，不存在无条件最优纯策略；高手胜负取决于对对手习惯的动态读心与反制。
- 状态流转：NeutralFootsies -> ReadOpponentHabit -> CounterPick -> AdvantageState -> Adaptation
- 资源流向：Machinations: PayoffMatrix(ZeroSum) -> YomiLayers(1..N) -> InfiniteSkillCeiling

## 可调参数

- **非对称收益矩阵**（`rpsPayoffAsymmetry`）
  - 参考范围（未核验）：反制猜对回报 > 常规安全招
  - 已知例子（未核验）：Street Fighter 凹升龙风险极高但可震慑对手无脑压起身
- **实力匹配收敛算法**（`matchmakingAlgo`）
  - 参考范围（未核验）：Glicko-2 / TrueSkill 2
  - 已知例子（未核验）：让绝大多数玩家稳定处于 48%–52% 势均力敌心流带

## 关系

- 协同：anti-heal-attrition、elixir-positive-trade、pseudo-random-prd、fog-of-war-vision、shrinking-zone、bounty-shutdown-sink、kill-snowball-bounty
- 冲突或张力：passive-regen、exponential-multiplier-scaling

## 出现与演变

- 1991 Street Fighter II（已核验）：确立立回(Footsies)+投防打循环猜拳与读心(Yomi)现代竞技语法（未核验）
- 1998 StarCraft: Brood War（已核验）：三个阵营各不相同却保持平衡，成了电竞长期平衡的一个参照（未核验）

## 会怎么坏

若存在单一无克制强势解法（纳什纯策略坍塌）或匹配系统失衡，竞技生态会在两周内彻底僵死。

## 对策

建立高频遥测胜率/出场率监控 + 小幅微调平衡补丁 + 为低胜率对局保留高光个人成就反馈。

## 验收假设

阈值没有实测依据，是待验证的假设。

顶级天梯中没有任何单一角色/武器同时拥有 > 55% 胜率且 > 25% 出场率。

## 出处线索

- David Sirlin《Playing to Win》& Yomi Layer Theory（未核验）
- Microsoft Research《TrueSkill 2: An Improved Bayesian Skill Rating System》(2018)（未核验）

## 示意代码（未经运行验证）

```ts
// Classic Fighting Game RPS Payoff Matrix (Strike / Throw / Guard)
const PAYOFF = { STRIKE: { STRIKE: 0, THROW: +25, GUARD: -10 }, THROW: { STRIKE: -25, THROW: 0, GUARD: +18 }, GUARD: { STRIKE: +10, THROW: -18, GUARD: 0 } };
export const resolveYomi = (a: keyof typeof PAYOFF, b: keyof typeof PAYOFF) => PAYOFF[a][b];
```
