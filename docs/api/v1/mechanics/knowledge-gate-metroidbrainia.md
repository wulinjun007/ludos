# 知识门控（Knowledge-Gated Progression (Metroidbrainia)）

- 编号：`knowledge-gate-metroidbrainia`
- 层级：L3 信息与不确定性
- 类别：信息
- 体验标签：Discovery、Narrative
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

没有数值升级，一开始就有通关所需的全部能力，挡住玩家的只是自己还没想通。

## 机制

- 动作：`UNLOCK_DOOR(PlayerKnowledge) // Zero character stats persisted`
- 输入：世界按固定的时间循环运转；每把锁背后都是一条规律、一段暗号或一个物理事实，想通之后可以很快通关。
- 状态流转：Ignorance(BlockedInPlainSight) -> CluesConnected -> Epiphany -> InstantAccessAnywhere
- 资源流向：Machinations: Exploration -> MentalModelUpdate(PlayerBrain) -> GlobalWorldUnlock

## 可调参数

- **世界时间循环周期**（`loopDurationMin`）
  - 参考范围（未核验）：20 – 25 分钟
  - 已知例子（未核验）：Outer Wilds 22 分钟超新星循环把宏大太阳系压缩为可读钟表
- **认知线索图谱辅助**（`shipLogAid`）
  - 参考范围（未核验）：自动汇总关联关系但不直接给答案
  - 已知例子（未核验）：防止玩家隔天回来忘记线索导致卡关

## 关系

- 协同：chemistry-state-engine、rule-as-object-logic、ability-gate-metroidvania
- 冲突或张力：loot-tier-gacha、meta-progression-unlock

## 出现与演变

- 2016 The Witness（未核验）：把环境视角规则本身变成无文字知识钥匙（未核验）
- 2019 Outer Wilds 星际拓荒（未核验）：22 分钟循环的太阳系模拟，加上只靠知识才能过的锁（未核验）
- 2022 Tunic（未核验）：用“看不懂的伪复古游戏说明书”逐页揭示早已存在的隐藏按键操作（未核验）

## 会怎么坏

重玩价值极低（“真想失忆重玩一次”悖论）；且只要一条关键线索措辞晦涩，玩家就会卡死在开放世界里完全不知道下一步干嘛。

## 对策

用「多线索冗余指向同一核心秘密（三线索原则）」+ 自动生成的飞船线索关系网(Rumor Mode)兜底。

## 验收假设

阈值没有实测依据，是待验证的假设。

不看外部攻略的盲测玩家中，核心谜题的自然顿悟通关率需 ≥ 70%，且被剧透前零数值卡关。

## 出处线索

- GDC 2020 Alex Beachum & Kelsey Beachum《Designing Outer Wilds: Curiosity-Driven Exploration》（未核验）
- Justin Alexander《The Three Clue Rule》Mystery Design Essay（未核验）

## 示意代码（未经运行验证）

```ts
// No item check, no stat gate — only whether the player executes the discovered physical rule
export function canEnterQuantumTower(playerObservedRule: boolean, lightOff: boolean): boolean {
  return lightOff; // Always mechanically possible from minute 0 once you know the rule!
}
```
