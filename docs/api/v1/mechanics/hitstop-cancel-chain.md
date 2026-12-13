# 顿帧与连招取消（Hitstop, Cancel Routes & Juice）

- 编号：`hitstop-cancel-chain`
- 层级：L0 核心动词与手感
- 类别：打击感
- 体验标签：Sensation、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

命中的瞬间画面停一下，再允许接下一招，打击感和连招空间都从这里来。

## 机制

- 动作：`FREEZE_ON_IMPACT(frames) + CANCEL_BRANCH(cancel_window)`
- 输入：命中瞬间冻结攻守双方的动画步进(3–12f)，并在冻结结束帧立刻读取预先缓冲的派生指令。
- 状态流转：AttackActive -> HitConfirmed -> HitstopFreeze(N frames) -> [CancelInput? NextMove : Recovery]
- 资源流向：Machinations: HitConfirm(Trigger) -> TimeBudget(Hitstop) -> ExpressionDepth(CancelTree)

## 可调参数

- **轻击顿帧**（`hitstopLight`）
  - 参考范围（未核验）：2 – 5f
  - 已知例子（未核验）：Hollow Knight: ~4f | Devil May Cry 5: 3f 轻击 / 9f 重击
- **重击/终结顿帧**（`hitstopHeavy`）
  - 参考范围（未核验）：6 – 14f
  - 已知例子（未核验）：Monster Hunter 大剑真蓄力: 12–15f | Smash Bros: 随击飞值缩放
- **取消优先级阶梯**（`cancelHierarchy`）
  - 参考范围（未核验）：普攻→特殊技→闪避/跳跃→必杀
  - 已知例子（未核验）：Bayonetta Dodge Offset 闪避保连段

## 关系

- 协同：parry-deflection、coyote-input-buffer、combo-decay-meter、part-break-stagger
- 冲突或张力：deckbuilding-cycle

## 出现与演变

- 1991 Street Fighter II（未核验）：命中停顿与取消必杀技 (Special Cancel) 奠定动作语法（未核验）
- 2001 Devil May Cry（未核验）：把格斗取消树带入 3D 动作，演化出浮空连段与风格评分（未核验）
- 2009 Bayonetta（未核验）：Dodge Offset 机制允许闪避不中断普攻段数（未核验）

## 会怎么坏

多人联机中全局暂停顿帧会破坏其他玩家体感；顿帧过长(>18f)则让操作显得卡顿迟滞。

## 对策

仅冻结受击者与攻击者的局部骨骼动画(Local Hitstop)，保持相机微震、粒子飞溅与背景世界继续流动。

## 验收假设

阈值没有实测依据，是待验证的假设。

盲测 A/B 版本（0f 顿帧 vs 5f 局部顿帧+微抖动），玩家主观打击感评分提升应 ≥ 35%。

## 出处线索

- Masahiro Sakurai《Creating Games》YouTube Series: Hitstop & Animation Frames（未核验）
- Jan Willem Nijman (Vlambeer)《The Art of Screenshake》GDC/Indigo Talk（未核验）

## 示意代码（未经运行验证）

```ts
export function applyHitstop(attacker: Entity, target: Entity, impactWeight: number) {
  const frames = Math.min(14, Math.max(2, Math.round(impactWeight * 3.5)));
  attacker.localFreezeFrames = frames;
  target.localFreezeFrames = frames + 1; // 1f asymmetry amplifies impact feel
  camera.addTrauma(Math.min(0.65, impactWeight * 0.15));
}
```
