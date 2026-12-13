# 压力与崩溃（Sanity / Stress & Affliction Spiral）

- 编号：`stress-affliction-spiral`
- 层级：L3 信息与不确定性
- 类别：随机
- 体验标签：Narrative、Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

角色除了血量还有一条压力值，压力满了会出问题，恐惧也会成为战术的一部分。

## 机制

- 动作：`ACCUMULATE_STRESS(0..100) -> RESOLVE_CHECK(75% Affliction / 25% Virtue)`
- 输入：黑暗、暴击、队友惨状持续抬升第二血条（压力）；满 100 触发信念检定：大概率堕入折磨（自残/拒疗/骂队友连环加压），极小概率觉醒美德逆转绝境。
- 状态流转：Calm -> Stressed(100) -> [25% Virtue(HeroicTurnaround) | 75% Affliction(ContagiousSpiral)]
- 资源流向：Machinations: StressSource -> Threshold100 -> PositiveFeedbackCollapse OR RareComeback

## 可调参数

- **绝境觉醒美德概率**（`virtueChance`）
  - 参考范围（未核验）：20% – 25%
  - 已知例子（未核验）：Darkest Dungeon 25% 觉醒率创造无数主播名场面记忆
- **二次满压致死线**（`heartAttackCap`）
  - 参考范围（未核验）：200 点压力触发心脏病骤停
  - 已知例子（未核验）：防止玩家无视压力条纯堆血量

## 关系

- 协同：cognitive-rule-escalation、output-rng-crit、turn-based-phase-split、permadeath-run
- 冲突或张力：output-rng-crit

## 出现与演变

- 2002 Eternal Darkness（未核验）：任天堂专利理智值(US6935954B2)，低理智触发假蓝屏/删档幻觉（未核验）
- 2016 Darkest Dungeon 暗黑地牢（未核验）：把压力检定做成团队传染型战术正反馈循环与反英雄叙事（未核验）

## 会怎么坏

若压力螺旋完全无法中途逆转且暴击叠压太快，玩家会感到被系统按在地上看演出，毫无操控感。

## 对策

设置明确的「扎营减压技能 + 压力怪优先级目标（后排先杀法）+ 可主动放弃撤退保人」逃生阀。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在冒险中途因权衡压力风险而主动策略撤退的比例达到 15%–30%。

## 出处线索

- US Patent US6935954B2 (Nintendo / Silicon Knights Sanity Meter System)（未核验）
- GDC 2016 Chris Bourassa & Tyler Sigman《Darkest Dungeon: A Design Postmortem》（未核验）

## 示意代码（未经运行验证）

```ts
export function resolveStressCheck(hero: Hero): 'VIRTUE' | 'AFFLICTION' {
  const outcome = Math.random() < (0.25 + hero.virtueBonus) ? 'VIRTUE' : 'AFFLICTION';
  hero.state = outcome;
  return outcome;
}
```
