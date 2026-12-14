# 攻击前摇与预警（Telegraphed Windup & Multi-Modal Signifiers）

- 编号：`telegraphed-windup`
- 层级：L0 核心动词与手感
- 类别：出招节奏
- 体验标签：Challenge、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

敌人出手前给足够清楚的提示，玩家死了知道是自己没看懂，而不是被偷袭。

## 机制

- 动作：`SIGNAL_INTENT(silhouette, audio_cue, timing_beat)`
- 输入：剪影夸张蓄力 + 独立高频音效 + 地面/武器闪光标识攻击属性（可弹反/不可防御/需跳跃）。
- 状态流转：Idle -> WindupTelegraph(>=300ms) -> FlashCue(150ms) -> ActiveStrike
- 资源流向：Machinations: EnemyState -> Visual/AudioChannel -> PlayerMentalModel -> FairCounterplay

## 可调参数

- **纯反应最低预警时长**（`minReactableMs`）
  - 参考范围（未核验）：300 – 650ms (18–39f)
  - 已知例子（未核验）：人类视觉反应极限 ~220ms，听觉 ~170ms；公平动作前摇通常 ≥ 350ms
- **感官冗余通道**（`channelRedundancy`）
  - 参考范围（未核验）：视觉剪影 + 音效 + 色彩编码
  - 已知例子（未核验）：Sekiro 红「危」字 + 特殊音效区分突刺/下段/投技

## 关系

- 协同：parry-deflection、iframes-dodge-roll、commitment-animation、visible-enemy-intent、posture-gauge
- 冲突或张力：无

## 出现与演变

- 1987 Punch-Out!!（部分核实）：像素眨眼与夸张蓄力开创 Boss 读招核心范式（未核验）
- 2019 Sekiro（已核验）：危字三择（突刺看破/下段踩头/投技垫步）形成清晰猜拳符号系统（未核验）

## 会怎么坏

过度使用“反直觉拖刀延迟帧(Delayed Tracking Swing)”会违背物理惯性直觉，让玩家不得不死背帧数表而非靠直觉阅读动作。

## 对策

前摇蓄力长度可变，但「挥击释放前的加速拐点+闪光/音效帧」必须保持固定物理节奏感。

## 验收假设

阈值没有实测依据，是待验证的假设。

把战斗画面转成纯黑白剪影后，玩家仍能准确辨别 ≥ 85% 敌方招式类型。

## 出处线索

- GDC 2019《Combat Readability & Anticipation in Action Games》（未核验）
- Human Reaction Time Baseline (Visual 200-250ms, Auditory 150-190ms)（未核验）

## 示意代码（未经运行验证）

```ts
export interface AttackTelegraph {
  windupMs: number;        // Must be >= 320ms for reactable strikes
  audioLeadMs: number;     // Trigger metallic cue ~180ms before active frame
  unblockableType?: 'THRUST' | 'SWEEP' | 'GRAB';
}
```
