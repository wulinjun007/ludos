# 节奏导演（AI Director Procedural Tension-Release Pacing）

- 编号：`ai-director-pacing`
- 层级：L4 空间与节奏
- 类别：节奏控制
- 体验标签：Sensation、Fellowship、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

系统根据玩家的状态调整刷怪和补给，交替安排紧张和喘息。

## 机制

- 动作：`OBSERVE_PLAYER_INTENSITY() -> SWITCH_PHASE(BuildUp | Peak | Sustain | Relax)`
- 输入：系统持续采样玩家血量、弹药、受击频率与站位密度合成“情感紧张度”，按正弦波目标动态增减刷怪与补给投放。
- 状态流转：BuildUp(SpawnHorde) -> Peak(Intensity>80%) -> PeakSustain(3-5s) -> Relax(StopSpawns+Supply)
- 资源流向：Machinations: TelemetrySensor -> ClosedLoopPIDController -> TargetFlowSineWave

## 可调参数

- **高潮后喘息冷却时长**（`relaxDurationSec`）
  - 参考范围（未核验）：30 – 45 秒
  - 已知例子（未核验）：Valve L4D AI Director 在峰值后强制停刷，让玩家重整情绪再迎下次惊吓
- **残局动态补给救场**（`adaptiveSupply`）
  - 参考范围（未核验）：队伍均血 < 35% 时提高下一房医药包概率
  - 已知例子（未核验）：在不显山露水的前提下制造“差一点全灭却翻盘”的电影感

## 关系

- 协同：auto-fire-movement-focus、push-forward-sustain、passive-regen、rubber-banding-comeback
- 冲突或张力：无

## 出现与演变

- 2005 Resident Evil 4（已核验）：三上真司隐藏动态难度系统，保持生死一线恐怖张力（未核验）
- 2008 Left 4 Dead（已核验）：Valve 公开介绍过 AI Director 的做法，之后很多游戏跟着做动态节奏（未核验）
- 2014 Alien: Isolation（已核验）：双层 AI 导演（宏观导演知道玩家位置，异形本体仅获模糊线索）（未核验）

## 会怎么坏

如果动态难度调节太露骨（如玩家故意掉血就能白嫖神装，或打太好被恶意刷 10 只 Boss 惩罚），会摧毁公平信任。

## 对策

把动态调节严格限定在「节奏间隔与遭遇变体」，绝不暗改同一只怪的基础血量或伤害数值（如《生化危机4》隐式上限管控）。

## 验收假设

阈值没有实测依据，是待验证的假设。

30 分钟合作关卡内呈现出 4–6 个清晰的心流峰谷波形，同一张图重玩 5 次的遭遇热点重合率 < 30%。

## 出处线索

- GDC 2009 Michael Booth (Valve)《The AI Systems of Left 4 Dead》Original Slides（未核验）
- AI and Games: Dual-AI Director Architecture of Alien: Isolation（未核验）

## 示意代码（未经运行验证）

```ts
export function stepDirector(intensity: number, phase: DirectorPhase, timer: number): DirectorPhase {
  if (phase === 'BUILD_UP' && intensity > 0.85) return 'PEAK_FADE';
  if (phase === 'PEAK_FADE' && intensity < 0.25) return 'RELAX';
  if (phase === 'RELAX' && timer > 35) return 'BUILD_UP';
  return phase;
}
```
