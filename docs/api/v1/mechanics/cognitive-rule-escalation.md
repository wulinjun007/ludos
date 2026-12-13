# 规则逐日叠加（Cognitive Rule Escalation & Bureaucratic Tension）

- 编号：`cognitive-rule-escalation`
- 层级：L1 技能原子与微循环
- 类别：决策结构
- 体验标签：Challenge、Narrative
- 评审状态：AI 起草，未经人工评审

## 解决什么问题

规则一天比一天多，时间又紧，查证件本身变成了游戏的压力来源。

## 机制

- 动作：`VERIFY_ARTIFACT(doc_fields, active_rules[], timer)`
- 输入：每天新增 1–2 条互斥或繁琐的审查细则；玩家需在有限桌面空间与倒计时内交叉比对多份证件，出错扣薪。
- 状态流转：NewDayRuleAdded -> InspectDocs -> [Error? CitationFine : Paycheck] -> FamilySurvivalBill
- 资源流向：Machinations: DailyRuleCount↑ -> CognitiveLoad↑ -> ErrorRate↑ -> MoralDilemma(Bribe vs Duty)

## 可调参数

- **规则递增频率**（`ruleAddRate`）
  - 参考范围（未核验）：+1 条核心规则 / 关卡日
  - 已知例子（未核验）：Papers, Please 31 天从 1 条核查滚雪球至 9 种证件联动
- **计件经济倒逼**（`timePressure`）
  - 参考范围（未核验）：每审 1 人 +$5，家庭日支出固定
  - 已知例子（未核验）：把“为了养家追求速度”与“为了不罚款追求精准”做成死结冲突

## 关系

- 协同：turn-based-phase-split、stress-affliction-spiral、asymmetric-social-deduction
- 冲突或张力：commitment-animation、parry-deflection、iframes-dodge-roll

## 出现与演变

- 2013 Papers, Please（未核验）：Lucas Pope 开创“官僚审查即核心玩法+反乌托邦叙事”奇迹（未核验）
- 2016 Overcooked（未核验）：把规则叠加与空间拥堵带入多人合作高压喜剧（未核验）

## 会怎么坏

如果缺乏道德抉择或叙事爆点，纯核对文字会退化为枯燥的“上班打零工”。

## 对策

必须嵌入「规则与良知的正面冲突」（比如证件过期却哀求逃命的夫妻）让机制张力升华为伦理戏剧。

## 验收假设

阈值没有实测依据，是待验证的假设。

第 10 天后玩家的“失误率”稳定在 10%–25%，且面对道德贿赂事件时选择分化率接近 50/50。

## 出处线索

- Lucas Pope《Papers, Please》DevLog (TIGSource 2012–2013 Primary Archive)（未核验）
- GDC 2014 Microtalk on UI Space as Cognitive Budget（未核验）

## 示意代码（未经运行验证）

```ts
export function auditDiscrepancy(docA: Record<string, string>, docB: Record<string, string>, rules: Rule[]) {
  return rules.filter(r => !r.validate(docA, docB)).map(r => r.code);
}
```
