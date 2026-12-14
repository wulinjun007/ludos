# 战争迷雾（Fog of War & Vision Control Economy）

- 编号：`fog-of-war-vision`
- 层级：L3 信息与不确定性
- 类别：信息
- 体验标签：Challenge、Discovery、Narrative
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

看不见的地方需要花资源去侦察，信息本身成了可以争夺的东西。

## 机制

- 动作：`QUERY_VISIBILITY(pos) in {Unexplored, ExploredStale, ActiveSight}`
- 输入：视野受地形高差、草丛、眼位/雷达半径限制；侦查本身需要付出单位成本或暴露风险。
- 状态流转：DarkFog -> SpendScout/Ward -> TemporaryIntel -> AmbushOrCounterRotate
- 资源流向：Machinations: Resource(Ward/Scout) -> Converter(Vision) -> ReducedEntropy(IntelAdvantage)

## 可调参数

- **单人视野上限**（`visionResourceCap`）
  - 参考范围（未核验）：3 假眼 + 1 真眼 (LoL) / 雷达能量 (SC2)
  - 已知例子（未核验）：限制视野全图点亮，确保抓单博弈永不消失
- **反视野手段**（`counterVision`）
  - 参考范围（未核验）：扫描 / 真眼 / 烟雾弹
  - 已知例子（未核验）：形成“插眼—排眼—蹲排眼”三层心理套娃

## 关系

- 协同：pvp-zero-sum-duel、objective-zone-control、extraction-wipe、asymmetric-social-deduction、shrinking-zone
- 冲突或张力：passive-regen

## 出现与演变

- 1995 Warcraft II / StarCraft（已更正：1995（Warcraft II）、1998（StarCraft））：三态迷雾+高地视野差奠定 RTS 信息博弈基石（未核验）
- 2009 League of Legends / Dota 2（已更正：2009（League of Legends）、2013（Dota 2））：把饰品眼/真眼/诡计之雾打造成团队信息经济学核心（未核验）

## 会怎么坏

若反侦查/视野成本失衡，要么全图亮如白昼无处伏击，要么漆黑一片变成纯运气撞脸秒杀。

## 对策

给关键战略目标设声波/倒计时全局提示，把视野竞争聚焦在关键要道与资源点周围。

## 验收假设

阈值没有实测依据，是待验证的假设。

高段位对局中视野控制支出/击杀转化贡献与胜率呈现显著正相关(r > 0.45)，但低段位仍可清晰理解草丛盲区。

## 出处线索

- StarCraft II High-Ground Vision & Scouting Theory (Liquipedia)（未核验）
- Riot Games Season 4 Vision Cap Overhaul Design Manifesto（未核验）

## 示意代码（未经运行验证）

```ts
export function canSee(observer: Unit, target: Unit, terrainHeight: number[][]): boolean {
  const dist = Math.hypot(observer.x - target.x, observer.y - target.y);
  return dist <= observer.visionRadius && terrainHeight[observer.y][observer.x] >= terrainHeight[target.y][target.x];
}
```
