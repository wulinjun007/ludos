# 闪避与翻滚（Invincibility-Frame (i-Frame) Dodge）

- 编号：`iframes-dodge-roll`
- 层级：L0 核心动词与手感
- 类别：攻防判定
- 体验标签：Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

翻滚或闪避的一小段时间里角色不会受伤，玩家靠掐准时机躲开大范围攻击。

## 机制

- 动作：`PHASE_SHIFT(dir, stamina_cost)`
- 输入：方向+闪避键；输入后立刻或短启动进入无碰撞伤害态，随后强制进入不可取消后摇。
- 状态流转：Neutral -> Startup(0-2f) -> Invulnerable(8-15f) -> VulnerableRecovery(8-14f)
- 资源流向：Machinations: Drain(Stamina) -> TemporaryImmunity(iFrames) + Reposition

## 可调参数

- **无敌帧数 (60fps)**（`iFrames`）
  - 参考范围（未核验）：8 – 16f (133–266ms)
  - 已知例子（未核验）：Elden Ring 中滚: 13f (总26f) | Monster Hunter: 7f | Hades Dash: 10f
- **脆弱后摇帧**（`recoveryFrames`）
  - 参考范围（未核验）：6 – 14f
  - 已知例子（未核验）：Elden Ring: 8f 易伤惩罚窗口防连滚
- **精力/冷却成本**（`staminaCost`）
  - 参考范围（未核验）：15–25% 精力条 或 0.4s CD
  - 已知例子（未核验）：Dark Souls 3 偏低精力耗导致翻滚过强

## 关系

- 协同：stamina-commitment、telegraphed-windup、coyote-input-buffer、commitment-animation、rally-regain
- 冲突或张力：passive-regen、cognitive-rule-escalation

## 出现与演变

- 2004 Monster Hunter（已核验）：极窄 6–7f 翻滚无敌帧，强调站位优先而非穿招（未核验）
- 2009 Demon’s Souls（已核验）：负重分级决定翻滚帧数与后摇，构筑与动作耦合（未核验）
- 2020 Hades（已核验）：极短冷却双冲刺 + 冲刺攻击派生，转向高频机动清屏（未核验）

## 会怎么坏

若无敌帧占比 >65% 或无精力/冷却限制，玩家可无限滚穿一切机制，Boss 攻击形同虚设。

## 对策

配合「快慢刀延时变速攻击（Roll-Catching）」与「后摇脆弱窗 + 精力耗尽惩罚」。

## 验收假设

阈值没有实测依据，是待验证的假设。

若测试中新手靠盲目连按翻滚即可无伤通过 70% Boss 连段，说明无敌占比过高或敌人缺乏 Roll-Catch 节奏变化。

## 出处线索

- Elden Ring Param Table (EquipLoad <70% Medium Roll = 13 iFrames / 21f cancel)（未核验）
- Supergiant Games《Hades》Dash I-Frame & Attack-Cancel Design Breakdown（未核验）

## 示意代码（未经运行验证）

```ts
export const ROLL_CONFIG = { totalFrames: 26, iFrameStart: 0, iFrameEnd: 13, staminaCost: 22 };
export function isInvulnerable(rollFrame: number): boolean {
  return rollFrame >= ROLL_CONFIG.iFrameStart && rollFrame < ROLL_CONFIG.iFrameEnd;
}
```
