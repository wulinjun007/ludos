# 部位破坏（Targeted Part-Break & Functional Crippling）

- 编号：`part-break-stagger`
- 层级：L1 技能原子与微循环
- 类别：系统交互
- 体验标签：Challenge、Discovery、Fantasy
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

Boss 的部位可以单独打坏，打坏以后它的招式会变弱，不再只是一根大血条。

## 机制

- 动作：`DAMAGE_SUBPART(part_id) -> BREAK_AND_CRIPPLE(enemy_moveset)`
- 输入：敌人按头部/尾部/翅膀/护甲独立计算肉质倍率与破坏阈值；打爆部位立刻触发大硬直、改变招式范围并产出专属素材。
- 状态流转：PartIntact -> ThresholdReached -> VisualSever + BigStagger + MoveNerf + BonusLoot
- 资源流向：Machinations: PrecisionTargeting -> Converter(PartBreak) -> TacticalAdvantage + RareResource

## 可调参数

- **肉质伤害差异倍率**（`hitzoneMultiplier`）
  - 参考范围（未核验）：0.2x (弹刀硬甲) – 1.8x (弱点)
  - 已知例子（未核验）：Monster Hunter 肉质表直接引导玩家主动抢占危险弱点身位
- **破坏后机制削弱**（`mechanicalPayoff`）
  - 参考范围（未核验）：断尾缩减扫尾判定 40% / 破翼取消起飞
  - 已知例子（未核验）：Horizon Zero Dawn 拆下机器炮台反手捡起射击

## 关系

- 协同：hitstop-cancel-chain、commitment-animation、deterministic-crafting-converter
- 冲突或张力：无

## 出现与演变

- 2004 Monster Hunter（已核验）：断尾破头改变攻击判定并挂钩锻造掉落，开创狩猎共斗支柱（未核验）
- 2008 Dead Space（已核验）：战术断肢取代传统爆头，把部位破坏做成恐怖射击核心（未核验）
- 2017 Horizon Zero Dawn（已核验）：把破坏拆下的重武器转化为玩家可拾取武器（未核验）

## 会怎么坏

如果打非弱点全部无脑刮痧且弱点永远够不着（如一直浮空），会给近战武器造成极大折磨。

## 对策

设计“打脚倒地 → 倒地露头输出”的部位连锁链（修脚倒地 loop），给所有武器留出主动制造窗口的手段。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在 Boss 战中有明确靶向攻击特定部位的命中占比应 > 60%，且部位破坏后明显改变后半场打法。

## 出处线索

- Capcom Monster Hunter Hitzone & Part-Break Threshold Tables (Kiranico)（未核验）
- GDC 2009 Dead Space Strategic Dismemberment Design Talk（未核验）

## 示意代码（未经运行验证）

```ts
export function hitPart(boss: Boss, partId: string, rawDmg: number) {
  const part = boss.parts[partId];
  const dmg = rawDmg * part.hitzoneMult;
  boss.hp -= dmg; part.breakAccum += dmg;
  if (!part.broken && part.breakAccum >= part.threshold) { part.broken = true; boss.disableMoves(part.linkedMoves); }
}
```
