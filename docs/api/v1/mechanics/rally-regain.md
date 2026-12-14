# 受击后反击回血（Rally / Regain Counter-Attack Window）

- 编号：`rally-regain`
- 层级：L1 技能原子与微循环
- 类别：战斗循环
- 体验标签：Sensation、Challenge
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

让玩家挨打后不急着后退喝药，而是马上反击，把刚掉的血抢回来。

## 机制

- 动作：`RECOVER_RALLY_POOL(dmg_dealt, window_sec)`
- 输入：受到伤害后，扣除血量变为白色虚血保留 4–5 秒；窗口内反击命中敌人可按比例把虚血转回实血。
- 状态流转：HitTaken -> RallyPoolActive(4.5s) -> [CounterHit? RegainHP : TimeoutDecay]
- 资源流向：Machinations: DamageTaken -> TemporaryBuffer(RallyHP) -> CounterHitConverter -> RealHP

## 可调参数

- **虚血留存窗**（`rallyWindowSec`）
  - 参考范围（未核验）：3.5 – 5.0s
  - 已知例子（未核验）：Bloodborne: ~4.5s，且连打倒地尸体仍可回血 0.5s
- **最大可抢回比例**（`regainCap`）
  - 参考范围（未核验）：70% – 100%
  - 已知例子（未核验）：重武器单刀抢回量远高于轻武器

## 关系

- 协同：stamina-commitment、corpse-run-tension、iframes-dodge-roll
- 冲突或张力：passive-regen

## 出现与演变

- 1995 Vampire Hunter / Tekken Tag（已更正：1995（Vampire Hunter）、1999（Tekken Tag Tournament））：格斗游戏红血可恢复机制雏形（未核验）
- 2015 Bloodborne（已核验）：取消盾牌 + 虚血反抢，重塑魂系进攻侵略性（未核验）

## 会怎么坏

若反抢回血量大于敌方 DPS 且霸体过强，玩家会退化成“无脑对撸换血”，无视一切闪避操作。

## 对策

再次受击时立刻清空上一轮未抢回的虚血池，防止无脑站桩换血。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在受击后 3 秒内选择立刻反击而非后退喝药的比例达到 40%–65%。

## 出处线索

- Bloodborne Wiki Rally Potential Table per Weapon Move（未核验）
- Hidetaka Miyazaki Interviews on Shifting from Shield to Aggression（未核验）

## 示意代码（未经运行验证）

```ts
export function onTakeDamage(p: Player, dmg: number) {
  p.rallyPool = dmg; // Previous unrecovered rallyPool is overwritten to prevent face-tanking
  p.rallyTimer = 4.5;
  p.hp = Math.max(0, p.hp - dmg);
}
```
