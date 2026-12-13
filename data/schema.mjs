// LUDOS data layer — editorial frame, heuristic rules, review lenses.
// Everything in this file is this project's own construct and is AI-drafted.
// The six-layer frame is NOT an industry-standard taxonomy, and the conflict
// rules are heuristics that have not been calibrated against held-out cases.
// The /method page states both facts to readers.

export const LAYERS = [
  {
    id: 'L0',
    name: '核心动词与手感',
    enName: 'Core verbs & feel',
    question: '按下按键后的几百毫秒里发生了什么？',
    description: '判定窗口、无敌帧、顿帧、输入缓冲、动作承诺。这一层决定操作“跟不跟手”。',
    relatedResources: []
  },
  {
    id: 'L1',
    name: '技能原子与微循环',
    enName: 'Skill atoms & micro-loops',
    question: '玩家在 3 到 30 秒里反复做的那件事是什么？',
    description: '架势、续航、部位破坏、回合拆分。这一层决定单场战斗的节奏与张力。',
    relatedResources: ['lost-garden']
  },
  {
    id: 'L2',
    name: '资源与成长经济',
    enName: 'Resources & progression',
    question: '什么东西在产生、沉淀、被消耗？',
    description: '牌库循环、乘区、保底、回收槽。这一层决定玩家的投入如何积累，以及会不会失控。',
    relatedResources: ['machinations']
  },
  {
    id: 'L3',
    name: '信息与不确定性',
    enName: 'Information & uncertainty',
    question: '玩家做决定时知道什么，不知道什么？',
    description: '输入随机、输出随机、意图预告、伪随机分布。这一层决定输赢能否归因于玩家自己。',
    relatedResources: ['mit-uncertainty']
  },
  {
    id: 'L4',
    name: '空间与节奏',
    enName: 'Space & pacing',
    question: '玩家往哪里走，什么时候紧、什么时候松？',
    description: '能力门控、缩圈、检查点、AI 导演。这一层决定一次游玩的起伏。',
    relatedResources: []
  },
  {
    id: 'L5',
    name: '长线、对抗与生态',
    enName: 'Meta, competition & ecosystem',
    question: '一局结束之后，还剩下什么？',
    description: '永久死亡、元成长、赛季重置、滚雪球与追赶。这一层决定一款游戏能活多久。',
    relatedResources: []
  }
];

