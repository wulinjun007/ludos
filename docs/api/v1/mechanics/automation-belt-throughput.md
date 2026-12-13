# 传送带产能（Logistics Throughput & Backpressure Automation）

- 编号：`automation-belt-throughput`
- 层级：L2 资源与成长经济
- 类别：生产系统
- 体验标签：Discovery、Expression、Submission
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

解决一个产能瓶颈，下游就会冒出下一个，玩家一直有东西可优化。

## 机制

- 动作：`FLOW(Producer_r1 -> Belt_cap -> Consumer_r2) => BOTTLENECK_SHIFT`
- 输入：传送带具备物理带宽上限(如 15/30/45 items/s)；下游堵塞自动反压停机，上游缺料暴露产线缺口。
- 状态流转：ManualCraft -> AutomateStageN -> ThroughputSpike -> NewBottleneckExposed -> ExpandGrid
- 资源流向：Machinations: Multi-Stage Directed Flow Graph with Capacity Constraints & Backpressure

## 可调参数

- **传送带物理带宽**（`beltThroughput`）
  - 参考范围（未核验）：15 / 30 / 45 items/sec
  - 已知例子（未核验）：Factorio 蓝图比率学(如 3 铜线机配 2 绿板机)构成数学美学
- **刻意非整数配比**（`ratioTension`）
  - 参考范围（未核验）：3:2 / 5:6 等质数比
  - 已知例子（未核验）：故意制造微小配比摩擦激发布局巧思

## 关系

- 协同：deterministic-crafting-converter、sandbox-emergent-affordance、hard-resource-sink
- 冲突或张力：parry-deflection、commitment-animation

## 出现与演变

- 2016 Factorio 异星工厂（未核验）：以工业级算法优化和传送带反压物理，开宗立派（未核验）
- 2021 Dyson Sphere Program 戴森球计划（未核验）：把物流网升维至跨行星星际物流塔与宏大戴森球视觉正反馈（未核验）

## 会怎么坏

后期建筑数量飙升到十万级后，单线程对象模拟卡顿成幻灯片，且重复手动铺设百台机器极度枯燥。

## 对策

必须在中后期解锁「蓝图复制 + 建设机器人」把玩家从体操作工升维成系统架构师，并用无消耗重拆鼓励重构。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在 20 小时内至少自发推倒并重构主产线 ≥ 2 次，且单次“再修最后一个瓶颈”导致超时游玩率 > 70%。

## 出处线索

- Wube Software《Factorio Friday Facts (FFF)》#176 Belt Optimization & #360 Logistics Archive（未核验）
- Factorio Exact Recipe Ratio Math (e.g. 3 Copper Cable : 2 Electronic Circuit)（未核验）

## 示意代码（未经运行验证）

```ts
export function stepBeltSegment(rateIn: number, beltCap: number, downstreamFree: number): number {
  return Math.min(rateIn, beltCap, downstreamFree); // Natural backpressure without waste
}
```
