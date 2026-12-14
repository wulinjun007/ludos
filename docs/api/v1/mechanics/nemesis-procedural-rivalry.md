# 宿敌系统（Nemesis Procedural Rivalry & Memory Graph）

- 编号：`nemesis-procedural-rivalry`
- 层级：L5 长线、对抗与生态
- 类别：个人叙事
- 体验标签：Narrative、Discovery、Fantasy
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

打败过你的敌人会被记住，他可能升职、变强，下次再回来找你。

## 机制

- 动作：`ON_ENEMY_KILLS_PLAYER(orc) => PROMOTE(orc) + MUTATE_TRAITS(resist_last_tactic) + RECORD_HISTORY`
- 输入：小兵击杀玩家后晋升为有名有姓的队长并进化出针对你常用打法的抗性；你用火烧死他后，他可能毁容复活并畏火或免疫火，记住全部历史恩怨。
- 状态流转：RandomGrunt -> KillsPlayer -> PromotedCaptain -> PersonalGrudge -> Betrayal/Return
- 资源流向：Machinations: CombatEventMemory -> ProceduralHierarchyMutation -> UniquePlayerStory

## 可调参数

- **宿敌记忆槽与弱点平衡**（`traitMemorySlots`）
  - 参考范围（未核验）：每增长 1 项抗性必伴随可利用的恐惧/弱点
  - 已知例子（未核验）：防止后期进化出全免疫无敌怪卡死流程

## 关系

- 协同：sandbox-emergent-affordance、chemistry-state-engine、meta-progression-unlock
- 冲突或张力：无

## 出现与演变

- 2014 Middle-earth: Shadow of Mordor（已核验）：Monolith 发明复仇女神系统，震撼业界十余年（未核验）
- 2021 Warframe (Kuva Lich) / Watch Dogs: Legion（已更正：2013（Warframe）、2020（Watch Dogs: Legion）；Kuva Lich 更新日期没有核实）：不同变体探索动态宿敌与角色记忆网络（未核验）

## 会怎么坏

法律壁垒注意：华纳持有该系统的具体实现专利(US10926179B2，2036 年到期)，且若反派无限制叠免疫会产生打不死的噩梦怪。

## 对策

架构上必须保持「可攻破弱点守恒」（每次进化免疫需保留至少 1 个环境或交互弱点）；商业项目需围绕动态阵营/记忆图谱做差异化独立创新规避专利权利要求。

## 验收假设

阈值没有实测依据，是待验证的假设。

通关玩家在问卷中能自发讲出至少 1 段“属于自己独一无二、编剧从未写过”的宿敌恩怨故事占比 ≥ 75%。

## 出处线索

- US Patent US10926179B2 (Warner Bros. / Monolith: Nemesis Characters & Social Vendettas)（未核验）
- GDC 2015 Michael de Plater《The Design of the Nemesis System》（未核验）

## 示意代码（未经运行验证）

```ts
export function promoteNemesis(rival: Rival, killMethod: string) {
  rival.rank += 1; rival.memory.push(`killed_player_via_${killMethod}`);
  if (!rival.immunities.includes(killMethod) && rival.immunities.length < 2) rival.immunities.push(killMethod);
}
```
