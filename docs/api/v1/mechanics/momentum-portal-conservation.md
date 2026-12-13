# 动量保持（Momentum Conservation & Movement Chaining）

- 编号：`momentum-portal-conservation`
- 层级：L0 核心动词与手感
- 类别：手感宽容
- 体验标签：Sensation、Expression、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

跑、滑、跳之间保留速度，移动本身成为值得练的技术，而不只是赶路。

## 机制

- 动作：`TRANSFER_VELOCITY(v_in -> v_out_transformed)`
- 输入：坠落/滑铲/抓钩/火箭跳/传送门保留速度矢量标量，叠加空中微调与墙跑延长动量衰减。
- 状态流转：GravityAccel -> Portal/Slide/Wallrun -> VectorRedirect(Preserve |v|) -> HighSpeedLaunch
- 资源流向：Machinations: PotentialEnergy(Height) -> Converter(PhysicsSurface) -> KineticEnergy(Speed)

## 可调参数

- **技巧超速上限倍率**（`speedCapRatio`）
  - 参考范围（未核验）：1.8x – 3.5x 基础移速
  - 已知例子（未核验）：Titanfall 2 滑铲跳墙可维持 50+ km/h | Quake Strafe-Jump 无硬顶
- **空中转向加速度**（`airAccel`）
  - 参考范围（未核验）：高可控转向 + 低空气阻力
  - 已知例子（未核验）：Source Engine sv_airaccelerate 参数体系

## 关系

- 协同：coyote-input-buffer、kishotenketsu-level-arc、sandbox-emergent-affordance
- 冲突或张力：commitment-animation

## 出现与演变

- 1996 Quake（未核验）：火箭跳与 Bunny-Hop 物理 Bug 意外催生高速竞技美学（未核验）
- 2007 Portal（未核验）：“高速进、高速出”将动量守恒转化为全球公认空间解谜语言（未核验）
- 2016 Titanfall 2（未核验）：把墙跑和滑铲之间的速度保留下来。后来的不少射击游戏参照了它的机动设计。（未核验）

## 会怎么坏

PVP 中高端位移技巧（如 Apex Tap-Strafe）会拉大新老玩家断层至无法命中，导致休闲玩家被虐退。

## 对策

关卡设计提供「保底低门槛通行路线 + 高速进阶捷径」，竞技场里给动量衰减设上限，或者用听得出来的音效提示。

## 验收假设

阈值没有实测依据，是待验证的假设。

单人空地图测试中，玩家在没有敌人的情况下仅靠跑酷/位移仍愿意自发游玩 ≥ 5 分钟。

## 出处线索

- Valve Developer Community: Source Engine Air Acceleration Math（未核验）
- GDC 2008 Kim Swift《Portal Postmortem》（未核验）

## 示意代码（未经运行验证）

```ts
export function redirectThroughPortal(vel: Vec3, inNormal: Vec3, outNormal: Vec3): Vec3 {
  const speed = Math.hypot(vel.x, vel.y, vel.z);
  return { x: outNormal.x * speed, y: outNormal.y * speed, z: outNormal.z * speed };
}
```
