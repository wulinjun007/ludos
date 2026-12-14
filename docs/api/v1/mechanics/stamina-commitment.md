# 精力条（Shared Stamina Budget）

- 编号：`stamina-commitment`
- 层级：L0 核心动词与手感
- 类别：出招节奏
- 体验标签：Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

攻击、防御、闪避共用一条精力，玩家得决定什么时候贪一刀、什么时候收手。

## 机制

- 动作：`ALLOCATE_BUDGET(attack | dodge | block)`
- 输入：每次动作立刻扣除精力；停止消耗后经短延迟(0.4–0.8s)快速回充；举盾时恢复降速 80%。
- 状态流转：Full -> Spending -> [<=0 ? ExhaustedPenalty(1.5s) : RegenDelay -> FastRegen]
- 资源流向：Machinations: FastSource(Regen) -> Pool(Stamina) -> CompetingDrains(Atk/Dodge/Guard)

## 可调参数

- **消耗后恢复延迟**（`regenDelaySec`）
  - 参考范围（未核验）：0.4 – 0.9s
  - 已知例子（未核验）：Dark Souls: ~0.6s | Nioh 残心主动清零延迟
- **举盾恢复倍率**（`guardRegenFactor`）
  - 参考范围（未核验）：0.15x – 0.25x
  - 已知例子（未核验）：强制玩家在敌方间隙松开防御键

## 关系

- 协同：iframes-dodge-roll、commitment-animation、corpse-run-tension、rally-regain、attrition-checkpoint
- 冲突或张力：passive-regen

## 出现与演变

- 2009 Demon’s Souls（已核验）：确立攻防闪三合一精力预算范式（未核验）
- 2017 Nioh（已核验）：引入「残心(Ki Pulse)」把被动等恢复改造成主动节奏技能（未核验）
- 2022 Elden Ring（已核验）：脱战跑图零耗精，精准剥离非战斗摩擦（未核验）

## 会怎么坏

精力上限过低或恢复过慢会拖垮探索与战斗节奏（例如《仁王》无残心新手期感到“喘不过气”）；精力过溢则退化为无约束乱砍。

## 对策

非战斗状态下自动取消精力消耗（《艾尔登法环》设计），或像《仁王》残心允许高手靠时机操作主动换取精力返还。

## 验收假设

阈值没有实测依据，是待验证的假设。

战斗中玩家“因空精罚站吃满一套致死”事件应占总死亡数的 15%–30%（有效约束，但不致窒息）。

## 出处线索

- FromSoftware Stamina Recovery Rate & EquipLoad Curves（未核验）
- Team Ninja Nioh Ki-Pulse Combat Design Interviews（未核验）

## 示意代码（未经运行验证）

```ts
export function tickStamina(s: StaminaState, dt: number, isGuarding: boolean, inCombat: boolean) {
  if (!inCombat) { s.value = s.max; return; }
  if (s.regenDelay > 0) { s.regenDelay -= dt; return; }
  const rate = isGuarding ? s.baseRegen * 0.2 : s.baseRegen;
  s.value = Math.min(s.max, s.value + rate * dt);
}
```
