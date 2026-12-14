# 土狼时间与输入缓冲（Coyote Time, Input Buffering & Corner Correction）

- 编号：`coyote-input-buffer`
- 层级：L0 核心动词与手感
- 类别：手感宽容
- 体验标签：Sensation、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

刚离开平台的一瞬间还能跳，落地前按的跳跃也会生效，手感比物理判定更宽容。

## 机制

- 动作：`FORGIVE_TIMING(coyote_ms, buffer_ms, nudge_px)`
- 输入：离地后短时允许起跳(Coyote)；落地前短时预存跳跃/攻击指令(Buffer)；头顶擦边自动微推(Corner Nudging)。
- 状态流转：Airborne(t < coyoteMs) + Jump -> ValidJump; PreLand(t < bufferMs) + Jump -> AutoJumpOnTouch
- 资源流向：Machinations: HumanLatencyNoise -> BufferFilter -> PerceivedResponsiveness(+100%)

## 可调参数

- **土狼时间**（`coyoteTimeMs`）
  - 参考范围（未核验）：80 – 150ms (5–9f)
  - 已知例子（未核验）：Celeste: 100ms (6f) | Hollow Knight: ~120ms
- **预输入缓冲窗**（`jumpBufferMs`）
  - 参考范围（未核验）：80 – 150ms (5–9f)
  - 已知例子（未核验）：Celeste: 83ms (5f) | Super Mario Odyssey: 133ms
- **擦边自动修正像素**（`cornerNudgePx`）
  - 参考范围（未核验）：3 – 6px
  - 已知例子（未核验）：Celeste 上冲撞天花板边缘自动横移 4px 滑过

## 关系

- 协同：parry-deflection、iframes-dodge-roll、hitstop-cancel-chain、momentum-portal-conservation、ability-gate-metroidvania、kishotenketsu-level-arc
- 冲突或张力：无

## 出现与演变

- 1994 Donkey Kong Country（已核验）：早期主机平台利用离地宽容帧实现丝滑边沿起跳（未核验）
- 2018 Celeste（已核验）：把 7 项隐藏的手感辅助参数写进游戏自带的说明文件里公开，后来被广泛引用（未核验）

## 会怎么坏

缓冲窗超过 250ms 会导致“幽灵输入”(玩家已改变主意却仍触发旧指令)；土狼时间超过 200ms 会被肉眼察觉像“踩空气”。

## 对策

严格将两项宽容窗控制在 80–150ms（人类隐式感知阈值以内），并在受击/死亡状态瞬间清零缓冲。

## 验收假设

阈值没有实测依据，是待验证的假设。

平台跳跃首关 100 次边缘起跳中，因「晚按 1–4 帧掉坑」导致的非预期死亡需降低 80% 以上。

## 出处线索

- Maddy Thorson (Celeste) Official Twitter Thread & Source Code (Player.cs: jumpGraceTimer = 0.1f)（未核验）
- GDC 2016 Kyle Pittman《Math for Game Programmers: Building a Better Jump》（已核验）

## 示意代码（未经运行验证）

```ts
// Celeste-inspired Jump Grace + Input Buffer
if (onGround) coyoteTimer = 0.10; else coyoteTimer -= dt;
if (jumpPressed) bufferTimer = 0.10; else bufferTimer -= dt;
if (coyoteTimer > 0 && bufferTimer > 0) { executeJump(); coyoteTimer = 0; bufferTimer = 0; }
```