// A rule fires when EVERY group in `all` has at least one selected mechanic
// AND none of the `none` list is selected. Groups inside one rule are disjoint.
export const SYSTEMIC_CONFLICT_RULES = [
  {
    id: 'turtling-stalemate',
    name: '龟缩拖延',
    enName: 'Turtling stalemate',
    severity: 'critical',
    summary: '免费的被动续航，叠上高代价的损失或消耗，而没有任何机制奖励进攻：等待就成了最优解。',
    all: [
      { key: 'free-sustain', label: '零成本续航', any: ['passive-regen'] },
      { key: 'pressure', label: '高代价的损失或消耗', any: ['permadeath-run', 'extraction-wipe', 'corpse-run-tension', 'attrition-checkpoint', 'stamina-commitment', 'oxygen-depth-tether'] }
    ],
    none: { key: 'aggression', label: '奖励进攻的机制', any: ['push-forward-sustain', 'rally-regain', 'combo-decay-meter', 'shrinking-zone', 'posture-gauge'] },
    example: '《DOOM》(2016) 的开发团队公开讲过，早期版本的战斗节奏偏保守，最终版改为“进攻换资源”。'
  },
  {
    id: 'post-decision-rng-stakes',
    name: '高代价叠输出随机',
    enName: 'Stakes on post-decision randomness',
    severity: 'critical',
    summary: '玩家已经做出决定，结果再由掷骰决定；一旦失手代价不可逆。玩家会把失败归因于系统而不是自己。',
    all: [
      { key: 'post-rng', label: '决策后的随机结算', any: ['output-rng-crit'] },
      { key: 'stakes', label: '不可逆的高代价', any: ['permadeath-run', 'extraction-wipe', 'corpse-run-tension', 'stress-affliction-spiral'] }
    ],
    none: { key: 'mitigation', label: '随机缓冲', any: ['visible-enemy-intent', 'deterministic-preview', 'pseudo-random-prd', 'meta-insurance-floor'] },
    example: '《XCOM》系列“高命中率连续落空”的挫败感是玩家社区长期讨论的话题；《Into the Breach》公开全部敌方攻击并去掉命中判定。'
  },
  {
    id: 'sinkless-growth',
    name: '只增不减的经济',
    enName: 'Sinkless growth',
    severity: 'critical',
    summary: '产出和流动性很强，财富又能长期沉淀，却没有任何东西被真正消耗掉。存量只会越积越多。',
    all: [
      { key: 'faucet', label: '强流动性或无上限产出', any: ['free-market-auction', 'automation-belt-throughput'] },
      { key: 'persist', label: '跨局沉淀的财富', any: ['meta-progression-unlock', 'interest-compound-economy'] }
    ],
    none: { key: 'sink', label: '不可逆的回收', any: ['hard-resource-sink', 'extraction-wipe', 'permadeath-run', 'seasonal-ladder-reset', 'durability-attrition'] },
    example: '《暗黑破坏神 III》2012 年上线时的拍卖行削弱了“自己打宝”的动机，两年后被移除。'
  },
  {
    id: 'dual-channel-overload',
    name: '帧操作叠规划负荷',
    enName: 'Dual-channel overload',
    severity: 'high',
    summary: '一边要求毫秒级的实时操作，一边要求高负荷的实时规划，两件事挤在同一个时间窗里。',
    all: [
      { key: 'frame', label: '毫秒级实时操作', any: ['parry-deflection', 'iframes-dodge-roll', 'hitstop-cancel-chain', 'commitment-animation'] },
      { key: 'planning', label: '高负荷的实时规划', any: ['deckbuilding-cycle', 'rule-as-object-logic', 'cognitive-rule-escalation', 'automation-belt-throughput', 'socket-combinatorics'] }
    ],
    none: { key: 'separation', label: '时间通道隔离', any: ['tactical-time-dilation', 'turn-based-phase-split'] },
    example: '《Transistor》用可暂停的规划模式把“选技能”和“走位躲打”分成两个阶段。'
  },
  {
    id: 'positive-feedback-runaway',
    name: '正反馈失控',
    enName: 'Positive feedback runaway',
    severity: 'high',
    summary: '优势会自我放大，又处在零和对抗里，没有任何机制替落后的一方踩刹车。开局的小差距会在中期决定整局。',
    all: [
      { key: 'gain', label: '自我放大的增长', any: ['exponential-multiplier-scaling', 'interest-compound-economy', 'kill-snowball-bounty'] },
      { key: 'contest', label: '零和对抗', any: ['pvp-zero-sum-duel', 'elixir-positive-trade'] }
    ],
    none: { key: 'damping', label: '负反馈', any: ['rubber-banding-comeback', 'bounty-shutdown-sink', 'shared-pool-draft', 'ai-director-pacing'] },
    example: 'MOBA 类游戏后来普遍加入“终结赏金”和连败补贴，用来对冲前期的击杀滚雪球。'
  },
  {
    id: 'skill-floor-cliff',
    name: '新手断崖',
    enName: 'Skill-floor cliff',
    severity: 'medium',
    summary: '操作要求很严，失误代价又很重，却没有任何宽容或引导。新玩家在学会之前就被反复惩罚。',
    all: [
      { key: 'execution', label: '严格的操作要求', any: ['parry-deflection', 'commitment-animation', 'iframes-dodge-roll'] },
      { key: 'punish', label: '严厉的失误代价', any: ['permadeath-run', 'corpse-run-tension', 'extraction-wipe'] }
    ],
    none: { key: 'forgiveness', label: '宽容与引导', any: ['coyote-input-buffer', 'telegraphed-windup', 'meta-progression-unlock', 'visible-enemy-intent'] },
    example: '《黑暗之魂 II》把翻滚无敌帧与“适应力”属性挂钩且不在游戏内说明，常被拿来讨论上手门槛问题。'
  },
  {
    id: 'sustain-standoff',
    name: '续航压过爆发',
    enName: 'Sustain standoff',
    severity: 'high',
    summary: '持续治疗或护盾的恢复速度超过常规爆发输出，又处在对抗里，谁也打不死谁。',
    all: [
      { key: 'team-sustain', label: '持续治疗或护盾', any: ['role-trinity-synergy', 'passive-regen'] },
      { key: 'pvp', label: '对抗性目标', any: ['pvp-zero-sum-duel', 'objective-zone-control'] }
    ],
    none: { key: 'anti-heal', label: '压制续航的手段', any: ['anti-heal-attrition', 'shrinking-zone'] },
    example: '《守望先锋》2018 至 2019 年的“GOATS”阵容以持续治疗压过爆发输出，是后来引入职责队列的背景之一。'
  },
  {
    id: 'loot-drought',
    name: '刷宝枯竭',
    enName: 'Loot drought',
    severity: 'high',
    summary: '核心循环靠随机掉落驱动，养成线又很长，却没有保底或确定性转化。运气差的玩家长时间看不到任何进度。',
    all: [
      { key: 'loot', label: '随机掉落驱动', any: ['loot-tier-gacha'] },
      { key: 'long-tail', label: '长线养成', any: ['meta-progression-unlock', 'attrition-checkpoint'] }
    ],
    none: { key: 'safety', label: '保底或确定性转化', any: ['soft-pity-curve', 'deterministic-crafting-converter', 'pseudo-random-prd'] },
    example: '《圣歌》(Anthem) 发售初期因掉落与养成节奏引发大量玩家不满。'
  }
];

