# 追赶机制（Negative-Feedback Rubber-Banding Comeback）

- 编号：`rubber-banding-comeback`
- 层级：L5 长线、对抗与生态
- 类别：对抗平衡
- 体验标签：Fellowship、Sensation
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

落后的玩家获得一些帮助，大部分人在大部分时间里都还有机会赢。

## 机制

- 动作：`ADJUST_ODDS_BY_RANK(player_rank) => BETTER_ITEMS_FOR_TRAILING`
- 输入：排名越靠后，抽到强力道具（金蘑菇/闪电/蓝龟壳）、选秀优先权或追赶经验的权重越高。
- 状态流转：FallBehind -> TrailingAssistTriggered -> PackTightens -> PhotoFinishClimax
- 资源流向：Machinations: RankGap -> NegativeFeedbackGain -> TightensVarianceToFinishLine

## 可调参数

- **按与第一名物理距离赋权**（`itemTableByDistance`）
  - 参考范围（未核验）：马里奥赛车 8 改为按距离而非名次抽道具
  - 已知例子（未核验）：防止“紧咬第一的第二名”抽到超模道具反杀，同时真帮落后玩家追回战团

## 关系

- 协同：interest-compound-economy、shared-pool-draft、ai-director-pacing、kill-snowball-bounty、bounty-shutdown-sink
- 冲突或张力：无

## 出现与演变

- 1992 Super Mario Kart（未核验）：开创按排名动态分发道具表，统治合家欢竞速三十年（未核验）
- 2019 Teamfight Tactics（未核验）：选秀环节按最低血量优先挑选装备，成为策略追赶范例（未核验）

## 会怎么坏

若橡皮筋过强（“蓄意控分苟后排最后冲刺”成为最强策略，俗称 Bagging），严肃玩家会感到前期努力全是笑话。

## 对策

马车 8 后期补丁专门给原地停顿/倒车摸箱子加“禁发强道具惩罚”，把橡皮筋控制在让高手依然 75%+ 胜率的柔和区间。

## 验收假设

阈值没有实测依据，是待验证的假设。

终点线前 10 秒内前 4 名差距在 2 秒以内的精彩胶着局占比 ≥ 50%，同时高水平玩家长期胜率仍显著高于新手。

## 出处线索

- Mario Kart 8 Deluxe Datamined Distance-Based Item Probability Tables (MarioWiki)（未核验）
- Nintendo MK8D Wave 6 Anti-Bagging Patch Analysis（未核验）

## 示意代码（未经运行验证）

```ts
export function trailingItemTier(distBehindFirst: number, isStalling: boolean): 'DEFENSE' | 'MID' | 'POWER' {
  if (isStalling) return 'DEFENSE'; // Anti-bagging guard
  return distBehindFirst > 4500 ? 'POWER' : distBehindFirst > 1500 ? 'MID' : 'DEFENSE';
}
```
