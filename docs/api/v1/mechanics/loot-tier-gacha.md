# 掉落分级（Tiered Loot Table & Variable-Ratio Reward）

- 编号：`loot-tier-gacha`
- 层级：L3 信息与不确定性
- 类别：随机
- 体验标签：Sensation、Fantasy、Submission
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

掉落按稀有度分级、各有一定概率，玩家为了稀有掉落反复去刷。

## 机制

- 动作：`SAMPLE_LOOT(TreasureClass) -> ROLL_RARITY -> ROLL_AFFIXES(k)`
- 输入：击杀/开箱按嵌套掉落表(TreasureClass)逐层抽取品类、稀有度(白/蓝/黄/橙/暗金)与随机词条范围。
- 状态流转：KillBoss -> DropBeamAndChime -> IdentifyMystery -> [Upgrade? DopaminePeak : Salvage]
- 资源流向：Machinations: CombatEffort -> StochasticLootTable -> GearPower↑ -> HarderContent

## 可调参数

- **核心高光掉落间隔**（`legendaryDropRate`）
  - 参考范围（未核验）：每 15–30 分钟 1 次高光视觉反馈
  - 已知例子（未核验）：Diablo III Loot 2.0 大幅抬升掉率频率，把深度移向词条构筑
- **智能职业偏向权重**（`smartLootBias`）
  - 参考范围（未核验）：80%–85% 契合当前职业
  - 已知例子（未核验）：防止连出 10 件别职业废装引发弃坑

## 关系

- 协同：deterministic-crafting-converter、soft-pity-curve、pseudo-random-prd、socket-combinatorics、seasonal-ladder-reset
- 冲突或张力：free-market-auction、permadeath-run、knowledge-gate-metroidbrainia

## 出现与演变

- 1996 Diablo / Diablo II（已更正：1997（Diablo）、2000（Diablo II））：TreasureClassEx 嵌套掉落表+彩光音效定义全球刷宝心理学（未核验）
- 2014 Diablo III: Reaper of Souls（已核验）：Smart Loot 2.0 拯救口碑，确立现代刷宝掉率体感标准（未核验）

## 会怎么坏

掉率过低触发非酋枯竭（圣歌惨案）；掉率过高且无词条筛选器则引发“垃圾鉴定疲劳症”。

## 对策

必须绑定「保底/定点合成安全网 + 智能过滤拾取器 + 词条转化构筑价值（而非纯加 1% 攻击）」。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家连续 60 分钟刷图无任何有感知进度提升的比例必须 < 5%。

## 出处线索

- Diablo II Original Data File: TreasureClassEx.txt & ItemRatio.txt（未核验）
- GDC 2015 Travis Day《Loot 2.0: Smart Drops & Reward Pacing》（未核验）

## 示意代码（未经运行验证）

```ts
export function rollLootRarity(r = Math.random()): 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' {
  if (r < 0.03) return 'LEGENDARY';
  if (r < 0.16) return 'EPIC';
  if (r < 0.48) return 'RARE';
  return 'COMMON';
}
```
