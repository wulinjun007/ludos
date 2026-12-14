# 局外成长（Roguelite Meta-Progression & Narrative Return）

- 编号：`meta-progression-unlock`
- 层级：L5 长线、对抗与生态
- 类别：单局结构
- 体验标签：Submission、Narrative、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

单局结束后带回局外资源，用来解锁新内容，输了也有进展。

## 机制

- 动作：`RUN_DEATH -> BANK_META_CURRENCY -> UNLOCK(Stats | Sidegrades | StoryBeats)`
- 输入：单局哪怕倒在第 2 关，依然带回局外永久资源用于点亮天赋树、解锁武器池或触发营地 NPC 专属对白。
- 状态流转：DieInRun -> ReturnToHub -> SpendMetaCurrency + NewDialogue -> Stronger/WiderNextRun
- 资源流向：Machinations: RunEffort -> PersistentPool(MetaCurrency) -> LongTermRetentionArc

## 可调参数

- **纵向加数值 vs 横向加选项比例**（`verticalVsHorizontal`）
  - 参考范围（未核验）：建议 30% 软难度递减 + 70% 横向流派解锁
  - 已知例子（未核验）：Hades 暗夜之镜有明确上限，后期转入热度(Heat)高难挑战

## 关系

- 协同：auto-fire-movement-focus、soft-pity-curve、permadeath-run、nemesis-procedural-rivalry
- 冲突或张力：knowledge-gate-metroidbrainia、asymmetric-social-deduction、free-market-auction

## 出现与演变

- 2013 Rogue Legacy（已核验）：确立“死后花金币升级城堡再换后代出征”现代 Roguelite 模板（未核验）
- 2020 Hades（已核验）：把“死亡回家”变成全游戏最期待的剧情演出与人际关系推进器（未核验）

## 会怎么坏

若设计成“不刷够 10 小时局外数值绝对打不过第一关”，游戏就从技巧肉鸽退化成了伪装成肉鸽的枯燥肝游。

## 对策

保证顶级玩家开 0 养成新档也能靠纯技术首局通关（Hades 首局通关实测可行），把局外养成做成自然的自适应难度扶梯。

## 验收假设

阈值没有实测依据，是待验证的假设。

第 1 次死亡后返回主城触发新内容/升级的次日留存提升 ≥ 25%，且全满局外后仍有 50+ 小时高难词条复玩空间。

## 出处线索

- GDC 2021 Greg Kasavin《Hades: Building a Narrative-Driven Roguelike》（未核验）
- Cellar Door Games Rogue Legacy Meta-Progression Postmortem（未核验）

## 示意代码（未经运行验证）

```ts
export function completeRunMeta(runCurrency: number, hub: HubState) {
  hub.darkness += runCurrency;
  hub.runsCompleted += 1;
  return hub.pickFreshDialogue(hub.lastKilledByBossId); // Turns death into story reward
}
```
