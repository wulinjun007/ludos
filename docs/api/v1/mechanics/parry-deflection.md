# 格挡与弹反（Parry & Timed Deflection）

- 编号：`parry-deflection`
- 层级：L0 核心动词与手感
- 类别：攻防判定
- 体验标签：Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

防守不再只是被动挨打：掐准时机挡下攻击，就能换来一次反击的机会。

## 机制

- 动作：`TIMED_INTERCEPT(input_t, hitbox_t)`
- 输入：瞬时按键触发；含启动帧(0–8f)、精准判定窗(4–12f)、连按衰减与空振后摇(15–30f)。
- 状态流转：Neutral -> ActiveWindow -> [Hit? HitStop + PostureDmg + CounterReady : VulnerableRecovery]
- 资源流向：Machinations: TimingSkill(Gate) -> Converter(Deflect) -> PostureBreak + MeterGain

## 可调参数

- **启动帧 (60fps)**（`startupFrames`）
  - 参考范围（未核验）：0 – 8f
  - 已知例子（未核验）：Sekiro: 0f | Dark Souls 1: 6f | SF6 Perfect Parry: 1f
- **精准判定窗**（`activeWindow`）
  - 参考范围（未核验）：2 – 12f (33–200ms)
  - 已知例子（未核验）：Sekiro 初按 12f(连按缩至 4f) | Lies of P: ~8f | SF3: 10f
- **弹反顿帧**（`hitstopFrames`）
  - 参考范围（未核验）：3 – 16f
  - 已知例子（未核验）：SF3 3rd Strike: 16f | Sekiro: 4f + 高频金属叮声+火光

## 关系

- 协同：posture-gauge、telegraphed-windup、hitstop-cancel-chain、coyote-input-buffer、tactical-time-dilation、combo-decay-meter
- 冲突或张力：deckbuilding-cycle、output-rng-crit、auto-fire-movement-focus、rule-as-object-logic、cognitive-rule-escalation、socket-combinatorics、automation-belt-throughput

## 出现与演变

- 1999 Street Fighter III: 3rd Strike（未核验）：前推零扣血 Blocking + 长顿帧，确立现代格斗弹反美学（未核验）
- 2011 Dark Souls（未核验）：长前摇高风险换处决暴击，服务重承诺节奏（未核验）
- 2019 Sekiro: Shadows Die Twice（未核验）：0 帧启动 + 连按衰减 + 架势条闭环，升格为核心战斗语言（未核验）

## 会怎么坏

若无连按衰减与空振硬直，玩家只需高频抖动防御键(Guard Spam)即可近零成本白嫖弹反。

## 对策

引入只狼式「连续按压判定窗指数衰减(12f→6f→4f)」或空振受击 1.5x 惩罚。

## 验收假设

阈值没有实测依据，是待验证的假设。

教学 15 分钟后，测试玩家面对固定节奏三连招的弹反成功率若 <25%（可读性差）或 >95%（可盲按白嫖），必须重调前摇与窗口。

## 出处线索

- SuperCombo / Dustloop SF3:3S Frame Data Archive (10f ground parry window)（未核验）
- Sekiro Community Reverse-Engineered Frame Table (60fps 12f->4f spam decay)（未核验）
- Steve Swink《Game Feel》(2008) Timing Windows & Kinesthetic Feedback（未核验）

## 示意代码（未经运行验证）

```ts
// Timed Deflection with Spam-Decay (60fps ticks)
export function evaluateDeflect(pressTick: number, hitTick: number, recentPresses: number) {
  const windowFrames = Math.max(4, Math.round(12 / Math.pow(1.6, recentPresses)));
  const delta = hitTick - pressTick;
  if (delta >= 0 && delta <= windowFrames) return { result: 'PERFECT_DEFLECT', hitstop: 4, postureDmg: 35 };
  if (delta > windowFrames && delta <= windowFrames + 12) return { result: 'BLOCK_CHIP', hitstop: 2, postureDmg: 10 };
  return { result: 'WHIFF_PUNISHABLE', recoveryFrames: 22 };
}
```
