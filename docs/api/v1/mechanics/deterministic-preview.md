# 结果预览（Deterministic Outcome Preview）

- 编号：`deterministic-preview`
- 层级：L3 信息与不确定性
- 类别：信息透明
- 体验标签：Challenge、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

按确认之前就把结果画出来，包括连锁和误伤，玩家不用猜规则。

## 机制

- 动作：`SIMULATE_DRY_RUN(action) -> RENDER_GHOST_OUTCOME()`
- 输入：鼠标悬停预览技能时，运行零副作用克隆状态机，高亮显示被击退撞墙扣血、连锁点燃甚至致死骷髅标。
- 状态流转：HoverAction -> CloneStateAndStep() -> RenderExactPreview -> PlayerConfirmsOrCancels
- 资源流向：Machinations: RuleComplexity -> DryRunSandbox -> ZeroMisclickFrustration

## 可调参数

- **连锁预演深度**（`previewDepth`）
  - 参考范围（未核验）：完整物理击退 + 地形交互 + 斩杀预测
  - 已知例子（未核验）：Into the Breach / Tactical Breach Wizards 甚至配套无限悔棋

## 关系

- 协同：turn-based-phase-split、rule-as-object-logic、input-rng-draw、visible-enemy-intent、chemistry-state-engine
- 冲突或张力：output-rng-crit

## 出现与演变

- 2018 Into the Breach（已核验）：把位移和连锁的结果完全画出来，后来很多回合制和预览功能都参照它（未核验）
- 2024 Tactical Breach Wizards（已核验）：把“无限免费试错预演”直接升格成核心解谜循环（未核验）

## 会怎么坏

如果系统同时混入随机暴击，预演结果与实际执行不符会立刻摧毁玩家信任。

## 对策

确定性预演必须搭配 100% 确定性输出结算，或明确区分「保底必杀线」与「浮动区间」。

## 验收假设

阈值没有实测依据，是待验证的假设。

因“没看懂规则导致误操作”的悔棋/重开率降至 < 2%。

## 出处线索

- Tom Francis《Tactical Breach Wizards》Rewind & Preview UX DevLog（未核验）
- Subset Games Into the Breach UI Clarity Case Study（未核验）

## 示意代码（未经运行验证）

```ts
export function previewAction(world: WorldState, action: Action): WorldDiff {
  const ghost = structuredClone(world);
  applyActionDeterministically(ghost, action);
  return diffStates(world, ghost);
}
```
