# 资源回收（Irreversible Hard Resource Sink）

- 编号：`hard-resource-sink`
- 层级：L2 资源与成长经济
- 类别：经济平衡
- 体验标签：Challenge、Submission
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

持续产出的游戏里货币会贬值，需要真正销毁资源的渠道来维持价格。

## 机制

- 动作：`PERMANENT_DESTROY(item | currency) -> STATUS_OR_CHANCE_CONVERT`
- 输入：通过装备击毁全爆(EVE)、洗词条高额销毁(PoE 通货直接消耗)、交易行税率、耐久报废或声望捐献将存量永久移出经济体。
- 状态流转：SurplusSupply -> HardSinkBurn -> ScarcityRestored -> ProductionRemainsValuable
- 资源流向：Machinations: Mandatory Drain(t) >= Source(t) * EquilibriumFactor

## 可调参数

- **目标回收/产出比**（`sinkToFaucetRatio`）
  - 参考范围（未核验）：0.88 – 1.02 (成熟服)
  - 已知例子（未核验）：EVE Online Monthly Economic Report 公开监控 ISK 产出/回收比
- **交易行系统税**（`taxRate`）
  - 参考范围（未核验）：5% – 15%
  - 已知例子（未核验）：WoW / Albion 拍卖行手续费是基础静态稳压阀

## 关系

- 协同：socket-combinatorics、automation-belt-throughput、free-market-auction、extraction-wipe、durability-attrition、meta-insurance-floor、seasonal-ladder-reset
- 冲突或张力：无

## 出现与演变

- 2003 EVE Online（已核验）：飞船击毁永久爆毁 + 聘请现实经济学博士发布月度经济报告(MER)（未核验）
- 2013 Path of Exile（已核验）：取消金币，一切货币本身即洗装备硬耗材，彻底根治通货膨胀（未核验）

## 会怎么坏

若回收槽全是“强迫交修理费”这类纯负面税，玩家只会感到恶心；而纯外观槽又吸不动工作室印钞量。

## 对策

让回收本身也有吸引力，例如 PoE 的混沌石既是货币又是洗装备的材料，或者靠全掉落 PvP 自然消耗装备。

## 验收假设

阈值没有实测依据，是待验证的假设。

运行 90 天后，基础资源相对核心锚定物的汇率通胀波动控制在 ±25% 以内。

## 出处线索

- CCP Games《EVE Online Monthly Economic Report (MER)》Primary Macro-Economy Telemetry（未核验）
- GDC 2012 Dr. Eyjólfur Guðmundsson《Economics of Virtual Worlds》（未核验）

## 示意代码（未经运行验证）

```ts
export function economyInflationIndex(faucetPerDay: number, sinkPerDay: number): number {
  return (faucetPerDay - sinkPerDay) / Math.max(1, faucetPerDay); // Healthy range: [-0.05, +0.10]
}
```
