# 玩家交易行（Global Free-Market Auction House）

- 编号：`free-market-auction`
- 层级：L2 资源与成长经济
- 类别：经济平衡
- 体验标签：Fellowship、Discovery、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

玩家之间可以自由挂单交易，挖矿、做装备、倒卖各成一职。

## 机制

- 动作：`MATCH_ORDER(Bid, Ask) - MARKET_TAX`
- 输入：全服玩家挂单买卖非绑定资产；价格由供需决定，成交快。
- 状态流转：FarmLoot -> ListOnMarket -> GlobalPriceDiscovery -> InstantGearUpgrade
- 资源流向：Machinations: GlobalSupplyPooling -> LiquidityAcceleration -> PriceCompression(WithoutSinks!)

## 可调参数

- **市场摩擦系数**（`frictionLevel`）
  - 参考范围（未核验）：全服一键秒买 vs 区域独立市场 vs 面对面交易
  - 已知例子（未核验）：Albion Online 刻意按城市隔离拍卖行，制造真实“运货跑商劫镖”玩法
- **装备绑定策略**（`bindPolicy`）
  - 参考范围（未核验）：拾取绑定(BoP) / 装备绑定(BoE) / 永不绑定(全爆)
  - 已知例子（未核验）：无 BoE/全爆销毁槽的一键拍卖行必毁刷宝游戏

## 关系

- 协同：hard-resource-sink、extraction-wipe、seasonal-ladder-reset
- 冲突或张力：exponential-multiplier-scaling、interest-compound-economy、loot-tier-gacha、meta-progression-unlock

## 出现与演变

- 2003 EVE Online（已核验）：区域独立订单簿催生吉他(Jita)星际金融中心与真实商战（未核验）
- 2012 Diablo III (反面教材)（已核验）：无硬销毁槽+全服一键拍卖行击穿 ARPG 核心循环，2014 永久关闭（未核验）
- 2017 Albion Online（已核验）：黑区全爆销毁 + 城市独立市场，验证自由市场与刷宝共存条件（未核验）

## 会怎么坏

零摩擦全服交易行 + 无硬销毁槽 = 全服最强装备价格雪崩、工作室脚本垄断、玩家变成“盯盘炒股模拟器”（暗黑3 2012 惨案）。

## 对策

必须配套「至少一项硬销毁槽（装备绑定/全掉落损毁/赛季重置）」或「空间隔离市场摩擦（Albion 跨城押镖）」。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家通过自己游玩产出的装备使用占比应 > 40%，而非 99% 全靠买地板价二手货。

## 出处线索

- GDC 2015 Joshua Mosqueira《Diablo III Reaper of Souls Postmortem》（未核验）
- Albion Online Dev Talks on Localized Markets & Full-Loot Sinks（未核验）

## 示意代码（未经运行验证）

```ts
export function settleMarketTrade(price: number, taxRate = 0.08): { sellerNet: number; burnedSink: number } {
  const burnedSink = Math.round(price * taxRate);
  return { sellerNet: price - burnedSink, burnedSink };
}
```
