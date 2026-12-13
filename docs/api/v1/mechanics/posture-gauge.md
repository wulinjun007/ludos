# 架势条与处决（Posture / Stagger Break Dual-Track Health）

- 编号：`posture-gauge`
- 层级：L1 技能原子与微循环
- 类别：战斗循环
- 体验标签：Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

持续压制会累积敌人的架势，打满就能处决，不用把高血量的 Boss 一点点磨死。

## 机制

- 动作：`BUILD_POSTURE(dmg) - RECOVER(hp_ratio, idle_t)`
- 输入：进攻与弹反推高敌方架势条；一旦停止压制，架势条会随敌方当前血量百分比快速回落；打满立刻触发处决。
- 状态流转：Combat -> PostureRising -> [Idle? FastDecay : Full -> StaggerBreak -> Deathblow]
- 资源流向：Machinations: Aggression -> Pool(Posture) <- NegativeFeedback(HP-Scaled Decay)

## 可调参数

- **血量决定架势恢复速度**（`decayByHpCurve`）
  - 参考范围（未核验）：满血 100% 回速 -> 半血 33% 回速
  - 已知例子（未核验）：Sekiro 关键设计：血条负责拖慢架势恢复，架势条负责终结战斗
- **失衡处决窗**（`staggerWindowSec`）
  - 参考范围（未核验）：2.0 – 3.5s
  - 已知例子（未核验）：给予清晰红点+低沉音效确认处决机会

## 关系

- 协同：parry-deflection、telegraphed-windup、push-forward-sustain
- 冲突或张力：passive-regen

## 出现与演变

- 2009 Final Fantasy XIII（未核验）：Chain/Stagger 失衡槽进入主流 JRPG 体系（未核验）
- 2019 Sekiro（未核验）：和弹反判定绑定，架势的恢复速度随血量变化（未核验）

## 会怎么坏

若架势条完全不衰减，玩家可打一刀跑十圈慢慢攒满，重新退化为龟缩磨血。

## 对策

必须绑定「脱战快速衰减 + 低血量减速」双轨耦合公式，迫使玩家保持贴身高压交互。

## 验收假设

阈值没有实测依据，是待验证的假设。

Boss 战中「靠打满架势条处决」占比应 ≥ 65%，且平均单次脱战发呆时长 < 3 秒。

## 出处线索

- Sekiro Posture Recovery Thresholds (100% HP = 100% regen, <75% = 66%, <50% = 33%, <25% = 0%)（未核验）
- GDC 2020 Analysis of Dual-Meter Combat Pacing（未核验）

## 示意代码（未经运行验证）

```ts
export function postureDecayRate(hpRatio: number, baseDecay: number): number {
  if (hpRatio > 0.75) return baseDecay;
  if (hpRatio > 0.50) return baseDecay * 0.66;
  if (hpRatio > 0.25) return baseDecay * 0.33;
  return 0; // Below 25% HP posture no longer recovers
}
```
