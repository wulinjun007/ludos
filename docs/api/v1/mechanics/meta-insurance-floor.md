# 保险与保底装备（Risk Insurance & Bankruptcy Floor）

- 编号：`meta-insurance-floor`
- 层级：L5 长线、对抗与生态
- 类别：单局结构
- 体验标签：Submission、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

在高惩罚的全损游戏里留一层保底，既保住赌注的分量，也不至于让人一夜破产直接卸载。

## 机制

- 动作：`INSURE_LOADOUT(fee) + SAFE_POUCH(k_slots) + FREE_SCAV_KIT()`
- 输入：进图前花 15% 保费投保装备（若未被其他玩家捡走则 24h 后邮寄退还）；随身安全箱保底；仓库见底自动发免费救济装。
- 状态流转：HighStakesDeath -> LoseLiquidLoot -> InsuranceReturnsBaseGear -> ImmediateRe-Entry
- 资源流向：Machinations: BankruptcyRisk -> FloorValve(Insurance/Scav) -> Preserves ActivePlayerPool

## 可调参数

- **投保费率（兼货币回收槽）**（`insuranceFeePct`）
  - 参考范围（未核验）：12% – 20% 装备估价
  - 已知例子（未核验）：一石二鸟：既托底防弃坑，又充当全服现金回收槽

## 关系

- 协同：output-rng-crit、extraction-wipe、hard-resource-sink
- 冲突或张力：无

## 出现与演变

- 2003 EVE Online（未核验）：飞船白金保险赔付机制维系全爆太空生态（未核验）
- 2017 Escape from Tarkov（未核验）：Prapor 投保 + Gamma 安全箱 + 免费 Scav 模式构成搜打撤三层护垫（未核验）

## 会怎么坏

若安全箱过大导致所有最值钱的高级物品进图 1 分钟就被塞进安全箱，击杀对手将变得毫无收益，摧毁 PvP 动力。

## 对策

限制核心高价值物品（武器/大件战利品）无法塞入安全箱，或规定放入安全箱后失去“战局内发现(Found in Raid)”高价交易标签。

## 验收假设

阈值没有实测依据，是待验证的假设。

遭遇连续 3 次全损阵亡玩家的 7 日留存率比无兜底对照组高出 ≥ 35%。

## 出处线索

- EVE Online Ship Insurance Economic Sink/Faucet Documentation（未核验）
- Tarkov Insurance & Found-in-Raid (FiR) Anti-Hatchet-Runner Patch History（未核验）

## 示意代码（未经运行验证）

```ts
export function evaluateInsuranceReturn(insuredItems: Item[], lootedByPlayers: Set<string>): Item[] {
  return insuredItems.filter(it => !lootedByPlayers.has(it.id)); // Unlooted gear returns next day
}
```