// Review lenses for the project itself (see /method). The first twenty are
// general reasoning models; the last six were added for gaps specific to a
// knowledge base.
export const MENTAL_MODELS = [
  { id: 'first-principles', name: '第一性原理', gist: '拆到不能再拆的事实，再从事实往上推。', applied: '不可推翻的约束有四条：模型会编造；机制随版本变化；人只引用可信的东西；“所有游戏”不可能穷尽。整站的结构从这四条推出。' },
  { id: 'systems', name: '系统思维', gist: '看要素、关系、反馈回路和延迟。', applied: '把建站当成一个循环：发现 → 抽取 → 核验 → 评审 → 发布 → 使用信号 → 发现缺口。核验是回路里的一环，不是上线前的一次性动作。' },
  { id: 'probability', name: '概率思维', gist: '估算胜率和分布，接受随机。', applied: '每条陈述都带核验状态，读者按状态估计可信度，而不是“全信”或“全不信”。' },
  { id: 'compounding', name: '复利思维', gist: '区分一次性收益和会滚雪球的收益。', applied: '内容是一次性收益，模型更新一次就会被追平。会滚雪球的是出处、稳定编号和核验记录。' },
  { id: 'inversion', name: '逆向思维', gist: '先想怎么会搞砸。', applied: '组合反应堆直接从“哪些组合踩过坑”入手；每个机制都写“会怎么坏”。' },
  { id: 'second-order', name: '二阶思维', gist: '看第二、第三层的连锁结果。', applied: '把未核验内容标出来，短期显得难看，但避免了更坏的二阶结果：读者引用了一条不存在的出处。' },
  { id: 'opportunity-cost', name: '机会成本', gist: '选 A 就放弃了 B 和 C。', applied: '核验 1,087 条陈述的代价，是不去做“找 5 位设计师做任务测试”。两者哪个更值，需要用数据回答，而不是凭感觉。' },
  { id: 'marginal', name: '边际思维', gist: '看再多投入一份带来的增量。', applied: '第 65 个机制的边际价值，远低于把前 64 个的出处核清楚。所以暂停扩条目。' },
  { id: 'mean-reversion', name: '均值回归', gist: '极端表现会回到基准线。', applied: '上线首日的访问量不作数，看第 30 天的回访和引用。' },
  { id: 'pareto', name: '帕累托法则', gist: '少量原因带来大部分结果。', applied: '少数几个机制（弹反、牌库、保底、缩圈）被绝大多数游戏反复使用，它们的核验优先级最高。' },
  { id: 'occam', name: '奥卡姆剃刀', gist: '同等解释力下选最简单的。', applied: '零依赖静态站、单一数据格式、无服务器。每多一个部件都要回答“不加会怎样”。' },
  { id: 'confirmation-bias', name: '证实偏差', gist: '人会找支持自己的证据。', applied: '核验规则写死为“本次必须找到出处才算确认”，自己写的“预期结果”不能当证据。' },
  { id: 'bias-checklist', name: '认知偏误清单', gist: '锚定、损失厌恶、禀赋效应等，用来 checklist 式自检。', applied: '我在数据里写下的那些“看起来很专业”的阈值，就是锚定效应的产物，已统一标为假设。' },
  { id: 'peak-end', name: '峰终定律', gist: '体验的记忆由最高点和结束时的感受决定。', applied: '每个机制页的结尾是“在反应堆里试这个机制”，把阅读变成一个可以动手的动作。' },
  { id: 'fogg', name: '福格行为模型 B = M × A × T', gist: '动机、能力、触发要同时到位。', applied: '贡献流程的门槛降到“提一个纠错”，并用未核验清单本身作为触发点。' },
  { id: 'map-territory', name: '地图不等于疆域', gist: '模型只是模型。', applied: '六层结构和冲突规则都是地图。页面上明说它们不是业界标准。' },
  { id: 'circle-of-competence', name: '能力圈', gist: '只在懂的地方做高信心决策。', applied: '实验室里的数学是能当场验证的，所以信心高；具体游戏的帧数和掉率不在圈内，所以标未核验。' },
  { id: 'prisoners-dilemma', name: '囚徒困境', gist: '个体理性可能带来集体更差的结果。', applied: '只管堆内容、不管核验，对每个贡献者都省事，但会让整个知识库失去可信度。评审流程就是改变这个激励。' },
  { id: 'agency-problem', name: '代理问题', gist: '代理人的目标和委托人不一致。', applied: 'AI 是起草的代理人，读者是委托人。两者的目标不一致，所以起草物不能自动变成定稿。' },
  { id: 'antifragile', name: '反脆弱', gist: '构造能从波动中变强的结构。', applied: '每一次纠错都留在版本历史里。被指出错误让知识库更强，而不是更弱。' },
  { id: 'information-foraging', name: '信息觅食（补充）', gist: '人顺着“信息气味”找答案：线索越像目标，越会点下去。', added: true, applied: '做设计的人往往不知道自己在找的机制叫什么，只有一个情境。所以每个卡片先写“它解决什么问题”，再写名字。' },
  { id: 'goodhart', name: '古德哈特定律（补充）', gist: '一个指标一旦成为目标，就不再是好指标。', added: true, applied: '不拿“条目数”当成绩。外部信号（被引用、任务测试通过）才算数。' },
  { id: 'lindy', name: '林迪效应（补充）', gist: '已经存在很久的东西，大概率还会继续存在。', added: true, applied: '核验资源时，优先收录存在十年以上、仍在维护的资料。' },
  { id: 'theory-of-constraints', name: '约束理论（补充）', gist: '整个系统的产出由一个瓶颈决定。', added: true, applied: '这个系统的瓶颈是核验吞吐，不是网页速度。优化先对准瓶颈。' },
  { id: 'explore-exploit', name: '探索与利用（补充）', gist: '在尝试新方向和深化已知方向之间分配资源。', added: true, applied: '现有 64 个机制属于“利用”；新增类别之前，先把现有的核验做扎实。' },
  { id: 'chestertons-fence', name: '切斯特顿栅栏（补充）', gist: '弄清一道栅栏为什么在那儿之前，不要拆它。', added: true, applied: '沿用行业通行的做法（例如按 MDA 的八种体验做标签）之前，先弄清它解决什么问题。' }
];

