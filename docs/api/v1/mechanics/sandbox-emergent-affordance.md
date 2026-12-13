# 沙盒物理（Emergent Sandbox Affordance & Toybox）

- 编号：`sandbox-emergent-affordance`
- 层级：L4 空间与节奏
- 类别：关卡结构
- 体验标签：Expression、Discovery、Fellowship
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

环境里的东西都遵循同一套物理规则，玩家可以自己拼出工具和玩法。

## 机制

- 动作：`COMBINE_PRIMITIVES(Physics + Joints + Redstone/Logic + WorldBlocks)`
- 输入：给所有环境物体赋予一致物理质量、浮力、粘连、动力与逻辑信号，玩家自由拼装载具、红石机器或荒诞陷阱。
- 状态流转：ObserveAffordance -> PrototypeContraption -> EmergentResult -> ViralShare
- 资源流向：Machinations: OrthogonalBuildingBlocks -> CombinatorialCreativity -> InfiniteUGC

## 可调参数

- **可供性直觉度**（`affordanceClarity`）
  - 参考范围（未核验）：无需说明书即可从外观看懂功能
  - 已知例子（未核验）：Zelda Tears of the Kingdom 究极手+风扇/火箭零门槛造高达

## 关系

- 协同：momentum-portal-conservation、chemistry-state-engine、automation-belt-throughput、durability-attrition、nemesis-procedural-rivalry
- 冲突或张力：无

## 出现与演变

- 2009 Minecraft（未核验）：体素破坏重建 + 红石图灵完备逻辑，打造史上最伟大沙盒（未核验）
- 2023 Zelda: Tears of the Kingdom（未核验）：Ultrahand 物理刚体实时粘连+左纳乌组件把工程创造大众化（未核验）

## 会怎么坏

如果完全没有宏观目标引导，非创造型玩家在 30 分钟后就会陷入“我不知道该干嘛”的虚无空旷感。

## 对策

采用「开放沙盒 + 轻量目标钩子（如《我的世界》末影龙/《王国之泪》神庙考题）」，先给具体问题再放任你用离谱手段破题。

## 验收假设

阈值没有实测依据，是待验证的假设。

社交媒体 UGC 分享中，策划团队在开发期从未预想过的野生造物/玩法占比 ≥ 40%。

## 出处线索

- GDC 2024 Takuhiro Dohta《Tunes of the Kingdom: Evolving Physics and Sounds for Tears of the Kingdom》（未核验）
- Don Norman《The Design of Everyday Things》Affordance Theory Applied to Games（未核验）

## 示意代码（未经运行验证）

```ts
export interface PhysicalAffordance { mass: number; buoyancy: number; conductive: boolean; attachSockets: Vec3[]; }
```
