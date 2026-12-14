# 据点争夺（Objective Zone Control & Spatial Focal Points）

- 编号：`objective-zone-control`
- 层级：L4 空间与节奏
- 类别：多人目标
- 体验标签：Challenge、Fellowship
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

胜负看据点或推进目标，不看击杀数，队伍因此要围绕地点组织。

## 机制

- 动作：`CONTEST_ZONE(ally_count, enemy_count) -> PROGRESS_METER + OVERTIME_LOCK`
- 输入：胜负由占点/推车/拆包/控龙决定而非单纯人头数；逼迫防守方暴露身位、进攻方协同切入，并在 99% 处触发加时机制。
- 状态流转：SetupPosition -> TradeCooldowns -> ContestZone -> [Overtime? HighTensionClutch]
- 资源流向：Machinations: SpatialPresence -> ObjectiveProgress -> AsymmetricTempoPressure

## 可调参数

- **加时条燃烧加速**（`overtimeBurn`）
  - 参考范围（未核验）：随加时秒数加快离点清零速率
  - 已知例子（未核验）：Overwatch 加时机制造就无数最后 0.1 秒绝地翻盘
- **攻守重生点距离差**（`defenderAdvantage`）
  - 参考范围（未核验）：进攻点 A 离攻方近 / 终点 B 离守方近
  - 已知例子（未核验）：天然制造“开局易推、终点血战”的戏剧曲线

## 关系

- 协同：passive-regen、anti-heal-attrition、elixir-positive-trade、fog-of-war-vision、asymmetric-social-deduction、role-trinity-synergy
- 冲突或张力：无

## 出现与演变

- 1999 Counter-Strike（部分核实）：A/B 双爆破点+40秒拆包时间，确立现代战术射击空间博弈范式（未核验）
- 2007 Team Fortress 2（已核验）：推车(Payload)把静态据点变成沿复杂地形移动的动态战线（未核验）

## 会怎么坏

如果地图只有 1 条狭窄通道(Chokepoint)，防守方无脑架枪叠奶会让整局卡死在门口毫无突破体验。

## 对策

坚持「三线交错 + 至少 1 条高风险绕后侧翼(Flank Route)」并限制奶盾叠加效率。

## 验收假设

阈值没有实测依据，是待验证的假设。

比赛中“翻盘/加时决胜局”占比达到 25%–40%，且团战发生热区 80% 集中在目标点 30 米内。

## 出处线索

- Valve TF2 Payload & Choke-Point Level Telemetry Heatmaps（未核验）
- GDC Level Design Talks on Multi-Lane Sightlines & Defender Spawn Balancing（未核验）

## 示意代码（未经运行验证）

```ts
export function tickZoneControl(allies: number, enemies: number, progress: number, dt: number): number {
  if (allies > 0 && enemies === 0) return Math.min(100, progress + (6 + Math.min(3, allies) * 2) * dt);
  return progress; // Contested state freezes capture and builds climax
}
```
