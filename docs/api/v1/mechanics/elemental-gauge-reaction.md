# 元素附着与反应（Elemental Gauge Theory & Reaction Triggers）

- 编号：`elemental-gauge-reaction`
- 层级：L1 技能原子与微循环
- 类别：系统交互
- 体验标签：Discovery、Expression、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

先手给敌人挂元素，后手用另一种元素触发反应，队伍因此需要搭配。

## 机制

- 动作：`APPLY_GAUGE(elem, units) -> TRIGGER_REACTION(aura, trigger)`
- 输入：先手角色给敌人挂上带时间衰减的元素量(Aura，如 1U/2U)；后手角色以特定元素触发增幅(2x/1.5x)、剧变或控制反应，并按系数消耗底层元素量。
- 状态流转：NoAura -> Aura(Hydro, 2U) + Trigger(Pyro, 1U) -> Vaporize(1.5x, consumes 0.5U, Aura persists!)
- 资源流向：Machinations: CharA(AuraSource) + CharB(Trigger) -> MultiplicativeConverter(Reaction)

## 可调参数

- **内置附着冷却 (ICD)**（`icdRule`）
  - 参考范围（未核验）：2.5s 或每 3 段命中附着 1 次
  - 已知例子（未核验）：原神标准 ICD 防止高频多段技能无限触发反应失控
- **克制消耗系数**（`consumptionRatio`）
  - 参考范围（未核验）：强克制 2.0x / 弱克制 0.5x
  - 已知例子（未核验）：精准控制挂水/挂火谁做底、谁做触发的配队经济学

## 关系

- 协同：tactical-time-dilation、chemistry-state-engine、exponential-multiplier-scaling、role-trinity-synergy
- 冲突或张力：无

## 出现与演变

- 2010 Magicka（已更正：2011）：8 元素实时队列组合施法开创动作元素合成流派（未核验）
- 2020 Genshin Impact（已核验）：严谨元素量理论(Gauge Theory)+ICD+换人切轴，支撑超长线角色池差异化设计（未核验）

## 会怎么坏

隐藏 ICD 和复杂衰减公式若完全不给游戏内反馈，普通玩家完全看不懂配队原理，只能盲抄攻略。

## 对策

用直观的敌方头顶元素图标闪烁频次表现剩余附着量，并在教学关卡设置反应伤害大字视觉区分。

## 验收假设

阈值没有实测依据，是待验证的假设。

4 人配队协同输出相较 4 个孤立单体输出均值应有 1.6x–2.8x 的策略增幅（高协同但不致完全锁死单一阵容）。

## 出处线索

- KeqingMains Theorycrafting Library: Elemental Gauge Theory (1U/2U/4U Decay & ICD Math)（未核验）
- GDC / Mihoyo Combat Design Insights on Team Rotation Architecture（未核验）

## 示意代码（未经运行验证）

```ts
export function applyElement(target: AuraState, triggerEl: string, units: number) {
  if (target.aura === 'HYDRO' && triggerEl === 'PYRO') {
    target.units -= units * 0.5; // Reverse Vaporize preserves Hydro aura for next hit
    return { reaction: 'VAPORIZE', multiplier: 1.5 };
  }
  target.aura = triggerEl; target.units = units; return { reaction: 'APPLY', multiplier: 1.0 };
}
```
