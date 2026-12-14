# 元素与材质反应（Systemic Chemistry & Material State Engine）

- 编号：`chemistry-state-engine`
- 层级：L1 技能原子与微循环
- 类别：系统交互
- 体验标签：Discovery、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

材质和元素之间按统一的规则互相反应，解法由玩家组合出来，不是脚本写死的。

## 机制

- 动作：`REACT(element_A, material_B, physics_state)`
- 输入：万物挂载统一材质标签(木/金属/水/油/冰)与元素状态(火/电/风/湿)，由全局规则矩阵自动结算传导、燃烧、上升气流与连锁爆炸。
- 状态流转：Material(Wood)+Element(Fire) -> Burning -> Updraft(Wind) -> GliderLift
- 资源流向：Machinations: N Elements × M Materials = N×M Emergent Converters

## 可调参数

- **元素 × 材质规则矩阵规模**（`matrixSize`）
  - 参考范围（未核验）：4–6 元素 × 5–8 材质
  - 已知例子（未核验）：Zelda BOTW: 火/水/电/冰/风 × 木/金/水/草/冰
- **连锁传导半径与上限**（`propagationRadius`）
  - 参考范围（未核验）：限制递归深度防性能雪崩
  - 已知例子（未核验）：Divinity OS2 地形表面覆盖优先级队列

## 关系

- 协同：sandbox-emergent-affordance、elemental-gauge-reaction、knowledge-gate-metroidbrainia、durability-attrition、deterministic-preview、nemesis-procedural-rivalry
- 冲突或张力：无

## 出现与演变

- 2000 Deus Ex（已核验）：沉浸模拟开创系统化交互多解法范式（未核验）
- 2017 The Legend of Zelda: Breath of the Wild（已核验）：GDC 公开「化学引擎 + 物理引擎」双轨乘法设计震撼业界（未核验）
- 2019 Noita（已核验）：把化学反应用到逐个像素的物理模拟上（未核验）

## 会怎么坏

若规则不具备现实直觉一致性（比如木箭能烧但木门烧不动），玩家会瞬间丧失探索信任；若无限连锁易引发帧率崩盘。

## 对策

严格遵守“乘法直觉法则”（所有同类材质必须响应同类元素）并对每帧连锁事件设传播上限与视觉清晰度分级。

## 验收假设

阈值没有实测依据，是待验证的假设。

给 20 名玩家同一个营地关卡，独立产出的有效通关策略种数应 ≥ 5 种。

## 出处线索

- GDC 2017 Fujibayashi / Takizawa / Dohta《Breaking Conventions with The Legend of Zelda: Breath of the Wild》（已核验）
- GDC 2019 Petri Purho《Exploring the Tech and Design of Noita》（已核验）

## 示意代码（未经运行验证）

```ts
const CHEMISTRY_RULES: Record<string, Record<string, string>> = {
  FIRE:  { WOOD: 'IGNITE_UPDRAFT', OIL: 'EXPLODE_RADIUS_4', ICE: 'MELT_TO_WATER' },
  SHOCK: { WATER: 'AOE_CONDUCT_STUN', METAL: 'ARC_CHAIN_LIGHTNING' }
};
export const resolveReaction = (el: string, mat: string) => CHEMISTRY_RULES[el]?.[mat] ?? 'NONE';
```