// Project risk register (not personal). Each risk has a detection signal and a mitigation.
export const PROJECT_RISKS = [
  { id: 'unreliable-content', risk: '内容不可信', signal: '抽样核验的缺陷率', mitigation: '逐条核验；未核验的内容显式标注，不与已核验内容混排。' },
  { id: 'no-distribution', risk: '做出来没人用', signal: '第 30 天的真实回访、被引用次数、任务测试通过率', mitigation: '先找 5 位在职设计师做一次任务测试，再决定要不要继续扩内容。' },
  { id: 'prior-art', risk: '已有同类项目', signal: '同类项目的更新与采用情况', mitigation: '把差异点放在核验状态和可当场计算的实验室，而不是条目数量。' },
  { id: 'model-drift', risk: '模型进步让静态描述贬值', signal: '新模型发布后，盲评中“带知识库”与“不带”的差距', mitigation: '资产放在出处、版本和评测集上。' },
  { id: 'copyright', risk: '版权与平台规则', signal: '下架通知或投诉', mitigation: '不转载受版权保护的文字和图片；视频只做官方嵌入；图像全部由数据生成。' },
  { id: 'single-point', risk: '只有一个人维护', signal: '非创办者的贡献占比', mitigation: '数据即代码，评审流程公开，任何人可以提纠错。' },
  { id: 'over-analysis', risk: '过度打磨、迟迟不发布', signal: '距上次可访问版本的天数', mitigation: '先发够用版，用真实反馈决定下一步。' },
  { id: 'self-deception', risk: '用内部数字自我安慰', signal: '是否只看条目数这类自己能刷高的指标', mitigation: '只认外部信号。' },
  { id: 'privacy-leak', risk: '误把私人内容公开', signal: '发布前检查清单是否有漏项', mitigation: '公开仓库与私人笔记分目录存放，发布内容逐项过清单。' },
  { id: 'interruption', risk: '中途被打断（额度、故障）', signal: '未落盘的工作量', mitigation: '所有长任务增量写盘，可从断点恢复。' }
];
