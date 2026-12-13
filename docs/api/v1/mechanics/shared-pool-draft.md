# 共享卡池（Shared-Pool Drafting & Self-Balancing Meta）

- 编号：`shared-pool-draft`
- 层级：L3 信息与不确定性
- 类别：博弈
- 体验标签：Challenge、Fellowship、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

所有玩家从同一个卡池里抽卡，抢同一个套路的人越多，每个人抽到的概率越低。

## 机制

- 动作：`DRAW_FROM_SHARED_URN(pool_counts) -> REDUCE_SUPPLY_FOR_ALL`
- 输入：全场 8 名玩家从同一个有限棋子池抽卡（如 5 费卡全池仅 9 张）；侦查发现 3 家同行时，反向走冷门阵容反而轻松三星。
- 状态流转：ScoutOpponents -> DetectContestedBuild -> PivotToOpenLine -> HigherRollOdds
- 资源流向：Machinations: FiniteSharedPool -> NegativeFeedback(CrowdingPenalty) -> DynamicMetaDiversity

## 可调参数

- **各费卡池总量**（`poolSizesByTier`）
  - 参考范围（未核验）：1费:30 / 2费:25 / 3费:18 / 4费:10 / 5费:9
  - 已知例子（未核验）：TFT Set 10+ 精准卡池数确保 5 费三星极难被两家同时追出

## 关系

- 协同：interest-compound-economy、turn-based-phase-split、rubber-banding-comeback
- 冲突或张力：无

## 出现与演变

- 1993 Magic: The Gathering Booster Draft（未核验）：轮抽信息信号传递奠定共享池博弈理论（未核验）
- 2019 Dota Auto Chess / TFT（未核验）：把有限共享牌池做成 8 人实时经济博弈大逃杀（未核验）

## 会怎么坏

如果版本某单一阵容强度超模 30% 以上，即使 4 家硬抢仍能包揽前四，共享池自平衡就会失效。

## 对策

确保冷门三星四费阵容的理论强度压制两家互卡的两星热门阵容，并让侦查切屏操作 0.2 秒丝滑顺畅。

## 验收假设

阈值没有实测依据，是待验证的假设。

单场 8 人对局中最终前 4 名阵容重叠度 < 25%，主流环境不存在单一阵容出场率 > 35%。

## 出处线索

- Riot Games TFT Bag Size & Odds Table by Level (Published Official Reference)（未核验）
- MTG Drafting Signal Theory (Ben Stark / Sam Black)（未核验）

## 示意代码（未经运行验证）

```ts
export function drawFromSharedPool(pool: Record<string, number>, tierKeys: string[]): string {
  const total = tierKeys.reduce((s, k) => s + pool[k], 0);
  let r = Math.random() * total;
  for (const k of tierKeys) { r -= pool[k]; if (r <= 0) { pool[k]--; return k; } }
  return tierKeys[0];
}
```
