# 隐藏身份推理（Asymmetric Hidden-Role Social Deduction）

- 编号：`asymmetric-social-deduction`
- 层级：L3 信息与不确定性
- 类别：信息
- 体验标签：Fellowship、Narrative、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

少数人知道身份，多数人靠观察、对质和投票来找出他们。

## 机制

- 动作：`INFORMED_MINORITY(Impostors) vs UNINFORMED_MAJORITY(Crew)`
- 输入：少数派掌握完整身份信息并拥有破坏/暗杀能力；多数派靠物理任务进度、空间目击证词与定时公投会议推理抓鬼。
- 状态流转：RoamAndTasks(SpatialAlibi) -> BodyFound -> EmergencyDebate -> MajorityVote -> Eject
- 资源流向：Machinations: InformationAsymmetry -> SocialSignal/Deception -> GroupTrustDynamics

## 可调参数

- **少数派黄金占比**（`impostorRatio`）
  - 参考范围（未核验）：18% – 25% (如 10 人局 2 狼)
  - 已知例子（未核验）：人数比过高 1 轮速杀，过低狼人无任何操作空间
- **物理证据锚点**（`alibiMechanics`）
  - 参考范围（未核验）：监控/心率/任务条/通风管
  - 已知例子（未核验）：让发言有客观空间时间轴可盘，而非纯口水战

## 关系

- 协同：cognitive-rule-escalation、fog-of-war-vision、objective-zone-control
- 冲突或张力：meta-progression-unlock

## 出现与演变

- 1986 Mafia / Werewolf 狼人杀（已核验）：Dmitry Davidoff 莫斯科大学心理学实验诞生隐藏身份博弈范式（未核验）
- 2018 Among Us（已核验）：加入 2D 空间实时跑图、监控与物理任务，引爆全球破圈现象（未核验）

## 会怎么坏

野人房极易出现“开局乱票、暴躁互喷、早死玩家挂机无聊、场外语音作弊”等社交生态溃败。

## 对策

给已死亡玩家留幽灵任务保留参与感 + 缩短单局至 6–10 分钟 + 引入第三方中立阵营(Goose Goose Duck 呆呆鸟)打破固定套路。

## 验收假设

阈值没有实测依据，是待验证的假设。

好人阵营与隐藏阵营的长期胜率维持在 46%–54%，且平均每局会议有效信息引用 ≥ 3 次。

## 出处线索

- InnerSloth Among Us Role Ratio & Emergency Sabotage Design Breakdown（未核验）
- Game Theory Analysis of Mafia: Informed Minority vs Uninformed Majority (Braverman et al. 2008)（未核验）

## 示意代码（未经运行验证）

```ts
export function checkVictory(aliveCrew: number, aliveImpostors: number, tasksPct: number) {
  if (aliveImpostors === 0 || tasksPct >= 1) return 'CREW_WIN';
  if (aliveImpostors >= aliveCrew) return 'IMPOSTOR_WIN';
  return 'ONGOING';
}
```
