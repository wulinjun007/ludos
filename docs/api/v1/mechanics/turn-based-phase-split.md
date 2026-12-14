# 回合制与行动顺序（Turn-Based Phase Split & Initiative Timeline）

- 编号：`turn-based-phase-split`
- 层级：L1 技能原子与微循环
- 类别：决策结构
- 体验标签：Challenge、Discovery、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

回合制下去掉了反应速度这个变量，玩家可以慢慢想。

## 机制

- 动作：`PHASE_LOOP(Upkeep -> PlayerDecision -> Resolution -> EnemyTurn)`
- 输入：时间轴在玩家决策阶段完全静止；支持行动条插队(CTB/速度轴)或交替激活(Into the Breach / Baldur’s Gate 3)。
- 状态流转：Draw/APRefill -> PlayerPlan(InfiniteTime) -> CommitAction -> EnemyResolve
- 资源流向：Machinations: TurnStart -> FixedBudget(AP/Mana) -> OptimalAllocation -> NextTurn

## 可调参数

- **每回合决策动作数**（`actionEconomy`）
  - 参考范围（未核验）：2 – 5 个高含金量决策
  - 已知例子（未核验）：Slay the Spire 3 费 ≈ 出 2–4 张牌；过多动作易致分析瘫痪
- **先手机制**（`initiativeType`）
  - 参考范围（未核验）：全队交替 vs 速度行动条(CTB/ATB)
  - 已知例子（未核验）：崩坏星穹铁道/FFX 行动值(AV = 10000/Speed)创造拉条/推条深层维度

## 关系

- 协同：deckbuilding-cycle、visible-enemy-intent、deterministic-preview、input-rng-draw、rule-as-object-logic、cognitive-rule-escalation、interest-compound-economy、shared-pool-draft、stress-affliction-spiral
- 冲突或张力：无

## 出现与演变

- 1994 X-COM: UFO Defense（已核验）：时间单位(TU)+警戒射击(Overwatch)奠定现代战棋基础（未核验）
- 2001 Final Fantasy X（已核验）：公开行动顺序条(CTB)让延迟/加速技能具备清晰可读规划性（未核验）
- 2018 Into the Breach（已核验）：每局仅 5 回合×3 机甲，打造极高密度零废话回合制典范（未核验）

## 会怎么坏

若每回合大量低价值微操（如 20 个单位逐个点移动），会迅速拖慢节奏诱发疲劳（后期 4X 游戏通病）。

## 对策

严控可控单位上限(3–4 单位)、提供一键预演预览与撤销上一步移动(Undo Move)机制。

## 验收假设

阈值没有实测依据，是待验证的假设。

单回合中“有实质分支权衡的决策”占比应 > 75%，无意义机械确认点击率 < 15%。

## 出处线索

- Keith Burgun《Clockwork Game Design》(Turn-Based Decision Density)（未核验）
- FFX CTB Action-Value Formula (AV = Base / Speed)（未核验）

## 示意代码（未经运行验证）

```ts
export function advanceTimeline(units: CombatUnit[]): CombatUnit {
  const minAV = Math.min(...units.map(u => u.actionValue));
  units.forEach(u => u.actionValue -= minAV);
  const actor = units.find(u => u.actionValue <= 0)!;
  actor.actionValue = 10000 / actor.speed;
  return actor;
}
```
