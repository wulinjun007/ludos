# 保底合成（Deterministic Crafting & Bad-Luck Converter）

- 编号：`deterministic-crafting-converter`
- 层级：L2 资源与成长经济
- 类别：经济平衡
- 体验标签：Discovery、Submission
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

重复的废掉落可以拆成材料，攒够就能直接合成想要的装备，给随机掉落兜底。

## 机制

- 动作：`DISENCHANT(unwanted_drops) -> Dust -> CRAFT_EXACT(target_item)`
- 输入：任何重复或不适配流派的随机掉落均可按比例转化为通用素材，凑齐定额后 100% 定点合成目标核心件。
- 状态流转：RandomDrop(Miss) -> SalvageToCurrency -> Accumulate -> DeterministicTargetCraft
- 资源流向：Machinations: HighVarianceLoot -> Converter(Salvage) -> LinearGuaranteedProgress

## 可调参数

- **拆合转化比**（`salvageRatio`）
  - 参考范围（未核验）：4:1 (炉石奥术之尘) – 10:1
  - 已知例子（未核验）：炉石传说明确把最高方差收敛在 4 张橙卡必换任意指定橙
- **纯保底合成所需局数**（`targetRunsCap`）
  - 参考范围（未核验）：期望掉落局数的 2.5x – 3.5x
  - 已知例子（未核验）：既保留直出惊喜，又消灭极端非酋

## 关系

- 协同：part-break-stagger、automation-belt-throughput、loot-tier-gacha、soft-pity-curve、oxygen-depth-tether
- 冲突或张力：无

## 出现与演变

- 2004 Monster Hunter（未核验）：部位素材+保底天麟交换券构建确定性刷怪盼头（未核验）
- 2014 Hearthstone 炉石传说（未核验）：奥术之尘 4:1 拆合系统成为数字卡牌标准方差安全网（未核验）

## 会怎么坏

如果直接合成太便宜，开箱出稀有的惊喜就没了，会变成按部就班地攒材料。

## 对策

将定点锻造定在“基础毕业可用”，保留极品词条/异画外观依赖高光直出或高风险二次洗练。

## 验收假设

阈值没有实测依据，是待验证的假设。

随机掉落直出占比维持在 55%–70%，保底合成占比 30%–45%（惊喜与兜底黄金分割）。

## 出处线索

- Hearthstone Dust Economy Ratio Analysis (1600 Craft / 400 Disenchant)（未核验）
- Diablo III Kanai’s Cube & Loot 2.0 Deterministic Agency Postmortem（未核验）

## 示意代码（未经运行验证）

```ts
export function salvageAndCraft(dust: number, dupes: number, cost = 1600, yieldPer = 400) {
  const totalDust = dust + dupes * yieldPer;
  return { canCraftExact: totalDust >= cost, remainingDust: totalDust - (totalDust >= cost ? cost : 0) };
}
```
