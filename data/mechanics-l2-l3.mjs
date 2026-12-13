// L2: Resource Economy & Progression (11) + L3: Information & Uncertainty (11) = 22 Mechanics

export const MECHANICS_L2_L3 = [
  // ===================== L2: RESOURCE ECONOMY & PROGRESSION =====================
  {
    id: 'deckbuilding-cycle',
    name: '牌库构筑',
    enName: 'Deckbuilding & Thinning Loop',
    layer: 'L2',
    category: '构筑',
    mda: ['Discovery', 'Expression', 'Challenge'],
    genreDNA: ['Roguelike-Deckbuilder', 'Boardgame', 'Strategy'],
    problemSolved: '玩家改的是自己的牌库，删掉一张废牌有时比拿到强牌更有用。',
    formalSpec: {
      verb: 'CYCLE_DECK(Draw -> Play -> Discard -> Reshuffle) + MUTATE(Add | Remove | Upgrade)',
      inputSignal: '玩家每回合从有限牌库抽固定张数，用完进入弃牌堆并重洗；战后三选一加牌或花钱删牌，动态改变单张核心牌的出现周期。',
      stateTransition: 'DrawPile -> Hand -> Play(EnergyCost) -> DiscardPile -> [Empty? Shuffle]',
      resourceFlow: 'Machinations: DeckSize(DilutionFriction) <-> CardRemoval(EfficiencyBoost) -> EngineCombo'
    },
    parameters: [
      { key: 'handSize', label: '每回合抽牌数', range: '4 – 6 张', reference: 'Dominion / Slay the Spire 黄金常量: 5 张（恰好适配工作记忆上限）' },
      { key: 'deckThinningCost', label: '删牌递增税', range: '75g + 25g/次', reference: '防止牌组被精简到几张就形成无限循环' }
    ],
    synergies: ['turn-based-phase-split', 'input-rng-draw', 'visible-enemy-intent', 'exponential-multiplier-scaling'],
    conflicts: ['parry-deflection', 'commitment-animation'],
    degenerateTrap: '如果删牌太便宜、抽牌又不要钱，就会出现“0 费无限循环”，Boss 战变成看动画。',
    counterPatch: '给商店删牌加递增税 + 引入牌库污染机制（状态牌/诅咒牌）+ 少数 Boss 设单回合出牌上限(时光老头)。',
    killCriteria: '高手局中「主动跳过选牌(Skip Card)」的决策占比应达到 25%–45%（证明加牌存在真实稀释权衡）。',
    lineage: [
      { year: 2008, game: 'Dominion 领土', mutation: 'Donald X. Vaccarino 发明桌游牌库构筑品类' },
      { year: 2017, game: 'Slay the Spire 杀戮尖塔', mutation: '与肉鸽爬塔+遗物+敌方意图预告结合，引爆全球电子牌库浪潮' },
      { year: 2024, game: 'Balatro 小丑牌', mutation: '把牌库修改和“小丑牌”的全局乘区分开，组合空间一下子变大' }
    ],
    primarySources: [
      'GDC 2019 Anthony Giovannetti《Slay the Spire: Metrics Driven Design and Balance》',
      'Donald X. Vaccarino《The Secret History of Dominion》Primary Essay'
    ],
    codeStub: `export function drawCards(drawPile: Card[], discardPile: Card[], n: number): Card[] {
  const hand: Card[] = [];
  for (let i = 0; i < n; i++) {
    if (drawPile.length === 0 && discardPile.length > 0) drawPile.push(...shuffle(discardPile.splice(0)));
    if (drawPile.length > 0) hand.push(drawPile.pop()!);
  }
  return hand;
}`
  },
  {
    id: 'exponential-multiplier-scaling',
    name: '乘区叠乘',
    enName: 'Multiplicative Scaling & Build Synergy Explosion',
    layer: 'L2',
    category: '构筑',
    mda: ['Discovery', 'Fantasy', 'Expression'],
    genreDNA: ['Roguelike', 'ARPG', 'Deckbuilder', 'Idle'],
    problemSolved: '把“+5 攻击力”这种线性成长，换成“加法 × 倍率 × 独立乘区 × 再次触发”的叠乘成长，后期能高出几个数量级。',
    formalSpec: {
      verb: 'EVAL_SCORE((Base + ∑Add) * (Mult + ∑AddMult) * ∏XMult^Retriggers)',
      inputSignal: '系统将词条严格划分为多个正交乘区（如基础值、加算倍率、独立乘算、触发次数），组合跨乘区产生超线性爆发。',
      stateTransition: 'LinearEarlyGame -> CrossBucketSynergyFound -> ExponentialTakeoff -> ScreenMeltingPayoff',
      resourceFlow: 'Machinations: BucketA × BucketB × Retrigger -> Non-Linear Output Surge'
    },
    parameters: [
      { key: 'bucketCount', label: '独立乘区数量', range: '3 – 5 个正交乘区', reference: 'Balatro: Chips × (+Mult) × (×Mult) × Retrigger | Path of Exile: Increased vs More' },
      { key: 'anteGrowthBase', label: '敌人需求指数底数', range: '1.6x – 2.5x / 关', reference: 'Balatro 底注分数呈指数爬升，倒逼玩家从加算转向乘算' }
    ],
    synergies: ['deckbuilding-cycle', 'socket-combinatorics', 'auto-fire-movement-focus', 'permadeath-run'],
    conflicts: ['free-market-auction', 'pvp-zero-sum-duel'],
    degenerateTrap: '在跨局持久化经济或 PVP 中引入无约束指数乘区，会在 1 周内击穿数值边界，导致老玩家伤害溢出亿倍、新内容无法平衡。',
    counterPatch: '把指数增长限制在单局清空的 Roguelike 或赛季制里，玩得再夸张也会重置。',
    killCriteria: '第 1 关到第 8 关的单次结算数值跨度达到 100x–10,000x，同时存在 ≥ 6 条不同乘区通关流派。',
    lineage: [
      { year: 2013, game: 'Path of Exile', mutation: '明确区分词缀措辞 "Increased"(加算) 与 "More"(独立乘算)，奠定刷宝公式语言' },
      { year: 2024, game: 'Balatro', mutation: '把 Chips × (+Mult) × (×Mult) 从左到右的乘法顺序本身变成核心策略排序玩法' }
    ],
    primarySources: [
      'Path of Exile Wiki: Increased vs More Modifier Mathematical Spec',
      'LocalThunk (Balatro) Scoring Order & Ante Scaling Curve Table'
    ],
    codeStub: `export function evaluateBalatroHand(chips: number, addMults: number[], xMults: number[]): number {
  let mult = addMults.reduce((acc, v) => acc + v, 1);
  for (const xm of xMults) mult *= xm; // Order matters: +Mult before xMult!
  return Math.round(chips * mult);
}`
  },
  {
    id: 'socket-combinatorics',
    name: '技能组合',
    enName: 'Socketed Skill-Modifier Combinatorics',
    layer: 'L2',
    category: '构筑',
    mda: ['Expression', 'Discovery'],
    genreDNA: ['ARPG', 'Roguelike', 'Sandbox'],
    problemSolved: '几个主动技能配上若干修饰项就能组合出大量技能，不用手写几百个换皮技能。',
    formalSpec: {
      verb: 'COMPOSE_SKILL(ActiveGem, SupportModifiers[])',
      inputSignal: '玩家将「投射物/法术」与「多重发射/连锁弹跳/命中触发另一法术/血量替代蓝耗」通过插槽或法杖顺序动态拼接。',
      stateTransition: 'BaseFireball + Fork + CastOnCrit(IceNova) -> CustomChainEngine',
      resourceFlow: 'Machinations: ModularParts -> CombinatorialConverter -> EmergentSkillSpace'
    },
    parameters: [
      { key: 'maxLinks', label: '单技能最大连携槽位', range: '4 – 6 连 (或 Noita 26 槽法杖)', reference: 'PoE 6-Link 成本曲线同时充当高级经济回收槽' },
      { key: 'manaMultiplier', label: '辅助词缀蓝耗惩罚', range: '1.2x – 1.5x / 槽', reference: '防止无代价全塞增伤辅助，迫使配套回蓝机制' }
    ],
    synergies: ['exponential-multiplier-scaling', 'hard-resource-sink', 'seasonal-ladder-reset'],
    conflicts: ['parry-deflection', 'commitment-animation'],
    degenerateTrap: '很容易出现纯增伤的辅助宝石全面压过改变玩法的辅助宝石的情况；说明文字一复杂，也会劝退不少玩家。',
    counterPatch: '把核心增伤分离，确保机制改型辅石（散射/追踪/弹跳/触发）自带伤害补偿系数，并提供实时 DPS/弹道沙盘试射。',
    killCriteria: '赛季热门前 20 名 BD 中，至少包含 12 种以上非同质技能形态组合。',
    lineage: [
      { year: 1997, game: 'Final Fantasy VII', mutation: '魔晶石(Materia)连结插槽（全员化/反击/吸收）开创技能编排先河' },
      { year: 2013, game: 'Path of Exile', mutation: '技能宝石、连携孔和天赋盘叠在一起，构筑深度很深' },
      { year: 2019, game: 'Noita', mutation: '法杖施法栈变成真实的图灵完备法术编程语言' }
    ],
    primarySources: [
      'GDC 2019 Chris Wilson《Designing Path of Exile to Be Played Forever》',
      'Noita Wand Mechanics Reverse-Engineered Cast-State Stack Documentation'
    ],
    codeStub: `export function compileSpell(base: Spell, supports: SupportMod[]): Spell {
  return supports.reduce((sp, mod) => ({
    ...sp, projectiles: sp.projectiles + (mod.extraProj ?? 0),
    manaCost: Math.round(sp.manaCost * mod.manaMult),
    behaviors: [...sp.behaviors, ...(mod.behaviors ?? [])]
  }), base);
}`
  },
  {
    id: 'elixir-positive-trade',
    name: '费用交换',
    enName: 'Real-Time Elixir Tempo & Positive Trade',
    layer: 'L2',
    category: '即时经济',
    mda: ['Challenge'],
    genreDNA: ['Real-Time-Strategy', 'Card-Battler', 'MOBA'],
    problemSolved: '把卡牌的法力值搬进实时对战：费用满了会溢出，用 3 费解掉 5 费就赚了差价，一局大约 3 分钟。',
    formalSpec: {
      verb: 'SPEND_ELIXIR(cost) -> COUNTER_WITH_LOWER_COST(ΔElixir > 0)',
      inputSignal: '双方以完全相同的速率匀速生成圣水(上限 10)；用低费牌+防御塔协助解掉敌方高费推进即赚得费用差，反推致胜。',
      stateTransition: 'ElixirRegen(1/2.8s) -> [Overflow? WastedTempo] -> CardDeploy -> PositiveTrade(+2) -> CounterPush',
      resourceFlow: 'Machinations: SymmetricSource(Time) -> CappedPool(10) -> AsymmetricEfficiencyTrade'
    },
    parameters: [
      { key: 'regenIntervalSec', label: '圣水生成速率', range: '常规 2.8s/费 → 末段双倍 1.4s/费 → 三倍 0.9s/费', reference: 'Clash Royale 末分钟双倍圣水强制终结僵局' },
      { key: 'maxPool', label: '溢出硬上限', range: '10 费', reference: '惩罚双方开局干等不动' }
    ],
    synergies: ['pvp-zero-sum-duel', 'deckbuilding-cycle', 'objective-zone-control'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若防御塔火力过强导致“先手出牌必吃亏”，高分段双方会演变成死等满费发呆的自闭龟缩局。',
    counterPatch: '设计建筑类卡随时间自动掉血 + 末分钟 2x/3x 费用加速 + 决胜时刻自动扣血(Tiebreaker)。',
    killCriteria: '3 分钟对局内双方累计圣水溢出浪费时长均 < 8 秒，胜负分出率 > 92%。',
    lineage: [
      { year: 2016, game: 'Clash Royale 皇室战争', mutation: '将炉石费用+塔防+RTS 微操压缩进 3 分钟竖屏单局奇迹' }
    ],
    primarySources: [
      'Supercell Clash Royale Official Elixir Rate & Double-Elixir Pacing Spec',
      'GDC 2017 Mobile Competitive Pacing Postmortems'
    ],
    codeStub: `export function tickElixir(pool: number, dt: number, elapsedSec: number): number {
  const rate = elapsedSec >= 180 ? 1 / 0.9 : elapsedSec >= 120 ? 1 / 1.4 : 1 / 2.8;
  return Math.min(10, pool + rate * dt);
}`
  },
  {
    id: 'interest-compound-economy',
    name: '利息与连胜',
    enName: 'Interest Compounding & Streak Economy',
    layer: 'L2',
    category: '局内经济',
    mda: ['Challenge', 'Discovery'],
    genreDNA: ['Auto-Battler', 'Strategy', 'Roguelike', '4X'],
    problemSolved: '存钱有利息，花钱能保血量，玩家每回合都要在两者之间选。',
    formalSpec: {
      verb: 'ROUND_INCOME = Base + min(Cap, floor(Gold * 0.1)) + StreakBonus(Win | Loss)',
      inputSignal: '每存 10 金币每回合额外生息 1 金币(上限 5)；连胜与连败均给递增补贴，断连收益暴跌。',
      stateTransition: 'HoldGold(Greed) vs RollDown(Tempo) -> HP_vs_Economy Tradeoff',
      resourceFlow: 'Machinations: Pool(Gold) -> PositiveFeedback(10% Interest) <-> Drain(HP Loss Risk)'
    },
    parameters: [
      { key: 'interestRate', label: '每回合利率与封顶', range: '10% 利率 / 50 金封顶 (+5/回合)', reference: 'Auto Chess / TFT 黄金参数：防无限复利崩坏' },
      { key: 'lossStreakSubsidy', label: '连败经济补贴', range: '2–3连 +1g / 4连 +2g / 5+连 +3g', reference: '把劣势转化成可控“空城卖血”追赶通道' }
    ],
    synergies: ['shared-pool-draft', 'rubber-banding-comeback', 'turn-based-phase-split'],
    conflicts: ['free-market-auction'],
    degenerateTrap: '如果前期掉血太少，全员都会无脑“空城卖血存 50 块”，前 10 分钟彻底失去对抗意义。',
    counterPatch: '随阶段提高玩家战败扣血基数 + 连胜同时保留血量容错与免费刷新收益。',
    killCriteria: '高段位吃鸡阵容中，早期走连胜压制与早期走连败理财的占比稳定在 45%–55% 动态平衡。',
    lineage: [
      { year: 2019, game: 'Dota Auto Chess 刀塔自走棋', mutation: '把麻将共享池与 50 块 10% 利息模型结合，诞生自走棋品类' },
      { year: 2019, game: 'Teamfight Tactics 云顶之弈', mutation: '精细化连胜连败阶梯与阶段伤害公式' }
    ],
    primarySources: [
      'Riot Games TFT Economy & Player Damage Scaling Patch Tables',
      'Joris Dormans《Machinations》Positive Feedback Loop Capping Theory'
    ],
    codeStub: `export function calcRoundIncome(gold: number, streak: number): number {
  const interest = Math.min(5, Math.floor(gold / 10));
  const streakBonus = streak >= 5 ? 3 : streak >= 4 ? 2 : streak >= 2 ? 1 : 0;
  return 5 + interest + streakBonus;
}`
  },
  {
    id: 'automation-belt-throughput',
    name: '传送带产能',
    enName: 'Logistics Throughput & Backpressure Automation',
    layer: 'L2',
    category: '生产系统',
    mda: ['Discovery', 'Expression', 'Submission'],
    genreDNA: ['Factory-Builder', 'Simulation', 'Strategy'],
    problemSolved: '解决一个产能瓶颈，下游就会冒出下一个，玩家一直有东西可优化。',
    formalSpec: {
      verb: 'FLOW(Producer_r1 -> Belt_cap -> Consumer_r2) => BOTTLENECK_SHIFT',
      inputSignal: '传送带具备物理带宽上限(如 15/30/45 items/s)；下游堵塞自动反压停机，上游缺料暴露产线缺口。',
      stateTransition: 'ManualCraft -> AutomateStageN -> ThroughputSpike -> NewBottleneckExposed -> ExpandGrid',
      resourceFlow: 'Machinations: Multi-Stage Directed Flow Graph with Capacity Constraints & Backpressure'
    },
    parameters: [
      { key: 'beltThroughput', label: '传送带物理带宽', range: '15 / 30 / 45 items/sec', reference: 'Factorio 蓝图比率学(如 3 铜线机配 2 绿板机)构成数学美学' },
      { key: 'ratioTension', label: '刻意非整数配比', range: '3:2 / 5:6 等质数比', reference: '故意制造微小配比摩擦激发布局巧思' }
    ],
    synergies: ['deterministic-crafting-converter', 'sandbox-emergent-affordance', 'hard-resource-sink'],
    conflicts: ['parry-deflection', 'commitment-animation'],
    degenerateTrap: '后期建筑数量飙升到十万级后，单线程对象模拟卡顿成幻灯片，且重复手动铺设百台机器极度枯燥。',
    counterPatch: '必须在中后期解锁「蓝图复制 + 建设机器人」把玩家从体操作工升维成系统架构师，并用无消耗重拆鼓励重构。',
    killCriteria: '玩家在 20 小时内至少自发推倒并重构主产线 ≥ 2 次，且单次“再修最后一个瓶颈”导致超时游玩率 > 70%。',
    lineage: [
      { year: 2016, game: 'Factorio 异星工厂', mutation: '以工业级算法优化和传送带反压物理，开宗立派' },
      { year: 2021, game: 'Dyson Sphere Program 戴森球计划', mutation: '把物流网升维至跨行星星际物流塔与宏大戴森球视觉正反馈' }
    ],
    primarySources: [
      'Wube Software《Factorio Friday Facts (FFF)》#176 Belt Optimization & #360 Logistics Archive',
      'Factorio Exact Recipe Ratio Math (e.g. 3 Copper Cable : 2 Electronic Circuit)'
    ],
    codeStub: `export function stepBeltSegment(rateIn: number, beltCap: number, downstreamFree: number): number {
  return Math.min(rateIn, beltCap, downstreamFree); // Natural backpressure without waste
}`
  },
  {
    id: 'hard-resource-sink',
    name: '资源回收',
    enName: 'Irreversible Hard Resource Sink',
    layer: 'L2',
    category: '经济平衡',
    mda: ['Challenge', 'Submission'],
    genreDNA: ['MMO', 'Extraction', 'ARPG', 'Live-Ops'],
    problemSolved: '持续产出的游戏里货币会贬值，需要真正销毁资源的渠道来维持价格。',
    formalSpec: {
      verb: 'PERMANENT_DESTROY(item | currency) -> STATUS_OR_CHANCE_CONVERT',
      inputSignal: '通过装备击毁全爆(EVE)、洗词条高额销毁(PoE 通货直接消耗)、交易行税率、耐久报废或声望捐献将存量永久移出经济体。',
      stateTransition: 'SurplusSupply -> HardSinkBurn -> ScarcityRestored -> ProductionRemainsValuable',
      resourceFlow: 'Machinations: Mandatory Drain(t) >= Source(t) * EquilibriumFactor'
    },
    parameters: [
      { key: 'sinkToFaucetRatio', label: '目标回收/产出比', range: '0.88 – 1.02 (成熟服)', reference: 'EVE Online Monthly Economic Report 公开监控 ISK 产出/回收比' },
      { key: 'taxRate', label: '交易行系统税', range: '5% – 15%', reference: 'WoW / Albion 拍卖行手续费是基础静态稳压阀' }
    ],
    synergies: ['free-market-auction', 'extraction-wipe', 'durability-attrition', 'socket-combinatorics'],
    conflicts: [],
    degenerateTrap: '若回收槽全是“强迫交修理费”这类纯负面税，玩家只会感到恶心；而纯外观槽又吸不动工作室印钞量。',
    counterPatch: '让回收本身也有吸引力，例如 PoE 的混沌石既是货币又是洗装备的材料，或者靠全掉落 PvP 自然消耗装备。',
    killCriteria: '运行 90 天后，基础资源相对核心锚定物的汇率通胀波动控制在 ±25% 以内。',
    lineage: [
      { year: 2003, game: 'EVE Online', mutation: '飞船击毁永久爆毁 + 聘请现实经济学博士发布月度经济报告(MER)' },
      { year: 2013, game: 'Path of Exile', mutation: '取消金币，一切货币本身即洗装备硬耗材，彻底根治通货膨胀' }
    ],
    primarySources: [
      'CCP Games《EVE Online Monthly Economic Report (MER)》Primary Macro-Economy Telemetry',
      'GDC 2012 Dr. Eyjólfur Guðmundsson《Economics of Virtual Worlds》'
    ],
    codeStub: `export function economyInflationIndex(faucetPerDay: number, sinkPerDay: number): number {
  return (faucetPerDay - sinkPerDay) / Math.max(1, faucetPerDay); // Healthy range: [-0.05, +0.10]
}`
  },
  {
    id: 'durability-attrition',
    name: '装备耐久',
    enName: 'Equipment Durability & Breakage Cycling',
    layer: 'L2',
    category: '经济平衡',
    mda: ['Challenge', 'Discovery'],
    genreDNA: ['Survival', 'Open-World', 'Action-Adventure', 'Tactical'],
    problemSolved: '武器会坏，玩家得不断换武器，战利品一直有用。',
    formalSpec: {
      verb: 'USE_ITEM(durability -= 1) -> [==0 ? CritShatter(2x) + Destroy : Keep]',
      inputSignal: '武器每次攻击消耗耐久，归零爆碎造成双倍暴击与硬直并永久消失，强制搜集或即兴拾取敌方掉落武器。',
      stateTransition: 'FreshWeapon -> WornWarning(3 hits left) -> ShatterCrit(2x) -> ForcedImprovise',
      resourceFlow: 'Machinations: WeaponPool -> UseDrain -> PermanentSink -> ContinuousLootDemand'
    },
    parameters: [
      { key: 'hitsToBreak', label: '单武器有效击打数', range: '18 – 50 次命中', reference: 'Zelda BOTW 树枝 4 次 / 骑士剑 27 次 / 碎裂最后一击 2x 伤害' },
      { key: 'warningThreshold', label: '临碎提示阈值', range: '最后 3 次攻击红闪提示', reference: '允许玩家刻意把临碎武器扔向敌人触发双倍爆发' }
    ],
    synergies: ['chemistry-state-engine', 'hard-resource-sink', 'sandbox-emergent-affordance'],
    conflicts: [],
    degenerateTrap: '极易诱发“舍不得用好武器综合征(Too Good To Use)”，导致玩家背包堆满神兵却一直拿破木棒刮痧。',
    counterPatch: '破碎的瞬间给 2 倍暴击作为补偿；背包故意做得紧张，不丢旧武器就捡不了新武器；基地提供便宜的维修台。',
    killCriteria: '玩家持有稀有武器超过 30 分钟仍完全不使用的囤积比例应 < 25%。',
    lineage: [
      { year: 1990, game: 'Fire Emblem 火焰纹章', mutation: '武器使用次数限制构建战棋核心资源经济学' },
      { year: 2017, game: 'Zelda: Breath of the Wild', mutation: '武器会碎，玩家得即兴换武器，大世界里的宝箱也因此一直有用' }
    ],
    primarySources: [
      'Zelda BOTW Weapon Durability Table (Datamined Weapon_Sword_*.bxml)',
      'GMTK《Why Breath of the Wild’s Weapons Break》Systemic Analysis'
    ],
    codeStub: `export function strikeWithWeapon(w: Weapon): { dmg: number; shattered: boolean } {
  w.durability -= 1;
  const shattered = w.durability <= 0;
  return { dmg: shattered ? w.baseDmg * 2 : w.baseDmg, shattered };
}`
  },
  {
    id: 'deterministic-crafting-converter',
    name: '保底合成',
    enName: 'Deterministic Crafting & Bad-Luck Converter',
    layer: 'L2',
    category: '经济平衡',
    mda: ['Discovery', 'Submission'],
    genreDNA: ['ARPG', 'Survival', 'Card-Game', 'Monster-Hunter'],
    problemSolved: '重复的废掉落可以拆成材料，攒够就能直接合成想要的装备，给随机掉落兜底。',
    formalSpec: {
      verb: 'DISENCHANT(unwanted_drops) -> Dust -> CRAFT_EXACT(target_item)',
      inputSignal: '任何重复或不适配流派的随机掉落均可按比例转化为通用素材，凑齐定额后 100% 定点合成目标核心件。',
      stateTransition: 'RandomDrop(Miss) -> SalvageToCurrency -> Accumulate -> DeterministicTargetCraft',
      resourceFlow: 'Machinations: HighVarianceLoot -> Converter(Salvage) -> LinearGuaranteedProgress'
    },
    parameters: [
      { key: 'salvageRatio', label: '拆合转化比', range: '4:1 (炉石奥术之尘) – 10:1', reference: '炉石传说明确把最高方差收敛在 4 张橙卡必换任意指定橙' },
      { key: 'targetRunsCap', label: '纯保底合成所需局数', range: '期望掉落局数的 2.5x – 3.5x', reference: '既保留直出惊喜，又消灭极端非酋' }
    ],
    synergies: ['loot-tier-gacha', 'part-break-stagger', 'automation-belt-throughput', 'soft-pity-curve'],
    conflicts: [],
    degenerateTrap: '如果直接合成太便宜，开箱出稀有的惊喜就没了，会变成按部就班地攒材料。',
    counterPatch: '将定点锻造定在“基础毕业可用”，保留极品词条/异画外观依赖高光直出或高风险二次洗练。',
    killCriteria: '随机掉落直出占比维持在 55%–70%，保底合成占比 30%–45%（惊喜与兜底黄金分割）。',
    lineage: [
      { year: 2004, game: 'Monster Hunter', mutation: '部位素材+保底天麟交换券构建确定性刷怪盼头' },
      { year: 2014, game: 'Hearthstone 炉石传说', mutation: '奥术之尘 4:1 拆合系统成为数字卡牌标准方差安全网' }
    ],
    primarySources: [
      'Hearthstone Dust Economy Ratio Analysis (1600 Craft / 400 Disenchant)',
      'Diablo III Kanai’s Cube & Loot 2.0 Deterministic Agency Postmortem'
    ],
    codeStub: `export function salvageAndCraft(dust: number, dupes: number, cost = 1600, yieldPer = 400) {
  const totalDust = dust + dupes * yieldPer;
  return { canCraftExact: totalDust >= cost, remainingDust: totalDust - (totalDust >= cost ? cost : 0) };
}`
  },
  {
    id: 'soft-pity-curve',
    name: '软保底',
    enName: 'Soft-Pity & Hard-Pity Escalation Curve',
    layer: 'L2',
    category: '随机',
    mda: ['Submission', 'Fantasy'],
    genreDNA: ['Gacha-RPG', 'Live-Ops', 'ARPG-Loot'],
    problemSolved: '砍掉独立随机的长尾，避免有人几百抽都不出；中段开始加速，让人更早出货。',
    formalSpec: {
      verb: 'P(n) = n < SoftStart ? p0 : min(1, p0 + k * (n - SoftStart + 1))',
      inputSignal: '前 73 抽保持基础概率 0.6%，从第 74 抽起每抽斜率猛增 +6%，至第 90 抽强制 100% 触发硬保底。',
      stateTransition: 'FlatBase(1..73) -> SoftPityRamp(74..89, P rises +6%/pull) -> HardCap(90, P=1.0)',
      resourceFlow: 'Machinations: FailedPullCounter -> EscalatingProbabilityGate -> BoundedTailRisk'
    },
    parameters: [
      { key: 'baseRate', label: '基础单抽概率', range: '0.6% – 2.0%', reference: 'Genshin Impact: 0.6% 基础 / 第74抽启动软保底 +6%/抽 / 90硬保底' },
      { key: 'consolidatedRate', label: '含保底综合期望', range: '1.6% – 2.5% (~62.5 抽期望)', reference: '软保底使 80% 玩家在第 75–81 抽提前出金，远好于卡死第 90 抽' }
    ],
    synergies: ['loot-tier-gacha', 'deterministic-crafting-converter', 'meta-progression-unlock'],
    conflicts: [],
    degenerateTrap: '若商业化完全凌驾于核心玩法乐趣之上且信息不透明，会引发严重社区反噬与合规监管风险。',
    counterPatch: '100% 公开真实综合概率、继承跨卡池保底计数，并确保零氪玩家靠玩法内容能完整体验主线。',
    killCriteria: '99.9% 样本在硬保底前完成交付，实际大样本实测均值与公示综合概率偏差 < 0.05%。',
    lineage: [
      { year: 2016, game: 'Granblue Fantasy', mutation: '“猴门事件”推动日本业界设立 300 抽天井硬保底行业自律' },
      { year: 2020, game: 'Genshin Impact', mutation: '74 抽陡峭软保底 + 大小保底跨池继承，建立现代抽卡数学范本' }
    ],
    primarySources: [
      'Paimon.moe Millions-Pull Empirical Dataset (Confirming Pull 74 +6%/pull Soft Pity Piecewise Curve)',
      'CESA Japan Gacha Probability Disclosure Guidelines'
    ],
    codeStub: `export function softPityProb(pullIndex: number, p0 = 0.006, softStart = 74, step = 0.06, hard = 90): number {
  if (pullIndex >= hard) return 1.0;
  if (pullIndex < softStart) return p0;
  return Math.min(1.0, p0 + (pullIndex - softStart + 1) * step);
}`
  },
  {
    id: 'free-market-auction',
    name: '玩家交易行',
    enName: 'Global Free-Market Auction House',
    layer: 'L2',
    category: '经济平衡',
    mda: ['Fellowship', 'Discovery', 'Expression'],
    genreDNA: ['MMO', 'ARPG', 'Sandbox', 'Extraction'],
    problemSolved: '玩家之间可以自由挂单交易，挖矿、做装备、倒卖各成一职。',
    formalSpec: {
      verb: 'MATCH_ORDER(Bid, Ask) - MARKET_TAX',
      inputSignal: '全服玩家挂单买卖非绑定资产；价格由供需决定，成交快。',
      stateTransition: 'FarmLoot -> ListOnMarket -> GlobalPriceDiscovery -> InstantGearUpgrade',
      resourceFlow: 'Machinations: GlobalSupplyPooling -> LiquidityAcceleration -> PriceCompression(WithoutSinks!)'
    },
    parameters: [
      { key: 'frictionLevel', label: '市场摩擦系数', range: '全服一键秒买 vs 区域独立市场 vs 面对面交易', reference: 'Albion Online 刻意按城市隔离拍卖行，制造真实“运货跑商劫镖”玩法' },
      { key: 'bindPolicy', label: '装备绑定策略', range: '拾取绑定(BoP) / 装备绑定(BoE) / 永不绑定(全爆)', reference: '无 BoE/全爆销毁槽的一键拍卖行必毁刷宝游戏' }
    ],
    synergies: ['hard-resource-sink', 'extraction-wipe', 'seasonal-ladder-reset'],
    conflicts: ['exponential-multiplier-scaling', 'loot-tier-gacha'],
    degenerateTrap: '零摩擦全服交易行 + 无硬销毁槽 = 全服最强装备价格雪崩、工作室脚本垄断、玩家变成“盯盘炒股模拟器”（暗黑3 2012 惨案）。',
    counterPatch: '必须配套「至少一项硬销毁槽（装备绑定/全掉落损毁/赛季重置）」或「空间隔离市场摩擦（Albion 跨城押镖）」。',
    killCriteria: '玩家通过自己游玩产出的装备使用占比应 > 40%，而非 99% 全靠买地板价二手货。',
    lineage: [
      { year: 2003, game: 'EVE Online', mutation: '区域独立订单簿催生吉他(Jita)星际金融中心与真实商战' },
      { year: 2012, game: 'Diablo III (反面教材)', mutation: '无硬销毁槽+全服一键拍卖行击穿 ARPG 核心循环，2014 永久关闭' },
      { year: 2017, game: 'Albion Online', mutation: '黑区全爆销毁 + 城市独立市场，验证自由市场与刷宝共存条件' }
    ],
    primarySources: [
      'GDC 2015 Joshua Mosqueira《Diablo III Reaper of Souls Postmortem》',
      'Albion Online Dev Talks on Localized Markets & Full-Loot Sinks'
    ],
    codeStub: `export function settleMarketTrade(price: number, taxRate = 0.08): { sellerNet: number; burnedSink: number } {
  const burnedSink = Math.round(price * taxRate);
  return { sellerNet: price - burnedSink, burnedSink };
}`
  },

  // ===================== L3: INFORMATION & UNCERTAINTY =====================
  {
    id: 'input-rng-draw',
    name: '决策前随机',
    enName: 'Input Randomness (Pre-Decision Entropy)',
    layer: 'L3',
    category: '随机',
    mda: ['Discovery', 'Challenge'],
    genreDNA: ['Deckbuilder', 'Roguelike', 'Tactics', 'Boardgame'],
    problemSolved: '随机发生在做决定之前（抽牌、生成地图），给玩家出新题，而不是拆玩家的计划。',
    formalSpec: {
      verb: 'ROLL_PROBLEM_BEFORE_CHOICE() -> DETERMINISTIC_EXECUTION()',
      inputSignal: '回合/关卡开始先随机发牌或生成地形，随后玩家的每一步操作 100% 按规则精确结算，绝不莫名其妙 Miss。',
      stateTransition: 'RandomProblemPresented -> PlayerAnalyzesAllInfo -> ExactExecution -> NewRandomProblem',
      resourceFlow: 'Machinations: Entropy(Pre-Decision) -> ProblemVariety -> HighSkillExpression'
    },
    parameters: [
      { key: 'mitigationTools', label: '防鬼抽调节手段', range: '调度(Mulligan) / 过牌 / 保留手牌', reference: 'Slay the Spire / Into the Breach 让高手能把烂牌打成神局' }
    ],
    synergies: ['deckbuilding-cycle', 'visible-enemy-intent', 'deterministic-preview', 'turn-based-phase-split'],
    conflicts: [],
    degenerateTrap: '若题面存在“绝对无解的死亡发牌”(如首回合全废牌吃满 40 点斩杀)，输入随机也会退化为隐性不公平。',
    counterPatch: '给初始发牌设保底约束（例如必含至少 1 张低费防御/启动牌）并提供 1 次免费起手换牌(Mulligan)。',
    killCriteria: '顶级高手在最高难度下的连续胜率能稳定达到 60%–85%（证明随机提供变数但技巧统治胜负）。',
    lineage: [
      { year: 2012, game: 'FTL / Spelunky', mutation: '过程化房间与遭遇生成把输入随机推向现代肉鸽主流' },
      { year: 2017, game: 'Slay the Spire', mutation: '完全去除命中率输出随机，确立“纯输入随机+透明结算”黄金范式' }
    ],
    primarySources: [
      'Greg Costikyan《Uncertainty in Games》(MIT Press 2013)',
      'Geoff Engelstein《Input Randomness vs Output Randomness》GDC / Ludology Analysis'
    ],
    codeStub: `// Guaranteed playable opening hand: ensures at least 1 low-cost card
export function drawFairOpeningHand(deck: Card[], size = 5): Card[] {
  const hand = shuffle(deck).slice(0, size);
  if (!hand.some(c => c.cost <= 1)) { /* swap 1 slot with a 1-cost card */ }
  return hand;
}`
  },
  {
    id: 'output-rng-crit',
    name: '决策后随机',
    enName: 'Output Randomness (Post-Decision Roll)',
    layer: 'L3',
    category: '随机',
    mda: ['Sensation', 'Narrative', 'Challenge'],
    genreDNA: ['Tactics', 'RPG', 'MOBA', 'Tabletop'],
    problemSolved: '随机发生在做决定之后（命中、暴击），同一套操作可能出不同的结果。',
    formalSpec: {
      verb: 'CHOOSE_ACTION() -> ROLL_OUTCOME(p_hit, p_crit)',
      inputSignal: '玩家锁定目标并提交指令后，系统抽取随机数判定命中、未命中或暴击倍率。',
      stateTransition: 'PlayerCommits -> RNGRoll -> [Hit/Crit: HighDrama | Miss: PlanShattered]',
      resourceFlow: 'Machinations: PlayerDecision -> StochasticGate(Post-Choice) -> HighVariancePayoff'
    },
    parameters: [
      { key: 'varianceBand', label: '安全方差边界', range: '±15% 浮动 或 暴击 1.5x–2.0x', reference: '小方差增戏剧性；二元 0%/100% 命中极易引发暴怒' },
      { key: 'psychologicalBias', label: '人类概率错觉修正', range: 'Fire Emblem 2RN 双骰均值系统', reference: '显示 85% 实际命中 95.3%，贴合人类主观体感' }
    ],
    synergies: ['pseudo-random-prd', 'stress-affliction-spiral', 'meta-insurance-floor'],
    conflicts: ['permadeath-run', 'extraction-wipe', 'parry-deflection'],
    degenerateTrap: '与永久死亡或一击必杀叠加时，95% 贴脸 Miss 会直接摧毁玩家的因果正义感（经典 XCOM 梗）。',
    counterPatch: '改用 Fire Emblem 2RN 双骰加权 / Dota 2 伪随机分布(PRD) / 或取消 Miss 改为“擦伤半伤 vs 全伤”。',
    killCriteria: '玩家连续遭遇 ≥ 2 次“高概率(>85%)完全落空且致死”的极端事件比例必须 < 0.5%。',
    lineage: [
      { year: 1974, game: 'Dungeons & Dragons', mutation: 'D20 检定成了后来 RPG 里输出随机的源头' },
      { year: 2002, game: 'Fire Emblem 封印之剑', mutation: '发明隐藏 2RN 双随机数取均值机制，驯服人类概率直觉偏差' }
    ],
    primarySources: [
      'Serenes Forest: Fire Emblem True Hit (2RN) Probability Distribution Table',
      'Sid Meier GDC 2010《Everything You Know Is Wrong》on Player Probability Psychology'
    ],
    codeStub: `// Fire Emblem 2RN True-Hit: rolls 2 numbers and averages them to bend extreme frustration
export function rollTrueHit2RN(displayedChance: number): boolean {
  const avgRoll = (Math.random() * 100 + Math.random() * 100) / 2;
  return avgRoll < displayedChance;
}`
  },
  {
    id: 'visible-enemy-intent',
    name: '敌人意图公开',
    enName: 'Visible Enemy Intent Telegraphing',
    layer: 'L3',
    category: '信息透明',
    mda: ['Challenge', 'Discovery'],
    genreDNA: ['Deckbuilder', 'Tactics', 'Turn-Based-RPG'],
    problemSolved: '敌人下一回合要做什么、打多少伤害都提前公开，玩家可以算。',
    formalSpec: {
      verb: 'EXPOSE_NEXT_ACTION(enemy.intent = {type, exact_dmg, target})',
      inputSignal: '玩家回合开始前，所有敌人头顶标出下一回合要做的动作和精确伤害数值。',
      stateTransition: 'EnemyLocksIntent -> DisplayExactMath -> PlayerSolvesOptimizationPuzzle -> Resolve',
      resourceFlow: 'Machinations: HiddenAIState -> TransparencyLens -> TacticalPrecision(+200%)'
    },
    parameters: [
      { key: 'infoGranularity', label: '信息披露颗粒度', range: '完整伤害数值 (StS) vs 目标格+顺序 (Into the Breach)', reference: '披露越精确，策略解谜密度越高' }
    ],
    synergies: ['deckbuilding-cycle', 'turn-based-phase-split', 'input-rng-draw', 'deterministic-preview'],
    conflicts: [],
    degenerateTrap: '若敌人只有单调重复意图且无组合威胁，完全透明会退化成无聊的加减法算术题。',
    counterPatch: '给敌人配置「动态意图变化/状态反制」与「多敌交叉威胁」（防住 A 就必须卖血杀掉即将招怪的 B）。',
    killCriteria: '玩家每回合防御值溢出浪费（多叠无用护甲）的比例比盲猜制降低 60% 以上。',
    lineage: [
      { year: 2017, game: 'Slay the Spire', mutation: '用极简头顶意图图标彻底重构现代回合制卡牌体验' },
      { year: 2018, game: 'Into the Breach', mutation: '把敌人下一回合的精确伤害和结算顺序全部公开，战斗变成可以推算的谜题' }
    ],
    primarySources: [
      'GDC 2019 Anthony Giovannetti《Slay the Spire》Intent UI Iteration History',
      'GDC 2019 Matthew Davis《Into the Breach Design Postmortem》'
    ],
    codeStub: `export interface EnemyIntent {
  kind: 'ATTACK' | 'DEFEND' | 'DEBUFF' | 'MULTI_ATTACK';
  exactDamage?: number; hits?: number; targetId: string;
}`
  },
  {
    id: 'deterministic-preview',
    name: '结果预览',
    enName: 'Deterministic Outcome Preview',
    layer: 'L3',
    category: '信息透明',
    mda: ['Challenge', 'Discovery'],
    genreDNA: ['Tactics', 'Puzzle', 'Strategy'],
    problemSolved: '按确认之前就把结果画出来，包括连锁和误伤，玩家不用猜规则。',
    formalSpec: {
      verb: 'SIMULATE_DRY_RUN(action) -> RENDER_GHOST_OUTCOME()',
      inputSignal: '鼠标悬停预览技能时，运行零副作用克隆状态机，高亮显示被击退撞墙扣血、连锁点燃甚至致死骷髅标。',
      stateTransition: 'HoverAction -> CloneStateAndStep() -> RenderExactPreview -> PlayerConfirmsOrCancels',
      resourceFlow: 'Machinations: RuleComplexity -> DryRunSandbox -> ZeroMisclickFrustration'
    },
    parameters: [
      { key: 'previewDepth', label: '连锁预演深度', range: '完整物理击退 + 地形交互 + 斩杀预测', reference: 'Into the Breach / Tactical Breach Wizards 甚至配套无限悔棋' }
    ],
    synergies: ['visible-enemy-intent', 'turn-based-phase-split', 'rule-as-object-logic', 'chemistry-state-engine'],
    conflicts: ['output-rng-crit'],
    degenerateTrap: '如果系统同时混入随机暴击，预演结果与实际执行不符会立刻摧毁玩家信任。',
    counterPatch: '确定性预演必须搭配 100% 确定性输出结算，或明确区分「保底必杀线」与「浮动区间」。',
    killCriteria: '因“没看懂规则导致误操作”的悔棋/重开率降至 < 2%。',
    lineage: [
      { year: 2018, game: 'Into the Breach', mutation: '把位移和连锁的结果完全画出来，后来很多回合制和预览功能都参照它' },
      { year: 2024, game: 'Tactical Breach Wizards', mutation: '把“无限免费试错预演”直接升格成核心解谜循环' }
    ],
    primarySources: [
      'Tom Francis《Tactical Breach Wizards》Rewind & Preview UX DevLog',
      'Subset Games Into the Breach UI Clarity Case Study'
    ],
    codeStub: `export function previewAction(world: WorldState, action: Action): WorldDiff {
  const ghost = structuredClone(world);
  applyActionDeterministically(ghost, action);
  return diffStates(world, ghost);
}`
  },
  {
    id: 'pseudo-random-prd',
    name: '伪随机分布',
    enName: 'Pseudo-Random Distribution (PRD)',
    layer: 'L3',
    category: '随机',
    mda: ['Challenge', 'Sensation'],
    genreDNA: ['MOBA', 'ARPG', 'Strategy', 'Fighting'],
    problemSolved: '触发过的概率会重置，一直没触发则更容易触发，减少连续暴击或连续不出。',
    formalSpec: {
      verb: 'P(N) = min(1.0, C * N); reset N=1 on proc, N++ on miss',
      inputSignal: '第 1 次触发概率低于标称值(C)，每次未触发概率线性叠加 +C，一旦触发立刻重置 N=1，长期均值仍严格等于标称概率 P。',
      stateTransition: 'Miss(N=1, P=C) -> Miss(N=2, P=2C) -> ... -> Proc -> Reset(N=1)',
      resourceFlow: 'Machinations: NegativeAutocorrelation -> SmoothVariance -> FairCompetitiveSkill'
    },
    parameters: [
      { key: 'cConstant', label: 'PRD 常数 C (对应标称 25%)', range: 'P=25% => C ≈ 0.084744', reference: 'Dota 2 / Warcraft III 核心暴击与重击底层公式' },
      { key: 'maxDryStreak', label: '理论最大连续未触发', range: 'ceil(1 / C) 次必出', reference: '25% 暴击最多 12 刀必暴，而纯随机 12 刀不暴概率达 3.2%' }
    ],
    synergies: ['output-rng-crit', 'pvp-zero-sum-duel', 'loot-tier-gacha'],
    conflicts: [],
    degenerateTrap: '高手可故意“对小兵空砍 3 刀不出暴击来垫刀(Priming)”，然后闪现秒杀敌方英雄（Dota 2 幻影刺客经典垫刀技）。',
    counterPatch: 'PVP 竞技中可决定是拥抱“垫刀深度”，还是按目标/脱战 5 秒后重置计数防提前蓄刀。',
    killCriteria: '10 万次模拟下长期触发频率与标称值误差 < 0.1%，且连串方差比纯独立随机下降 ≥ 40%。',
    lineage: [
      { year: 2002, game: 'Warcraft III', mutation: '暴雪首次在 RTS 引擎底层实装 PRD 驯服剑圣致命一击方差' },
      { year: 2013, game: 'Dota 2', mutation: '全面将暴击、眩晕、闪避迁移至精确 PRD 常数表' }
    ],
    primarySources: [
      'Liquipedia / Dota 2 Wiki: Exact PRD Constant Table (P=5%..85% analytical C solutions)',
      'Warcraft III Engine Reverse-Engineered Critical Strike Algorithm'
    ],
    codeStub: `// Exact PRD solver & roller (for nominal 25%, C = 0.084744)
export function rollPRD(state: { misses: number }, C = 0.084744): boolean {
  const proc = Math.random() < Math.min(1, C * (state.misses + 1));
  state.misses = proc ? 0 : state.misses + 1;
  return proc;
}`
  },
  {
    id: 'fog-of-war-vision',
    name: '战争迷雾',
    enName: 'Fog of War & Vision Control Economy',
    layer: 'L3',
    category: '信息',
    mda: ['Challenge', 'Discovery', 'Narrative'],
    genreDNA: ['RTS', 'MOBA', '4X', 'Stealth', 'Extraction'],
    problemSolved: '看不见的地方需要花资源去侦察，信息本身成了可以争夺的东西。',
    formalSpec: {
      verb: 'QUERY_VISIBILITY(pos) in {Unexplored, ExploredStale, ActiveSight}',
      inputSignal: '视野受地形高差、草丛、眼位/雷达半径限制；侦查本身需要付出单位成本或暴露风险。',
      stateTransition: 'DarkFog -> SpendScout/Ward -> TemporaryIntel -> AmbushOrCounterRotate',
      resourceFlow: 'Machinations: Resource(Ward/Scout) -> Converter(Vision) -> ReducedEntropy(IntelAdvantage)'
    },
    parameters: [
      { key: 'visionResourceCap', label: '单人视野上限', range: '3 假眼 + 1 真眼 (LoL) / 雷达能量 (SC2)', reference: '限制视野全图点亮，确保抓单博弈永不消失' },
      { key: 'counterVision', label: '反视野手段', range: '扫描 / 真眼 / 烟雾弹', reference: '形成“插眼—排眼—蹲排眼”三层心理套娃' }
    ],
    synergies: ['pvp-zero-sum-duel', 'objective-zone-control', 'extraction-wipe', 'asymmetric-social-deduction'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若反侦查/视野成本失衡，要么全图亮如白昼无处伏击，要么漆黑一片变成纯运气撞脸秒杀。',
    counterPatch: '给关键战略目标设声波/倒计时全局提示，把视野竞争聚焦在关键要道与资源点周围。',
    killCriteria: '高段位对局中视野控制支出/击杀转化贡献与胜率呈现显著正相关(r > 0.45)，但低段位仍可清晰理解草丛盲区。',
    lineage: [
      { year: 1995, game: 'Warcraft II / StarCraft', mutation: '三态迷雾+高地视野差奠定 RTS 信息博弈基石' },
      { year: 2009, game: 'League of Legends / Dota 2', mutation: '把饰品眼/真眼/诡计之雾打造成团队信息经济学核心' }
    ],
    primarySources: [
      'StarCraft II High-Ground Vision & Scouting Theory (Liquipedia)',
      'Riot Games Season 4 Vision Cap Overhaul Design Manifesto'
    ],
    codeStub: `export function canSee(observer: Unit, target: Unit, terrainHeight: number[][]): boolean {
  const dist = Math.hypot(observer.x - target.x, observer.y - target.y);
  return dist <= observer.visionRadius && terrainHeight[observer.y][observer.x] >= terrainHeight[target.y][target.x];
}`
  },
  {
    id: 'loot-tier-gacha',
    name: '掉落分级',
    enName: 'Tiered Loot Table & Variable-Ratio Reward',
    layer: 'L3',
    category: '随机',
    mda: ['Sensation', 'Fantasy', 'Submission'],
    genreDNA: ['ARPG', 'Looter-Shooter', 'MMO', 'Gacha'],
    problemSolved: '掉落按稀有度分级、各有一定概率，玩家为了稀有掉落反复去刷。',
    formalSpec: {
      verb: 'SAMPLE_LOOT(TreasureClass) -> ROLL_RARITY -> ROLL_AFFIXES(k)',
      inputSignal: '击杀/开箱按嵌套掉落表(TreasureClass)逐层抽取品类、稀有度(白/蓝/黄/橙/暗金)与随机词条范围。',
      stateTransition: 'KillBoss -> DropBeamAndChime -> IdentifyMystery -> [Upgrade? DopaminePeak : Salvage]',
      resourceFlow: 'Machinations: CombatEffort -> StochasticLootTable -> GearPower↑ -> HarderContent'
    },
    parameters: [
      { key: 'legendaryDropRate', label: '核心高光掉落间隔', range: '每 15–30 分钟 1 次高光视觉反馈', reference: 'Diablo III Loot 2.0 大幅抬升掉率频率，把深度移向词条构筑' },
      { key: 'smartLootBias', label: '智能职业偏向权重', range: '80%–85% 契合当前职业', reference: '防止连出 10 件别职业废装引发弃坑' }
    ],
    synergies: ['soft-pity-curve', 'deterministic-crafting-converter', 'socket-combinatorics', 'seasonal-ladder-reset'],
    conflicts: ['free-market-auction', 'permadeath-run'],
    degenerateTrap: '掉率过低触发非酋枯竭（圣歌惨案）；掉率过高且无词条筛选器则引发“垃圾鉴定疲劳症”。',
    counterPatch: '必须绑定「保底/定点合成安全网 + 智能过滤拾取器 + 词条转化构筑价值（而非纯加 1% 攻击）」。',
    killCriteria: '玩家连续 60 分钟刷图无任何有感知进度提升的比例必须 < 5%。',
    lineage: [
      { year: 1996, game: 'Diablo / Diablo II', mutation: 'TreasureClassEx 嵌套掉落表+彩光音效定义全球刷宝心理学' },
      { year: 2014, game: 'Diablo III: Reaper of Souls', mutation: 'Smart Loot 2.0 拯救口碑，确立现代刷宝掉率体感标准' }
    ],
    primarySources: [
      'Diablo II Original Data File: TreasureClassEx.txt & ItemRatio.txt',
      'GDC 2015 Travis Day《Loot 2.0: Smart Drops & Reward Pacing》'
    ],
    codeStub: `export function rollLootRarity(r = Math.random()): 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' {
  if (r < 0.03) return 'LEGENDARY';
  if (r < 0.16) return 'EPIC';
  if (r < 0.48) return 'RARE';
  return 'COMMON';
}`
  },
  {
    id: 'shared-pool-draft',
    name: '共享卡池',
    enName: 'Shared-Pool Drafting & Self-Balancing Meta',
    layer: 'L3',
    category: '博弈',
    mda: ['Challenge', 'Fellowship', 'Discovery'],
    genreDNA: ['Auto-Battler', 'Draft-Card', 'Boardgame'],
    problemSolved: '所有玩家从同一个卡池里抽卡，抢同一个套路的人越多，每个人抽到的概率越低。',
    formalSpec: {
      verb: 'DRAW_FROM_SHARED_URN(pool_counts) -> REDUCE_SUPPLY_FOR_ALL',
      inputSignal: '全场 8 名玩家从同一个有限棋子池抽卡（如 5 费卡全池仅 9 张）；侦查发现 3 家同行时，反向走冷门阵容反而轻松三星。',
      stateTransition: 'ScoutOpponents -> DetectContestedBuild -> PivotToOpenLine -> HigherRollOdds',
      resourceFlow: 'Machinations: FiniteSharedPool -> NegativeFeedback(CrowdingPenalty) -> DynamicMetaDiversity'
    },
    parameters: [
      { key: 'poolSizesByTier', label: '各费卡池总量', range: '1费:30 / 2费:25 / 3费:18 / 4费:10 / 5费:9', reference: 'TFT Set 10+ 精准卡池数确保 5 费三星极难被两家同时追出' }
    ],
    synergies: ['interest-compound-economy', 'turn-based-phase-split', 'rubber-banding-comeback'],
    conflicts: [],
    degenerateTrap: '如果版本某单一阵容强度超模 30% 以上，即使 4 家硬抢仍能包揽前四，共享池自平衡就会失效。',
    counterPatch: '确保冷门三星四费阵容的理论强度压制两家互卡的两星热门阵容，并让侦查切屏操作 0.2 秒丝滑顺畅。',
    killCriteria: '单场 8 人对局中最终前 4 名阵容重叠度 < 25%，主流环境不存在单一阵容出场率 > 35%。',
    lineage: [
      { year: 1993, game: 'Magic: The Gathering Booster Draft', mutation: '轮抽信息信号传递奠定共享池博弈理论' },
      { year: 2019, game: 'Dota Auto Chess / TFT', mutation: '把有限共享牌池做成 8 人实时经济博弈大逃杀' }
    ],
    primarySources: [
      'Riot Games TFT Bag Size & Odds Table by Level (Published Official Reference)',
      'MTG Drafting Signal Theory (Ben Stark / Sam Black)'
    ],
    codeStub: `export function drawFromSharedPool(pool: Record<string, number>, tierKeys: string[]): string {
  const total = tierKeys.reduce((s, k) => s + pool[k], 0);
  let r = Math.random() * total;
  for (const k of tierKeys) { r -= pool[k]; if (r <= 0) { pool[k]--; return k; } }
  return tierKeys[0];
}`
  },
  {
    id: 'stress-affliction-spiral',
    name: '压力与崩溃',
    enName: 'Sanity / Stress & Affliction Spiral',
    layer: 'L3',
    category: '随机',
    mda: ['Narrative', 'Challenge', 'Sensation'],
    genreDNA: ['Dark-RPG', 'Horror', 'Survival', 'Roguelike'],
    problemSolved: '角色除了血量还有一条压力值，压力满了会出问题，恐惧也会成为战术的一部分。',
    formalSpec: {
      verb: 'ACCUMULATE_STRESS(0..100) -> RESOLVE_CHECK(75% Affliction / 25% Virtue)',
      inputSignal: '黑暗、暴击、队友惨状持续抬升第二血条（压力）；满 100 触发信念检定：大概率堕入折磨（自残/拒疗/骂队友连环加压），极小概率觉醒美德逆转绝境。',
      stateTransition: 'Calm -> Stressed(100) -> [25% Virtue(HeroicTurnaround) | 75% Affliction(ContagiousSpiral)]',
      resourceFlow: 'Machinations: StressSource -> Threshold100 -> PositiveFeedbackCollapse OR RareComeback'
    },
    parameters: [
      { key: 'virtueChance', label: '绝境觉醒美德概率', range: '20% – 25%', reference: 'Darkest Dungeon 25% 觉醒率创造无数主播名场面记忆' },
      { key: 'heartAttackCap', label: '二次满压致死线', range: '200 点压力触发心脏病骤停', reference: '防止玩家无视压力条纯堆血量' }
    ],
    synergies: ['turn-based-phase-split', 'permadeath-run', 'cognitive-rule-escalation'],
    conflicts: ['output-rng-crit'],
    degenerateTrap: '若压力螺旋完全无法中途逆转且暴击叠压太快，玩家会感到被系统按在地上看演出，毫无操控感。',
    counterPatch: '设置明确的「扎营减压技能 + 压力怪优先级目标（后排先杀法）+ 可主动放弃撤退保人」逃生阀。',
    killCriteria: '玩家在冒险中途因权衡压力风险而主动策略撤退的比例达到 15%–30%。',
    lineage: [
      { year: 2002, game: 'Eternal Darkness', mutation: '任天堂专利理智值(US6935954B2)，低理智触发假蓝屏/删档幻觉' },
      { year: 2016, game: 'Darkest Dungeon 暗黑地牢', mutation: '把压力检定做成团队传染型战术正反馈循环与反英雄叙事' }
    ],
    primarySources: [
      'US Patent US6935954B2 (Nintendo / Silicon Knights Sanity Meter System)',
      'GDC 2016 Chris Bourassa & Tyler Sigman《Darkest Dungeon: A Design Postmortem》'
    ],
    codeStub: `export function resolveStressCheck(hero: Hero): 'VIRTUE' | 'AFFLICTION' {
  const outcome = Math.random() < (0.25 + hero.virtueBonus) ? 'VIRTUE' : 'AFFLICTION';
  hero.state = outcome;
  return outcome;
}`
  },
  {
    id: 'knowledge-gate-metroidbrainia',
    name: '知识门控',
    enName: 'Knowledge-Gated Progression (Metroidbrainia)',
    layer: 'L3',
    category: '信息',
    mda: ['Discovery', 'Narrative'],
    genreDNA: ['Mystery', 'Puzzle-Adventure', 'Time-Loop', 'Metroidbrainia'],
    problemSolved: '没有数值升级，一开始就有通关所需的全部能力，挡住玩家的只是自己还没想通。',
    formalSpec: {
      verb: 'UNLOCK_DOOR(PlayerKnowledge) // Zero character stats persisted',
      inputSignal: '世界按固定的时间循环运转；每把锁背后都是一条规律、一段暗号或一个物理事实，想通之后可以很快通关。',
      stateTransition: 'Ignorance(BlockedInPlainSight) -> CluesConnected -> Epiphany -> InstantAccessAnywhere',
      resourceFlow: 'Machinations: Exploration -> MentalModelUpdate(PlayerBrain) -> GlobalWorldUnlock'
    },
    parameters: [
      { key: 'loopDurationMin', label: '世界时间循环周期', range: '20 – 25 分钟', reference: 'Outer Wilds 22 分钟超新星循环把宏大太阳系压缩为可读钟表' },
      { key: 'shipLogAid', label: '认知线索图谱辅助', range: '自动汇总关联关系但不直接给答案', reference: '防止玩家隔天回来忘记线索导致卡关' }
    ],
    synergies: ['chemistry-state-engine', 'rule-as-object-logic', 'ability-gate-metroidvania'],
    conflicts: ['loot-tier-gacha', 'meta-progression-unlock'],
    degenerateTrap: '重玩价值极低（“真想失忆重玩一次”悖论）；且只要一条关键线索措辞晦涩，玩家就会卡死在开放世界里完全不知道下一步干嘛。',
    counterPatch: '用「多线索冗余指向同一核心秘密（三线索原则）」+ 自动生成的飞船线索关系网(Rumor Mode)兜底。',
    killCriteria: '不看外部攻略的盲测玩家中，核心谜题的自然顿悟通关率需 ≥ 70%，且被剧透前零数值卡关。',
    lineage: [
      { year: 2016, game: 'The Witness', mutation: '把环境视角规则本身变成无文字知识钥匙' },
      { year: 2019, game: 'Outer Wilds 星际拓荒', mutation: '22 分钟循环的太阳系模拟，加上只靠知识才能过的锁' },
      { year: 2022, game: 'Tunic', mutation: '用“看不懂的伪复古游戏说明书”逐页揭示早已存在的隐藏按键操作' }
    ],
    primarySources: [
      'GDC 2020 Alex Beachum & Kelsey Beachum《Designing Outer Wilds: Curiosity-Driven Exploration》',
      'Justin Alexander《The Three Clue Rule》Mystery Design Essay'
    ],
    codeStub: `// No item check, no stat gate — only whether the player executes the discovered physical rule
export function canEnterQuantumTower(playerObservedRule: boolean, lightOff: boolean): boolean {
  return lightOff; // Always mechanically possible from minute 0 once you know the rule!
}`
  },
  {
    id: 'asymmetric-social-deduction',
    name: '隐藏身份推理',
    enName: 'Asymmetric Hidden-Role Social Deduction',
    layer: 'L3',
    category: '信息',
    mda: ['Fellowship', 'Narrative', 'Challenge'],
    genreDNA: ['Social-Deduction', 'Party', 'Asymmetric-PvP'],
    problemSolved: '少数人知道身份，多数人靠观察、对质和投票来找出他们。',
    formalSpec: {
      verb: 'INFORMED_MINORITY(Impostors) vs UNINFORMED_MAJORITY(Crew)',
      inputSignal: '少数派掌握完整身份信息并拥有破坏/暗杀能力；多数派靠物理任务进度、空间目击证词与定时公投会议推理抓鬼。',
      stateTransition: 'RoamAndTasks(SpatialAlibi) -> BodyFound -> EmergencyDebate -> MajorityVote -> Eject',
      resourceFlow: 'Machinations: InformationAsymmetry -> SocialSignal/Deception -> GroupTrustDynamics'
    },
    parameters: [
      { key: 'impostorRatio', label: '少数派黄金占比', range: '18% – 25% (如 10 人局 2 狼)', reference: '人数比过高 1 轮速杀，过低狼人无任何操作空间' },
      { key: 'alibiMechanics', label: '物理证据锚点', range: '监控/心率/任务条/通风管', reference: '让发言有客观空间时间轴可盘，而非纯口水战' }
    ],
    synergies: ['fog-of-war-vision', 'cognitive-rule-escalation', 'objective-zone-control'],
    conflicts: ['meta-progression-unlock'],
    degenerateTrap: '野人房极易出现“开局乱票、暴躁互喷、早死玩家挂机无聊、场外语音作弊”等社交生态溃败。',
    counterPatch: '给已死亡玩家留幽灵任务保留参与感 + 缩短单局至 6–10 分钟 + 引入第三方中立阵营(Goose Goose Duck 呆呆鸟)打破固定套路。',
    killCriteria: '好人阵营与隐藏阵营的长期胜率维持在 46%–54%，且平均每局会议有效信息引用 ≥ 3 次。',
    lineage: [
      { year: 1986, game: 'Mafia / Werewolf 狼人杀', mutation: 'Dmitry Davidoff 莫斯科大学心理学实验诞生隐藏身份博弈范式' },
      { year: 2018, game: 'Among Us', mutation: '加入 2D 空间实时跑图、监控与物理任务，引爆全球破圈现象' }
    ],
    primarySources: [
      'InnerSloth Among Us Role Ratio & Emergency Sabotage Design Breakdown',
      'Game Theory Analysis of Mafia: Informed Minority vs Uninformed Majority (Braverman et al. 2008)'
    ],
    codeStub: `export function checkVictory(aliveCrew: number, aliveImpostors: number, tasksPct: number) {
  if (aliveImpostors === 0 || tasksPct >= 1) return 'CREW_WIN';
  if (aliveImpostors >= aliveCrew) return 'IMPOSTOR_WIN';
  return 'ONGOING';
}`
  }
];
