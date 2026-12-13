# 能力门控与捷径（Ability-Gated Metroidvania Topology）

- 编号：`ability-gate-metroidvania`
- 层级：L4 空间与节奏
- 类别：关卡结构
- 体验标签：Discovery、Challenge、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

新能力同时是钥匙：先让玩家看见去不了的地方，拿到能力后再回来。

## 机制

- 动作：`UNLOCK_EDGE(Ability_k) => OPEN_BACKTRACK_SHORTCUT(Zone_A <-> Zone_B)`
- 输入：将新位移/战斗能力（二段跳/冲刺/爬墙）直接兼作“钥匙”，同时改变移动手感、战斗连段与地图连通图。
- 状态流转：ObserveLock -> ExploreBranch -> AcquireAbility -> BacktrackWithNewPower -> LoopShortcutOpen
- 资源流向：Machinations: SpatialGraph(DAG with Cycles) + AbilityKeys -> Layered World Revelation

## 可调参数

- **锁孔提前曝光距**（`gatePreviewDistance`）
  - 参考范围（未核验）：拿到能力前 15–45 分钟提前路过锁孔
  - 已知例子（未核验）：Super Metroid / Hollow Knight 制造强烈好奇心悬念
- **传送点密度**（`fastTravelUnlock`）
  - 参考范围（未核验）：每大区 1–2 个站点，防后期无聊跑图
  - 已知例子（未核验）：Hollow Knight 鹿角虫车站保持探索与便捷平衡

## 关系

- 协同：knowledge-gate-metroidbrainia、coyote-input-buffer、attrition-checkpoint、corpse-run-tension、kishotenketsu-level-arc、oxygen-depth-tether
- 冲突或张力：无

## 出现与演变

- 1994 Super Metroid（未核验）：无文字垂直引导+隐藏高级技巧跳关(Sequence Break)，树立品类丰碑（未核验）
- 2011 Dark Souls（未核验）：把类银河城垂直捷径电梯环网搬入 3D 立体空间（传火祭祀场）（未核验）
- 2017 Hollow Knight（未核验）：十字路口多重非线性路径，打破单线锁钥顺序（未核验）

## 会怎么坏

若地图缺少视觉地标区分、且没有“自定义地图标记”，玩家拿到新能力后根本想不起 3 小时前哪个房间有高台。

## 对策

给每个区域赋予鲜明色温/建筑剪影 + 自动记录未探明出口 + 像《波斯王子：失落的王冠》支持一键截屏钉在地图上。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家在获得核心新能力后的 5 分钟内，能不靠攻略自主定位至少 1 处之前路过的可解锁支线。

## 出处线索

- Joris Dormans《Adventures in Level Design: Generating Missions and Spaces》(Cyclic Graph Theory)（未核验）
- GMTK《Boss Keys》Series: Metroidvania Dependency Graph Analysis（未核验）

## 示意代码（未经运行验证）

```ts
export function getReachableRooms(graph: Edge[], start: string, abilities: Set<string>): Set<string> {
  const visited = new Set([start]), q = [start];
  while (q.length) {
    const cur = q.shift()!;
    for (const e of graph) if (e.from === cur && (!e.req || abilities.has(e.req)) && !visited.has(e.to)) {
      visited.add(e.to); q.push(e.to);
    }
  }
  return visited;
}
```
