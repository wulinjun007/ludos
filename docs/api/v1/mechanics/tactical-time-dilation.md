# 子弹时间（Tactical Time Dilation & Active Pause）

- 编号：`tactical-time-dilation`
- 层级：L0 核心动词与手感
- 类别：时间控制
- 体验标签：Challenge、Fantasy
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

需要规划的时候把时间放慢或停住，下完指令再回到实时执行。

## 机制

- 动作：`SCALE_TIME(dt * alpha, alpha in [0.0, 0.15])`
- 输入：打开指令轮盘/切换技能/瞄准瞬间将世界时间缩放至 5%–10% 或完全冻结，规划完毕恢复 1.0x。
- 状态流转：Realtime(1.0x) -> TacticalSlow(0.05x) -> QueueCommands -> ExecuteBurst(1.0x)
- 资源流向：Machinations: FocusMeter -> Converter(SlowMo) -> DecisionQuality + CognitiveRelief

## 可调参数

- **时停缩放系数**（`timeScale`）
  - 参考范围（未核验）：0.0x (完全暂停) – 0.12x
  - 已知例子（未核验）：FF7 Remake 指令模式: 0.05x | Transistor Turn(): 0.0x | Superhot: 随移速动态缩放
- **使用门槛**（`resourceGate`）
  - 参考范围（未核验）：免费随时开 vs ATB/专注条消耗
  - 已知例子（未核验）：FF7R 普攻攒 ATB 驱动战术指令，防无限暂停

## 关系

- 协同：deckbuilding-cycle、parry-deflection、socket-combinatorics、elemental-gauge-reaction
- 冲突或张力：无

## 出现与演变

- 2001 Max Payne（已核验）：子弹时间把电影演出融入实时瞄准容错（未核验）
- 2014 Transistor（已核验）：Turn() 的规划态和实时躲避态交替，形成两拍节奏（未核验）
- 2020 Final Fantasy VII Remake（已核验）：ATB 加 0.05x 的战术模式，把 JRPG 的策略和动作游戏的即时感放进同一场战斗（未核验）

## 会怎么坏

若无冷却或资源限制且每 0.5 秒暂停一次最优，即时战斗会被切碎成极其繁琐的“微操幻灯片”。

## 对策

为指令施加 ATB 资源门槛（只有行动才会充能）或《Transistor》式“用完规划期进入技能冷却真空期”。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家每分钟切换时停次数落在 2–6 次健康区间，既无认知过载也无频繁打断挫败。

## 出处线索

- Supergiant Games《Transistor》Design Postmortem (Turn() Recovery Tradeoff)（未核验）
- Square Enix FF7R Battle Director Teruki Endo Interviews（未核验）

## 示意代码（未经运行验证）

```ts
export function getSimulationDelta(rawDt: number, isTacticalOpen: boolean): number {
  return rawDt * (isTacticalOpen ? 0.05 : 1.0); // Preserves fluid feel without cognitive overload
}
```
