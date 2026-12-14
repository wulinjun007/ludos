# 赛季重置（Seasonal Ladder Reset & Fresh Economy Cycle）

- 编号：`seasonal-ladder-reset`
- 层级：L5 长线、对抗与生态
- 类别：单局结构
- 体验标签：Discovery、Fellowship、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

每隔几个月开一个新赛季，进度和经济重新开始，新老玩家站上同一条起跑线。

## 机制

- 动作：`ARCHIVE_OLD_REALM() -> LAUNCH_FRESH_LEAGUE(new_mechanic_M, zero_economy)`
- 输入：旧角色保留在永久区，不删；新赛季开一个干净的经济环境，并加入一个当季专属的新机制。
- 状态流转：PeakLaunch -> 6WeekEconomyMaturity -> Saturation -> FreshSeasonHypeLoop
- 资源流向：Machinations: PeriodicMacroReset -> Restores Day-1 Scarcity & Social Buzz

## 可调参数

- **黄金赛季周期**（`cadenceMonths`）
  - 参考范围（未核验）：3 – 4 个月
  - 已知例子（未核验）：Path of Exile 13 周周期创造长达 11 年的持续增长脉冲曲线

## 关系

- 协同：socket-combinatorics、free-market-auction、loot-tier-gacha、hard-resource-sink
- 冲突或张力：无

## 出现与演变

- 2003 Diablo II Ladder 1.10（无法核验）：天梯赛季重置与专属符文之语开启周期制刷宝浪潮（未核验）
- 2013 Path of Exile（已核验）：把“13 周赛季实验场 + 择优并入主线”打磨成全球最稳健长线模式（未核验）

## 会怎么坏

如果重置只是清空进度、新东西不够，玩家会觉得只是被逼着重刷一遍。

## 对策

每赛季必须交付至少 1 套改变核心构筑逻辑的新机制（并在赛季末择优吸收进永久核心库），且永久保留外观与图鉴。

## 验收假设

阈值没有实测依据，是待验证的假设。

连续 4 个赛季开服首周峰值在线人数呈平稳或上升脉冲，而非单调衰减。

## 出处线索

- GDC 2019 Chris Wilson《Designing Path of Exile to Be Played Forever》SteamDB Concurrency Graphs（部分核实）
- Rust / Escape from Tarkov Wipe Cycle Player Retention Telemetry（未核验）

## 示意代码（未经运行验证）

```ts
export function rolloverSeason(seasonNum: number, players: Account[]) {
  players.forEach(p => { p.standardVault.push(...p.leagueStash); p.leagueStash = []; });
  return { leagueId: `S${seasonNum + 1}`, economyInflation: 0 };
}
```
