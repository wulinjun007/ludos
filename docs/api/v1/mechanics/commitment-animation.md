# 不可取消的出招（Animation Commitment）

- 编号：`commitment-animation`
- 层级：L0 核心动词与手感
- 类别：出招节奏
- 体验标签：Challenge、Submission
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

出招后有一段时间不能取消，按之前要想清楚，不能闭着眼乱按。

## 机制

- 动作：`COMMIT_LOCK(move_duration_frames)`
- 输入：按下攻击/喝药键后锁定移动与转向，直到动画到达规定恢复帧后才能切换状态。
- 状态流转：Idle -> CommittedStartup -> ActiveHitbox -> MandatoryRecovery -> Idle
- 资源流向：Machinations: ActionChoice -> TimeLock(VulnerabilityWindow) -> HighDamagePayoff

## 可调参数

- **总锁定帧数**（`totalCommitFrames`）
  - 参考范围（未核验）：24 – 90f (0.4–1.5s)
  - 已知例子（未核验）：Monster Hunter 大剑蓄力: ~75f | Dark Souls 喝元素瓶: ~95f
- **最早翻滚取消点**（`cancelThreshold`）
  - 参考范围（未核验）：总帧数的 75% – 90%
  - 已知例子（未核验）：Elden Ring 武器按类别分级锁定

## 关系

- 协同：iframes-dodge-roll、telegraphed-windup、stamina-commitment、part-break-stagger
- 冲突或张力：deckbuilding-cycle、cognitive-rule-escalation、momentum-portal-conservation、auto-fire-movement-focus、rule-as-object-logic、socket-combinatorics、automation-belt-throughput

## 出现与演变

- 1986 Castlevania（未核验）：固定跳跃弧线与鞭击前摇，开创动作承诺设计先河（未核验）
- 2004 Monster Hunter（未核验）：把动作承诺做深至怪物生态博弈，衍生预判走位学派（未核验）
- 2011 Dark Souls（未核验）：连喝血瓶也做成有前摇和后摇的动作，留出可以被惩罚的空档（未核验）

## 会怎么坏

若输入缓冲队列过长（如 400ms+），玩家受击后仍会强制执行误按的第二次攻击，产生「按键吞吐/不听使唤」的极端烦躁。

## 对策

输入缓冲严格限制在 120–180ms 内，且角色进入受击硬直(Stagger)时立即清空旧缓冲队列。

## 验收假设

阈值没有实测依据，是待验证的假设。

回放日志中「受击后 200ms 内误触发非预期出招」比率必须 < 3%。

## 出处线索

- FromSoftware Combat State Machine Analysis (Animation Cancel Flags)（未核验）
- GMTK《Why Dark Souls Combat Works》& Capcom MH Director Interviews（未核验）

## 示意代码（未经运行验证）

```ts
export function canCancelMove(move: MoveState, currentFrame: number): boolean {
  return currentFrame >= move.cancelUnlockFrame; // Strict commitment before unlock
}
```
