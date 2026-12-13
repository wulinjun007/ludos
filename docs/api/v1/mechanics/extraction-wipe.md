# 搜打撤（Extraction Risk-Curve & Full-Loot Wipe）

- 编号：`extraction-wipe`
- 层级：L4 空间与节奏
- 类别：死亡惩罚
- 体验标签：Sensation、Challenge、Fellowship
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

带出去才算你的，死了就全没，所以每一秒搜刮都有代价；在同一张有其他玩家的地图上，背叛、停火和见好就收会自己冒出来。

## 机制

- 动作：`ENTER_WITH_GEAR(Risk) -> LOOT_ACCUMULATE -> REACH_EXTRACT(KeepAll) | DIE(LoseAll)`
- 输入：玩家自主决定带多少昂贵装备进局(自选筹码)；局内越贪心包里越值钱，脚步声与撤离倒计时引发全图高价值狙击。
- 状态流转：GearUp(BetSize) -> RaidLoot(GrowingExposure) -> ExtractSignal(HighTension) -> BankOrWipe
- 资源流向：Machinations: PlayerGearStake -> HighRiskPvPvE -> HardGearSink + MassiveDopamineSpike

## 可调参数

- **安全箱保底格数**（`safePouchSlots`）
  - 参考范围（未核验）：2–6 格死亡不掉落
  - 已知例子（未核验）：Escape from Tarkov 安全箱缓冲极端破产绝望，保留底线正反馈
- **撤离点倒计时暴露窗**（`extractTimeSec`）
  - 参考范围（未核验）：7 – 30 秒 (含拉闸全图警报)
  - 已知例子（未核验）：最后 10 秒最紧张

## 关系

- 协同：hard-resource-sink、free-market-auction、fog-of-war-vision、shrinking-zone、oxygen-depth-tether、meta-insurance-floor
- 冲突或张力：output-rng-crit、passive-regen

## 出现与演变

- 2016 The Division Dark Zone（未核验）：首次将暗区掠夺与直升机拉绳撤离带入主流视野（未核验）
- 2017 Escape from Tarkov 逃离塔科夫（未核验）：把自选进局筹码、安全箱、跳蚤市场与 Scav 拾荒整合为“搜打撤”完整品类（未核验）
- 2023 Dark and Darker / 暗区突围（未核验）：向奇幻冷兵器与移动端轻度化跨品类扩散（未核验）

## 会怎么坏

若无保底保险/低保跑刀机制且外挂横行，底层玩家连输 3 局彻底破产后瞬间永久退游，生态池枯竭。

## 对策

必须内置「安全箱 + 免费拾荒者模式(Scav Run) + 装备分级战备匹配区间 + 强反外挂/死亡回放补偿」。

## 验收假设

阈值没有实测依据，是待验证的假设。

破产玩家通过免费低保局在 2 局内恢复常规进图战力的成功率 ≥ 85%；撤离率维持在 35%–55% 张力区间。

## 出处线索

- Battlestate Games Tarkov Risk/Scav/Insurance Loop Structural Analysis（未核验）
- GDC 2023–2025 Extraction Genre Economy & Retention Postmortems（未核验）

## 示意代码（未经运行验证）

```ts
export function resolveRaidEnd(extracted: boolean, gear: Item[], loot: Item[], safeBox: Item[]) {
  if (extracted) return [...gear, ...loot, ...safeBox];
  return [...safeBox]; // Everything outside safeBox enters the world loot/sink ecosystem
}
```
