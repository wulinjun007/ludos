# 装备耐久（Equipment Durability & Breakage Cycling）

- 编号：`durability-attrition`
- 层级：L2 资源与成长经济
- 类别：经济平衡
- 体验标签：Challenge、Discovery
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

武器会坏，玩家得不断换武器，战利品一直有用。

## 机制

- 动作：`USE_ITEM(durability -= 1) -> [==0 ? CritShatter(2x) + Destroy : Keep]`
- 输入：武器每次攻击消耗耐久，归零爆碎造成双倍暴击与硬直并永久消失，强制搜集或即兴拾取敌方掉落武器。
- 状态流转：FreshWeapon -> WornWarning(3 hits left) -> ShatterCrit(2x) -> ForcedImprovise
- 资源流向：Machinations: WeaponPool -> UseDrain -> PermanentSink -> ContinuousLootDemand

## 可调参数

- **单武器有效击打数**（`hitsToBreak`）
  - 参考范围（未核验）：18 – 50 次命中
  - 已知例子（未核验）：Zelda BOTW 树枝 4 次 / 骑士剑 27 次 / 碎裂最后一击 2x 伤害
- **临碎提示阈值**（`warningThreshold`）
  - 参考范围（未核验）：最后 3 次攻击红闪提示
  - 已知例子（未核验）：允许玩家刻意把临碎武器扔向敌人触发双倍爆发

## 关系

- 协同：hard-resource-sink、chemistry-state-engine、sandbox-emergent-affordance
- 冲突或张力：无

## 出现与演变

- 1990 Fire Emblem 火焰纹章（未核验）：武器使用次数限制构建战棋核心资源经济学（未核验）
- 2017 Zelda: Breath of the Wild（未核验）：武器会碎，玩家得即兴换武器，大世界里的宝箱也因此一直有用（未核验）

## 会怎么坏

极易诱发“舍不得用好武器综合征(Too Good To Use)”，导致玩家背包堆满神兵却一直拿破木棒刮痧。

## 对策

破碎的瞬间给 2 倍暴击作为补偿；背包故意做得紧张，不丢旧武器就捡不了新武器；基地提供便宜的维修台。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家持有稀有武器超过 30 分钟仍完全不使用的囤积比例应 < 25%。

## 出处线索

- Zelda BOTW Weapon Durability Table (Datamined Weapon_Sword_*.bxml)（未核验）
- GMTK《Why Breath of the Wild’s Weapons Break》Systemic Analysis（未核验）

## 示意代码（未经运行验证）

```ts
export function strikeWithWeapon(w: Weapon): { dmg: number; shattered: boolean } {
  w.durability -= 1;
  const shattered = w.durability <= 0;
  return { dmg: shattered ? w.baseDmg * 2 : w.baseDmg, shattered };
}
```
