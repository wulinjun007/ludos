# 连击衰减与评分（Combo Decay & Style Rank Meter）

- 编号：`combo-decay-meter`
- 层级：L0 核心动词与手感
- 类别：打击感
- 体验标签：Expression、Challenge、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

连击分数会随时间往下掉，重复同一招加分很少，玩家得不停换招、保持进攻。

## 机制

- 动作：`SCORE_VARIETY(move_id) - DECAY(dt)`
- 输入：每次使用不同招式命中提升评分槽；重复同一招式收益急剧递减；停止进攻或受击大幅扣槽。
- 状态流转：D -> C -> B -> A -> S -> SS -> SSS (dynamic BGM layer & reward multiplier)
- 资源流向：Machinations: VarietyAction -> Source(Style) <-> ContinuousDrain(TimeDecay + HitPenalty)

## 可调参数

- **复读同一招式衰减**（`repeatPenalty`）
  - 参考范围（未核验）：第2次 50% / 第3次 0%
  - 已知例子（未核验）：DMC5 & ULTRAKILL 均强制切换武器/招式才能升至 SSS
- **脱战掉槽延迟**（`decayDelaySec`）
  - 参考范围（未核验）：2.5 – 4.5s
  - 已知例子（未核验）：驱动玩家主动用位移拉近下一只怪

## 关系

- 协同：hitstop-cancel-chain、push-forward-sustain、parry-deflection
- 冲突或张力：passive-regen

## 出现与演变

- 2001 Devil May Cry（未核验）：发明 D–SSS 风格评价体系，重塑动作游戏核心目标函数（未核验）
- 2020 ULTRAKILL（未核验）：引入武器新鲜度(Freshness) + 风格等级抵消血量上限污染（未核验）

## 会怎么坏

若高评分只给虚荣字母却不挂钩动态音乐、资源掉落或机制强化，中段玩家很快会无视评分系统。

## 对策

把评分等级绑定动态编曲音轨（DMC5）+ 经验/货币倍率 + ULTRAKILL 式按风格等级降低硬伤害上限。

## 验收假设

阈值没有实测依据，是待验证的假设。

通关玩家平均使用的不同招式种类占比应 ≥ 角色招式库总数的 60%。

## 出处线索

- Hideaki Itsuno GDC 2019《Devil May Cry 5》Style Rank & Dynamic Audio System（未核验）
- ULTRAKILL Wiki: Weapon Freshness Multiplier Formula (1.5x -> 0.0x)（未核验）

## 示意代码（未经运行验证）

```ts
export function calcStyleGain(moveId: string, recentQueue: string[], baseGain: number): number {
  const repeats = recentQueue.filter(id => id === moveId).length;
  return baseGain * Math.max(0, 1 - repeats * 0.45);
}
```
