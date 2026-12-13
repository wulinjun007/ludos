# 规则可改写（Rules-as-Objects Meta-Logic Manipulation）

- 编号：`rule-as-object-logic`
- 层级：L1 技能原子与微循环
- 类别：决策结构
- 体验标签：Discovery、Expression
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

规则本身是关卡里的方块，玩家推动方块就能改写规则。

## 机制

- 动作：`PARSE_WORLD_SENTENCES(SUBJECT + IS + PROPERTY)`
- 输入：关卡内的文字方块构成实时生效的引擎规则（如 WALL IS STOP、BABA IS YOU）；推动一个方块即可重写物理法则。
- 状态流转：PushWordBlock -> RecompileRuleAST -> InstantWorldBehaviorShift -> EurekaSolution
- 资源流向：Machinations: SpatialAction -> MetaRuleMutation -> NonLinearSolutionSpace

## 可调参数

- **语法词类上限**（`ruleGrammar`）
  - 参考范围（未核验）：名词 + 连词(IS/HAS/AND) + 属性
  - 已知例子（未核验）：Baba Is You 用极简主系表语法支撑 200+ 烧脑关卡
- **无限步撤销栈**（`undoDepth`）
  - 参考范围（未核验）：必须支持 100% 状态快照回退
  - 已知例子（未核验）：消除实验挫败，鼓励大胆测试疯狂组合

## 关系

- 协同：turn-based-phase-split、knowledge-gate-metroidbrainia、deterministic-preview
- 冲突或张力：parry-deflection、commitment-animation

## 出现与演变

- 2019 Baba Is You（未核验）：Game Jam 冠军作品，成为“规则即实体”元谜题品类代名词（未核验）
- 2022 Patrick’s Parabox（未核验）：把“空间包含自身(递归盒子)”做成可推拉规则对象（未核验）

## 会怎么坏

规则交互组合爆炸极易产生“逃课解(Unintended Cheese)”或死锁；同时高抽象逻辑会挡住非硬核解谜人群。

## 对策

用自动化 SAT/BFS 求解器扫描关卡是否存在一步通关漏洞，并通过「单关仅引入 1 个新词汇」控制学习曲线。

## 验收假设

阈值没有实测依据，是待验证的假设。

玩家产生“啊哈时刻(Aha! Moment)”后的通关执行步数应短小精悍（验证思路正确而非繁琐体力活）。

## 出处线索

- Arvi Teikari (Hempuli) GDC 2020《Reading the Rules of Baba Is You》（未核验）
- Nordic Game Jam 2017 Original Prototype Postmortem（未核验）

## 示意代码（未经运行验证）

```ts
// Live Rule Compiler: parses grid triplets [NOUN, 'IS', PROP] every step
export function compileRules(grid: Token[][]): Map<string, Set<string>> {
  const rules = new Map<string, Set<string>>();
  for (const [subj, verb, prop] of scanHorizontalAndVerticalTriplets(grid)) {
    if (verb === 'IS') (rules.get(subj) ?? rules.set(subj, new Set()).get(subj)!).add(prop);
  }
  return rules;
}
```
