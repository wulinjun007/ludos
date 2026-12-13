# 费用交换（Real-Time Elixir Tempo & Positive Trade）

- 编号：`elixir-positive-trade`
- 层级：L2 资源与成长经济
- 类别：即时经济
- 体验标签：Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

把卡牌的法力值搬进实时对战：费用满了会溢出，用 3 费解掉 5 费就赚了差价，一局大约 3 分钟。

## 机制

- 动作：`SPEND_ELIXIR(cost) -> COUNTER_WITH_LOWER_COST(ΔElixir > 0)`
- 输入：双方以完全相同的速率匀速生成圣水(上限 10)；用低费牌+防御塔协助解掉敌方高费推进即赚得费用差，反推致胜。
- 状态流转：ElixirRegen(1/2.8s) -> [Overflow? WastedTempo] -> CardDeploy -> PositiveTrade(+2) -> CounterPush
- 资源流向：Machinations: SymmetricSource(Time) -> CappedPool(10) -> AsymmetricEfficiencyTrade

## 可调参数

- **圣水生成速率**（`regenIntervalSec`）
  - 参考范围（未核验）：常规 2.8s/费 → 末段双倍 1.4s/费 → 三倍 0.9s/费
  - 已知例子（未核验）：Clash Royale 末分钟双倍圣水强制终结僵局
- **溢出硬上限**（`maxPool`）
  - 参考范围（未核验）：10 费
  - 已知例子（未核验）：惩罚双方开局干等不动

## 关系

- 协同：pvp-zero-sum-duel、deckbuilding-cycle、objective-zone-control
- 冲突或张力：passive-regen

## 出现与演变

- 2016 Clash Royale 皇室战争（未核验）：将炉石费用+塔防+RTS 微操压缩进 3 分钟竖屏单局奇迹（未核验）

## 会怎么坏

若防御塔火力过强导致“先手出牌必吃亏”，高分段双方会演变成死等满费发呆的自闭龟缩局。

## 对策

设计建筑类卡随时间自动掉血 + 末分钟 2x/3x 费用加速 + 决胜时刻自动扣血(Tiebreaker)。

## 验收假设

阈值没有实测依据，是待验证的假设。

3 分钟对局内双方累计圣水溢出浪费时长均 < 8 秒，胜负分出率 > 92%。

## 出处线索

- Supercell Clash Royale Official Elixir Rate & Double-Elixir Pacing Spec（未核验）
- GDC 2017 Mobile Competitive Pacing Postmortems（未核验）

## 示意代码（未经运行验证）

```ts
export function tickElixir(pool: number, dt: number, elapsedSec: number): number {
  const rate = elapsedSec >= 180 ? 1 / 0.9 : elapsedSec >= 120 ? 1 / 1.4 : 1 / 2.8;
  return Math.min(10, pool + rate * dt);
}
```
