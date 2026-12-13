# 起承转合的关卡节奏（Kishōtenketsu 4-Beat Level Grammar）

- 编号：`kishotenketsu-level-arc`
- 层级：L4 空间与节奏
- 类别：教学与节奏
- 体验标签：Discovery、Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

不弹文字教程，在几分钟的一关里按“安全引入、组合、反转、收尾”的顺序教会玩家。

## 机制

- 动作：`BEAT_SEQUENCE(IntroSafe -> DevelopRisk -> TwistCombine -> ConclusionCelebration)`
- 输入：起（安全地试错）→ 承（加风险、变节奏）→ 转（和另一个机制组合出新情况）→ 合（收尾）。
- 状态流转：SafeRoom -> EscalatedTest -> SurprisingTwist -> MasteryFinale
- 资源流向：Machinations: SkillAtomIntro -> MasteryRamp -> CreativeTwist -> IntrinsicJoy

## 可调参数

- **“起”段容错率**（`safeIntroDeaths`）
  - 参考范围（未核验）：失败零死亡或 0 秒原地复活
  - 已知例子（未核验）：Nintendo EPD Super Mario 3D World：关卡常用的四段结构

## 关系

- 协同：momentum-portal-conservation、coyote-input-buffer、ability-gate-metroidvania
- 冲突或张力：无

## 出现与演变

- 1985 Super Mario Bros. World 1-1（未核验）：宫本茂用单屏构图完成史上最伟大无文字教学（未核验）
- 2013 Super Mario 3D World（未核验）：林田宏一公开“起承转合”四步关卡设计方法论，轰动全球业界（未核验）

## 会怎么坏

如果关卡只重复同一个机关 10 次而缺乏“转(Twist)”，玩家第 2 分钟就会陷入审美疲劳。

## 对策

每关只围绕 1 个核心新机制展开，但在第 3 段强制把该机制和另一基础规则做一次惊喜反转。

## 验收假设

阈值没有实测依据，是待验证的假设。

关闭所有 UI 教程弹窗后，90% 以上新手仍能在 60 秒内自主学会“起”段机制并通过“承”段考验。

## 出处线索

- GDC 2012 Koichi Hayashida《Thinking in 3D: Kishōtenketsu Level Design in Super Mario》（未核验）
- GMTK《Super Mario 3D World’s 4 Step Level Design》（未核验）

## 示意代码（未经运行验证）

```ts
export const LEVEL_BEATS = ['KI_SAFE_INTRO', 'SHO_ESCALATE', 'TEN_TWIST_COMBO', 'KETSU_FINALE'] as const;
```
