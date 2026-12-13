# 氧气与深度（Oxygen / Fuel Depth Tether Tension）

- 编号：`oxygen-depth-tether`
- 层级：L4 空间与节奏
- 类别：节奏控制
- 体验标签：Discovery、Sensation、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

用一个只减不增的计时器，把“再往深处探一点拿宝藏”和“马上回头保命”绑在一起。

## 机制

- 动作：`DIVE_DEEP(depth) => DRAIN_RATE(depth)↑; MUST_RETURN_BEFORE(O2 == 0)`
- 输入：离开安全锚点（水面/潜艇/营火）后持续消耗氧气或火把；越深收益越丰厚且返航所需预留时间越长。
- 状态流转：SafeAnchor -> PushDeeper(Greed) -> HalfTankWarning -> EmergencyAscent -> BreathRelief
- 资源流向：Machinations: DistanceFromHome -> AsymmetricDrain -> PushYourLuck Tension

## 可调参数

- **深度消耗加速曲线**（`depthPressureCurve`）
  - 参考范围（未核验）：浅层 1x / 100m 1.5x / 200m+ 2.5x
  - 已知例子（未核验）：Subnautica 随水深增大耗氧倍增，倒逼升级载具与氧气瓶
- **30秒警报听觉锚点**（`audioHeartbeat`）
  - 参考范围（未核验）：语音提示 "30 Seconds" + 低沉窒息滤镜
  - 已知例子（未核验）：把剩余资源转化为强烈生理紧张体验

## 关系

- 协同：extraction-wipe、deterministic-crafting-converter、ability-gate-metroidvania
- 冲突或张力：passive-regen

## 出现与演变

- 2018 Subnautica 深海迷航（未核验）：把氧气、水深和载具耐压深度做成不带战斗的恐怖探索（未核验）
- 2023 Dave the Diver 潜水员戴夫（未核验）：用“氧气即血条 + 负重减速”打造轻松上头的深海捕鱼撤离环（未核验）

## 会怎么坏

如果往返安全点毫无变化且耗时 5 分钟，就会沦为极其折磨人的“往返跑腿模拟器”。

## 对策

让装备升级不断前移你的“移动安全锚点”（如《深海迷航》先做海蛾号、再造独眼巨人号移动基地），拓展探索半径。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在氧气剩余 < 15% 时惊险脱险的“擦边球体验”每小时至少出现 2 次。

## 出处线索

- Unknown Worlds Subnautica Depth Efficiency & Crush-Depth Progression Curves（未核验）
- GDC 2019 Jonas Boetel on Environmental Tension Without Combat（未核验）

## 示意代码（未经运行验证）

```ts
export function oxygenDrainPerSec(depthMeters: number): number {
  return depthMeters > 200 ? 3.0 : depthMeters > 100 ? 1.8 : 1.0;
}
```
