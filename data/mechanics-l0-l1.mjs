// L0: Core Verbs & Game Feel (11) + L1: Skill Atoms & Micro-Loops (11) = 22 Mechanics

export const MECHANICS_L0_L1 = [
  // ===================== L0: CORE VERBS & GAME FEEL =====================
  {
    id: 'parry-deflection',
    name: '格挡与弹反',
    enName: 'Parry & Timed Deflection',
    layer: 'L0',
    category: '攻防判定',
    mda: ['Challenge', 'Sensation'],
    genreDNA: ['Action', 'Souls-like', 'Fighting', 'Rhythm-Combat'],
    problemSolved: '防守不再只是被动挨打：掐准时机挡下攻击，就能换来一次反击的机会。',
    formalSpec: {
      verb: 'TIMED_INTERCEPT(input_t, hitbox_t)',
      inputSignal: '瞬时按键触发；含启动帧(0–8f)、精准判定窗(4–12f)、连按衰减与空振后摇(15–30f)。',
      stateTransition: 'Neutral -> ActiveWindow -> [Hit? HitStop + PostureDmg + CounterReady : VulnerableRecovery]',
      resourceFlow: 'Machinations: TimingSkill(Gate) -> Converter(Deflect) -> PostureBreak + MeterGain'
    },
    parameters: [
      { key: 'startupFrames', label: '启动帧 (60fps)', range: '0 – 8f', reference: 'Sekiro: 0f | Dark Souls 1: 6f | SF6 Perfect Parry: 1f' },
      { key: 'activeWindow', label: '精准判定窗', range: '2 – 12f (33–200ms)', reference: 'Sekiro 初按 12f(连按缩至 4f) | Lies of P: ~8f | SF3: 10f' },
      { key: 'hitstopFrames', label: '弹反顿帧', range: '3 – 16f', reference: 'SF3 3rd Strike: 16f | Sekiro: 4f + 高频金属叮声+火光' }
    ],
    synergies: ['posture-gauge', 'telegraphed-windup', 'hitstop-cancel-chain', 'coyote-input-buffer'],
    conflicts: ['deckbuilding-cycle', 'output-rng-crit'],
    degenerateTrap: '若无连按衰减与空振硬直，玩家只需高频抖动防御键(Guard Spam)即可近零成本白嫖弹反。',
    counterPatch: '引入只狼式「连续按压判定窗指数衰减(12f→6f→4f)」或空振受击 1.5x 惩罚。',
    killCriteria: '教学 15 分钟后，测试玩家面对固定节奏三连招的弹反成功率若 <25%（可读性差）或 >95%（可盲按白嫖），必须重调前摇与窗口。',
    lineage: [
      { year: 1999, game: 'Street Fighter III: 3rd Strike', mutation: '前推零扣血 Blocking + 长顿帧，确立现代格斗弹反美学' },
      { year: 2011, game: 'Dark Souls', mutation: '长前摇高风险换处决暴击，服务重承诺节奏' },
      { year: 2019, game: 'Sekiro: Shadows Die Twice', mutation: '0 帧启动 + 连按衰减 + 架势条闭环，升格为核心战斗语言' }
    ],
    primarySources: [
      'SuperCombo / Dustloop SF3:3S Frame Data Archive (10f ground parry window)',
      'Sekiro Community Reverse-Engineered Frame Table (60fps 12f->4f spam decay)',
      'Steve Swink《Game Feel》(2008) Timing Windows & Kinesthetic Feedback'
    ],
    codeStub: `// Timed Deflection with Spam-Decay (60fps ticks)
export function evaluateDeflect(pressTick: number, hitTick: number, recentPresses: number) {
  const windowFrames = Math.max(4, Math.round(12 / Math.pow(1.6, recentPresses)));
  const delta = hitTick - pressTick;
  if (delta >= 0 && delta <= windowFrames) return { result: 'PERFECT_DEFLECT', hitstop: 4, postureDmg: 35 };
  if (delta > windowFrames && delta <= windowFrames + 12) return { result: 'BLOCK_CHIP', hitstop: 2, postureDmg: 10 };
  return { result: 'WHIFF_PUNISHABLE', recoveryFrames: 22 };
}`
  },
  {
    id: 'iframes-dodge-roll',
    name: '闪避与翻滚',
    enName: 'Invincibility-Frame (i-Frame) Dodge',
    layer: 'L0',
    category: '攻防判定',
    mda: ['Challenge', 'Sensation'],
    genreDNA: ['Souls-like', 'Action', 'Roguelike', 'Bullet-Hell'],
    problemSolved: '翻滚或闪避的一小段时间里角色不会受伤，玩家靠掐准时机躲开大范围攻击。',
    formalSpec: {
      verb: 'PHASE_SHIFT(dir, stamina_cost)',
      inputSignal: '方向+闪避键；输入后立刻或短启动进入无碰撞伤害态，随后强制进入不可取消后摇。',
      stateTransition: 'Neutral -> Startup(0-2f) -> Invulnerable(8-15f) -> VulnerableRecovery(8-14f)',
      resourceFlow: 'Machinations: Drain(Stamina) -> TemporaryImmunity(iFrames) + Reposition'
    },
    parameters: [
      { key: 'iFrames', label: '无敌帧数 (60fps)', range: '8 – 16f (133–266ms)', reference: 'Elden Ring 中滚: 13f (总26f) | Monster Hunter: 7f | Hades Dash: 10f' },
      { key: 'recoveryFrames', label: '脆弱后摇帧', range: '6 – 14f', reference: 'Elden Ring: 8f 易伤惩罚窗口防连滚' },
      { key: 'staminaCost', label: '精力/冷却成本', range: '15–25% 精力条 或 0.4s CD', reference: 'Dark Souls 3 偏低精力耗导致翻滚过强' }
    ],
    synergies: ['stamina-commitment', 'telegraphed-windup', 'coyote-input-buffer', 'commitment-animation'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若无敌帧占比 >65% 或无精力/冷却限制，玩家可无限滚穿一切机制，Boss 攻击形同虚设。',
    counterPatch: '配合「快慢刀延时变速攻击（Roll-Catching）」与「后摇脆弱窗 + 精力耗尽惩罚」。',
    killCriteria: '若测试中新手靠盲目连按翻滚即可无伤通过 70% Boss 连段，说明无敌占比过高或敌人缺乏 Roll-Catch 节奏变化。',
    lineage: [
      { year: 2004, game: 'Monster Hunter', mutation: '极窄 6–7f 翻滚无敌帧，强调站位优先而非穿招' },
      { year: 2009, game: 'Demon’s Souls', mutation: '负重分级决定翻滚帧数与后摇，构筑与动作耦合' },
      { year: 2020, game: 'Hades', mutation: '极短冷却双冲刺 + 冲刺攻击派生，转向高频机动清屏' }
    ],
    primarySources: [
      'Elden Ring Param Table (EquipLoad <70% Medium Roll = 13 iFrames / 21f cancel)',
      'Supergiant Games《Hades》Dash I-Frame & Attack-Cancel Design Breakdown'
    ],
    codeStub: `export const ROLL_CONFIG = { totalFrames: 26, iFrameStart: 0, iFrameEnd: 13, staminaCost: 22 };
export function isInvulnerable(rollFrame: number): boolean {
  return rollFrame >= ROLL_CONFIG.iFrameStart && rollFrame < ROLL_CONFIG.iFrameEnd;
}`
  },
  {
    id: 'hitstop-cancel-chain',
    name: '顿帧与连招取消',
    enName: 'Hitstop, Cancel Routes & Juice',
    layer: 'L0',
    category: '打击感',
    mda: ['Sensation', 'Expression'],
    genreDNA: ['Fighting', 'Character-Action', 'Platformer', 'Beat-em-up'],
    problemSolved: '命中的瞬间画面停一下，再允许接下一招，打击感和连招空间都从这里来。',
    formalSpec: {
      verb: 'FREEZE_ON_IMPACT(frames) + CANCEL_BRANCH(cancel_window)',
      inputSignal: '命中瞬间冻结攻守双方的动画步进(3–12f)，并在冻结结束帧立刻读取预先缓冲的派生指令。',
      stateTransition: 'AttackActive -> HitConfirmed -> HitstopFreeze(N frames) -> [CancelInput? NextMove : Recovery]',
      resourceFlow: 'Machinations: HitConfirm(Trigger) -> TimeBudget(Hitstop) -> ExpressionDepth(CancelTree)'
    },
    parameters: [
      { key: 'hitstopLight', label: '轻击顿帧', range: '2 – 5f', reference: 'Hollow Knight: ~4f | Devil May Cry 5: 3f 轻击 / 9f 重击' },
      { key: 'hitstopHeavy', label: '重击/终结顿帧', range: '6 – 14f', reference: 'Monster Hunter 大剑真蓄力: 12–15f | Smash Bros: 随击飞值缩放' },
      { key: 'cancelHierarchy', label: '取消优先级阶梯', range: '普攻→特殊技→闪避/跳跃→必杀', reference: 'Bayonetta Dodge Offset 闪避保连段' }
    ],
    synergies: ['parry-deflection', 'coyote-input-buffer', 'combo-decay-meter', 'part-break-stagger'],
    conflicts: ['deckbuilding-cycle'],
    degenerateTrap: '多人联机中全局暂停顿帧会破坏其他玩家体感；顿帧过长(>18f)则让操作显得卡顿迟滞。',
    counterPatch: '仅冻结受击者与攻击者的局部骨骼动画(Local Hitstop)，保持相机微震、粒子飞溅与背景世界继续流动。',
    killCriteria: '盲测 A/B 版本（0f 顿帧 vs 5f 局部顿帧+微抖动），玩家主观打击感评分提升应 ≥ 35%。',
    lineage: [
      { year: 1991, game: 'Street Fighter II', mutation: '命中停顿与取消必杀技 (Special Cancel) 奠定动作语法' },
      { year: 2001, game: 'Devil May Cry', mutation: '把格斗取消树带入 3D 动作，演化出浮空连段与风格评分' },
      { year: 2009, game: 'Bayonetta', mutation: 'Dodge Offset 机制允许闪避不中断普攻段数' }
    ],
    primarySources: [
      'Masahiro Sakurai《Creating Games》YouTube Series: Hitstop & Animation Frames',
      'Jan Willem Nijman (Vlambeer)《The Art of Screenshake》GDC/Indigo Talk'
    ],
    codeStub: `export function applyHitstop(attacker: Entity, target: Entity, impactWeight: number) {
  const frames = Math.min(14, Math.max(2, Math.round(impactWeight * 3.5)));
  attacker.localFreezeFrames = frames;
  target.localFreezeFrames = frames + 1; // 1f asymmetry amplifies impact feel
  camera.addTrauma(Math.min(0.65, impactWeight * 0.15));
}`
  },
  {
    id: 'commitment-animation',
    name: '不可取消的出招',
    enName: 'Animation Commitment',
    layer: 'L0',
    category: '出招节奏',
    mda: ['Challenge', 'Submission'],
    genreDNA: ['Souls-like', 'Monster-Hunter', 'Fighting'],
    problemSolved: '出招后有一段时间不能取消，按之前要想清楚，不能闭着眼乱按。',
    formalSpec: {
      verb: 'COMMIT_LOCK(move_duration_frames)',
      inputSignal: '按下攻击/喝药键后锁定移动与转向，直到动画到达规定恢复帧后才能切换状态。',
      stateTransition: 'Idle -> CommittedStartup -> ActiveHitbox -> MandatoryRecovery -> Idle',
      resourceFlow: 'Machinations: ActionChoice -> TimeLock(VulnerabilityWindow) -> HighDamagePayoff'
    },
    parameters: [
      { key: 'totalCommitFrames', label: '总锁定帧数', range: '24 – 90f (0.4–1.5s)', reference: 'Monster Hunter 大剑蓄力: ~75f | Dark Souls 喝元素瓶: ~95f' },
      { key: 'cancelThreshold', label: '最早翻滚取消点', range: '总帧数的 75% – 90%', reference: 'Elden Ring 武器按类别分级锁定' }
    ],
    synergies: ['telegraphed-windup', 'stamina-commitment', 'iframes-dodge-roll', 'part-break-stagger'],
    conflicts: ['deckbuilding-cycle', 'cognitive-rule-escalation'],
    degenerateTrap: '若输入缓冲队列过长（如 400ms+），玩家受击后仍会强制执行误按的第二次攻击，产生「按键吞吐/不听使唤」的极端烦躁。',
    counterPatch: '输入缓冲严格限制在 120–180ms 内，且角色进入受击硬直(Stagger)时立即清空旧缓冲队列。',
    killCriteria: '回放日志中「受击后 200ms 内误触发非预期出招」比率必须 < 3%。',
    lineage: [
      { year: 1986, game: 'Castlevania', mutation: '固定跳跃弧线与鞭击前摇，开创动作承诺设计先河' },
      { year: 2004, game: 'Monster Hunter', mutation: '把动作承诺做深至怪物生态博弈，衍生预判走位学派' },
      { year: 2011, game: 'Dark Souls', mutation: '连喝血瓶也做成有前摇和后摇的动作，留出可以被惩罚的空档' }
    ],
    primarySources: [
      'FromSoftware Combat State Machine Analysis (Animation Cancel Flags)',
      'GMTK《Why Dark Souls Combat Works》& Capcom MH Director Interviews'
    ],
    codeStub: `export function canCancelMove(move: MoveState, currentFrame: number): boolean {
  return currentFrame >= move.cancelUnlockFrame; // Strict commitment before unlock
}`
  },
  {
    id: 'coyote-input-buffer',
    name: '土狼时间与输入缓冲',
    enName: 'Coyote Time, Input Buffering & Corner Correction',
    layer: 'L0',
    category: '手感宽容',
    mda: ['Sensation', 'Challenge'],
    genreDNA: ['Platformer', 'Action', 'Metroidvania', 'Fighting'],
    problemSolved: '刚离开平台的一瞬间还能跳，落地前按的跳跃也会生效，手感比物理判定更宽容。',
    formalSpec: {
      verb: 'FORGIVE_TIMING(coyote_ms, buffer_ms, nudge_px)',
      inputSignal: '离地后短时允许起跳(Coyote)；落地前短时预存跳跃/攻击指令(Buffer)；头顶擦边自动微推(Corner Nudging)。',
      stateTransition: 'Airborne(t < coyoteMs) + Jump -> ValidJump; PreLand(t < bufferMs) + Jump -> AutoJumpOnTouch',
      resourceFlow: 'Machinations: HumanLatencyNoise -> BufferFilter -> PerceivedResponsiveness(+100%)'
    },
    parameters: [
      { key: 'coyoteTimeMs', label: '土狼时间', range: '80 – 150ms (5–9f)', reference: 'Celeste: 100ms (6f) | Hollow Knight: ~120ms' },
      { key: 'jumpBufferMs', label: '预输入缓冲窗', range: '80 – 150ms (5–9f)', reference: 'Celeste: 83ms (5f) | Super Mario Odyssey: 133ms' },
      { key: 'cornerNudgePx', label: '擦边自动修正像素', range: '3 – 6px', reference: 'Celeste 上冲撞天花板边缘自动横移 4px 滑过' }
    ],
    synergies: ['parry-deflection', 'iframes-dodge-roll', 'momentum-portal-conservation', 'hitstop-cancel-chain'],
    conflicts: [],
    degenerateTrap: '缓冲窗超过 250ms 会导致“幽灵输入”(玩家已改变主意却仍触发旧指令)；土狼时间超过 200ms 会被肉眼察觉像“踩空气”。',
    counterPatch: '严格将两项宽容窗控制在 80–150ms（人类隐式感知阈值以内），并在受击/死亡状态瞬间清零缓冲。',
    killCriteria: '平台跳跃首关 100 次边缘起跳中，因「晚按 1–4 帧掉坑」导致的非预期死亡需降低 80% 以上。',
    lineage: [
      { year: 1994, game: 'Donkey Kong Country', mutation: '早期主机平台利用离地宽容帧实现丝滑边沿起跳' },
      { year: 2018, game: 'Celeste', mutation: '把 7 项隐藏的手感辅助参数写进游戏自带的说明文件里公开，后来被广泛引用' }
    ],
    primarySources: [
      'Maddy Thorson (Celeste) Official Twitter Thread & Source Code (Player.cs: jumpGraceTimer = 0.1f)',
      'GDC 2016 Kyle Pittman《Math for Game Programmers: Building a Better Jump》'
    ],
    codeStub: `// Celeste-inspired Jump Grace + Input Buffer
if (onGround) coyoteTimer = 0.10; else coyoteTimer -= dt;
if (jumpPressed) bufferTimer = 0.10; else bufferTimer -= dt;
if (coyoteTimer > 0 && bufferTimer > 0) { executeJump(); coyoteTimer = 0; bufferTimer = 0; }`
  },
  {
    id: 'telegraphed-windup',
    name: '攻击前摇与预警',
    enName: 'Telegraphed Windup & Multi-Modal Signifiers',
    layer: 'L0',
    category: '出招节奏',
    mda: ['Challenge', 'Discovery'],
    genreDNA: ['Action', 'Souls-like', 'Boss-Rush', 'MMO-Raid'],
    problemSolved: '敌人出手前给足够清楚的提示，玩家死了知道是自己没看懂，而不是被偷袭。',
    formalSpec: {
      verb: 'SIGNAL_INTENT(silhouette, audio_cue, timing_beat)',
      inputSignal: '剪影夸张蓄力 + 独立高频音效 + 地面/武器闪光标识攻击属性（可弹反/不可防御/需跳跃）。',
      stateTransition: 'Idle -> WindupTelegraph(>=300ms) -> FlashCue(150ms) -> ActiveStrike',
      resourceFlow: 'Machinations: EnemyState -> Visual/AudioChannel -> PlayerMentalModel -> FairCounterplay'
    },
    parameters: [
      { key: 'minReactableMs', label: '纯反应最低预警时长', range: '300 – 650ms (18–39f)', reference: '人类视觉反应极限 ~220ms，听觉 ~170ms；公平动作前摇通常 ≥ 350ms' },
      { key: 'channelRedundancy', label: '感官冗余通道', range: '视觉剪影 + 音效 + 色彩编码', reference: 'Sekiro 红「危」字 + 特殊音效区分突刺/下段/投技' }
    ],
    synergies: ['parry-deflection', 'iframes-dodge-roll', 'commitment-animation', 'visible-enemy-intent'],
    conflicts: [],
    degenerateTrap: '过度使用“反直觉拖刀延迟帧(Delayed Tracking Swing)”会违背物理惯性直觉，让玩家不得不死背帧数表而非靠直觉阅读动作。',
    counterPatch: '前摇蓄力长度可变，但「挥击释放前的加速拐点+闪光/音效帧」必须保持固定物理节奏感。',
    killCriteria: '把战斗画面转成纯黑白剪影后，玩家仍能准确辨别 ≥ 85% 敌方招式类型。',
    lineage: [
      { year: 1987, game: 'Punch-Out!!', mutation: '像素眨眼与夸张蓄力开创 Boss 读招核心范式' },
      { year: 2019, game: 'Sekiro', mutation: '危字三择（突刺看破/下段踩头/投技垫步）形成清晰猜拳符号系统' }
    ],
    primarySources: [
      'GDC 2019《Combat Readability & Anticipation in Action Games》',
      'Human Reaction Time Baseline (Visual 200-250ms, Auditory 150-190ms)'
    ],
    codeStub: `export interface AttackTelegraph {
  windupMs: number;        // Must be >= 320ms for reactable strikes
  audioLeadMs: number;     // Trigger metallic cue ~180ms before active frame
  unblockableType?: 'THRUST' | 'SWEEP' | 'GRAB';
}`
  },
  {
    id: 'stamina-commitment',
    name: '精力条',
    enName: 'Shared Stamina Budget',
    layer: 'L0',
    category: '出招节奏',
    mda: ['Challenge'],
    genreDNA: ['Souls-like', 'Survival', 'Monster-Hunter', 'Fighting'],
    problemSolved: '攻击、防御、闪避共用一条精力，玩家得决定什么时候贪一刀、什么时候收手。',
    formalSpec: {
      verb: 'ALLOCATE_BUDGET(attack | dodge | block)',
      inputSignal: '每次动作立刻扣除精力；停止消耗后经短延迟(0.4–0.8s)快速回充；举盾时恢复降速 80%。',
      stateTransition: 'Full -> Spending -> [<=0 ? ExhaustedPenalty(1.5s) : RegenDelay -> FastRegen]',
      resourceFlow: 'Machinations: FastSource(Regen) -> Pool(Stamina) -> CompetingDrains(Atk/Dodge/Guard)'
    },
    parameters: [
      { key: 'regenDelaySec', label: '消耗后恢复延迟', range: '0.4 – 0.9s', reference: 'Dark Souls: ~0.6s | Nioh 残心主动清零延迟' },
      { key: 'guardRegenFactor', label: '举盾恢复倍率', range: '0.15x – 0.25x', reference: '强制玩家在敌方间隙松开防御键' }
    ],
    synergies: ['iframes-dodge-roll', 'commitment-animation', 'corpse-run-tension'],
    conflicts: ['passive-regen'],
    degenerateTrap: '精力上限过低或恢复过慢会拖垮探索与战斗节奏（例如《仁王》无残心新手期感到“喘不过气”）；精力过溢则退化为无约束乱砍。',
    counterPatch: '非战斗状态下自动取消精力消耗（《艾尔登法环》设计），或像《仁王》残心允许高手靠时机操作主动换取精力返还。',
    killCriteria: '战斗中玩家“因空精罚站吃满一套致死”事件应占总死亡数的 15%–30%（有效约束，但不致窒息）。',
    lineage: [
      { year: 2009, game: 'Demon’s Souls', mutation: '确立攻防闪三合一精力预算范式' },
      { year: 2017, game: 'Nioh', mutation: '引入「残心(Ki Pulse)」把被动等恢复改造成主动节奏技能' },
      { year: 2022, game: 'Elden Ring', mutation: '脱战跑图零耗精，精准剥离非战斗摩擦' }
    ],
    primarySources: [
      'FromSoftware Stamina Recovery Rate & EquipLoad Curves',
      'Team Ninja Nioh Ki-Pulse Combat Design Interviews'
    ],
    codeStub: `export function tickStamina(s: StaminaState, dt: number, isGuarding: boolean, inCombat: boolean) {
  if (!inCombat) { s.value = s.max; return; }
  if (s.regenDelay > 0) { s.regenDelay -= dt; return; }
  const rate = isGuarding ? s.baseRegen * 0.2 : s.baseRegen;
  s.value = Math.min(s.max, s.value + rate * dt);
}`
  },
  {
    id: 'momentum-portal-conservation',
    name: '动量保持',
    enName: 'Momentum Conservation & Movement Chaining',
    layer: 'L0',
    category: '手感宽容',
    mda: ['Sensation', 'Expression', 'Discovery'],
    genreDNA: ['FPS', 'Platformer', 'Puzzle', 'Parkour'],
    problemSolved: '跑、滑、跳之间保留速度，移动本身成为值得练的技术，而不只是赶路。',
    formalSpec: {
      verb: 'TRANSFER_VELOCITY(v_in -> v_out_transformed)',
      inputSignal: '坠落/滑铲/抓钩/火箭跳/传送门保留速度矢量标量，叠加空中微调与墙跑延长动量衰减。',
      stateTransition: 'GravityAccel -> Portal/Slide/Wallrun -> VectorRedirect(Preserve |v|) -> HighSpeedLaunch',
      resourceFlow: 'Machinations: PotentialEnergy(Height) -> Converter(PhysicsSurface) -> KineticEnergy(Speed)'
    },
    parameters: [
      { key: 'speedCapRatio', label: '技巧超速上限倍率', range: '1.8x – 3.5x 基础移速', reference: 'Titanfall 2 滑铲跳墙可维持 50+ km/h | Quake Strafe-Jump 无硬顶' },
      { key: 'airAccel', label: '空中转向加速度', range: '高可控转向 + 低空气阻力', reference: 'Source Engine sv_airaccelerate 参数体系' }
    ],
    synergies: ['coyote-input-buffer', 'kishotenketsu-level-arc', 'sandbox-emergent-affordance'],
    conflicts: ['commitment-animation'],
    degenerateTrap: 'PVP 中高端位移技巧（如 Apex Tap-Strafe）会拉大新老玩家断层至无法命中，导致休闲玩家被虐退。',
    counterPatch: '关卡设计提供「保底低门槛通行路线 + 高速进阶捷径」，竞技场里给动量衰减设上限，或者用听得出来的音效提示。',
    killCriteria: '单人空地图测试中，玩家在没有敌人的情况下仅靠跑酷/位移仍愿意自发游玩 ≥ 5 分钟。',
    lineage: [
      { year: 1996, game: 'Quake', mutation: '火箭跳与 Bunny-Hop 物理 Bug 意外催生高速竞技美学' },
      { year: 2007, game: 'Portal', mutation: '“高速进、高速出”将动量守恒转化为全球公认空间解谜语言' },
      { year: 2016, game: 'Titanfall 2', mutation: '把墙跑和滑铲之间的速度保留下来。后来的不少射击游戏参照了它的机动设计。' }
    ],
    primarySources: [
      'Valve Developer Community: Source Engine Air Acceleration Math',
      'GDC 2008 Kim Swift《Portal Postmortem》'
    ],
    codeStub: `export function redirectThroughPortal(vel: Vec3, inNormal: Vec3, outNormal: Vec3): Vec3 {
  const speed = Math.hypot(vel.x, vel.y, vel.z);
  return { x: outNormal.x * speed, y: outNormal.y * speed, z: outNormal.z * speed };
}`
  },
  {
    id: 'tactical-time-dilation',
    name: '子弹时间',
    enName: 'Tactical Time Dilation & Active Pause',
    layer: 'L0',
    category: '时间控制',
    mda: ['Challenge', 'Fantasy'],
    genreDNA: ['Action-RPG', 'Tactical', 'FPS', 'Hybrid-Deckbuilder'],
    problemSolved: '需要规划的时候把时间放慢或停住，下完指令再回到实时执行。',
    formalSpec: {
      verb: 'SCALE_TIME(dt * alpha, alpha in [0.0, 0.15])',
      inputSignal: '打开指令轮盘/切换技能/瞄准瞬间将世界时间缩放至 5%–10% 或完全冻结，规划完毕恢复 1.0x。',
      stateTransition: 'Realtime(1.0x) -> TacticalSlow(0.05x) -> QueueCommands -> ExecuteBurst(1.0x)',
      resourceFlow: 'Machinations: FocusMeter -> Converter(SlowMo) -> DecisionQuality + CognitiveRelief'
    },
    parameters: [
      { key: 'timeScale', label: '时停缩放系数', range: '0.0x (完全暂停) – 0.12x', reference: 'FF7 Remake 指令模式: 0.05x | Transistor Turn(): 0.0x | Superhot: 随移速动态缩放' },
      { key: 'resourceGate', label: '使用门槛', range: '免费随时开 vs ATB/专注条消耗', reference: 'FF7R 普攻攒 ATB 驱动战术指令，防无限暂停' }
    ],
    synergies: ['deckbuilding-cycle', 'parry-deflection', 'socket-combinatorics', 'elemental-gauge-reaction'],
    conflicts: [],
    degenerateTrap: '若无冷却或资源限制且每 0.5 秒暂停一次最优，即时战斗会被切碎成极其繁琐的“微操幻灯片”。',
    counterPatch: '为指令施加 ATB 资源门槛（只有行动才会充能）或《Transistor》式“用完规划期进入技能冷却真空期”。',
    killCriteria: '玩家每分钟切换时停次数落在 2–6 次健康区间，既无认知过载也无频繁打断挫败。',
    lineage: [
      { year: 2001, game: 'Max Payne', mutation: '子弹时间把电影演出融入实时瞄准容错' },
      { year: 2014, game: 'Transistor', mutation: 'Turn() 的规划态和实时躲避态交替，形成两拍节奏' },
      { year: 2020, game: 'Final Fantasy VII Remake', mutation: 'ATB 加 0.05x 的战术模式，把 JRPG 的策略和动作游戏的即时感放进同一场战斗' }
    ],
    primarySources: [
      'Supergiant Games《Transistor》Design Postmortem (Turn() Recovery Tradeoff)',
      'Square Enix FF7R Battle Director Teruki Endo Interviews'
    ],
    codeStub: `export function getSimulationDelta(rawDt: number, isTacticalOpen: boolean): number {
  return rawDt * (isTacticalOpen ? 0.05 : 1.0); // Preserves fluid feel without cognitive overload
}`
  },
  {
    id: 'auto-fire-movement-focus',
    name: '自动攻击与走位',
    enName: 'Auto-Fire & Movement-Only Focus',
    layer: 'L0',
    category: '操作简化',
    mda: ['Sensation', 'Submission', 'Challenge'],
    genreDNA: ['Survivors-like', 'Bullet-Heaven', 'Mobile-Action'],
    problemSolved: '去掉瞄准和连按的负担，玩家只需要管走位和构筑三选一。',
    formalSpec: {
      verb: 'AUTO_CAST(weapon_cd) + VECTOR_MOVE(xy)',
      inputSignal: '仅需单摇杆/WASD 控制位移；武器按冷却、朝向或最近目标自动倾泻弹幕。',
      stateTransition: 'Move & Dodge -> AutoTriggerWeapons -> CollectXP -> Pause & DraftUpgrade(1 of 3)',
      resourceFlow: 'Machinations: Time(CD) -> AutoSource(Projectiles) -> Kills -> Pool(XP) -> ExponentialBuild'
    },
    parameters: [
      { key: 'inputChannels', label: '核心输入通道数', range: '仅 1 个 (2D 方向矢量)', reference: 'Vampire Survivors 单手即可玩完 30 分钟全流程' },
      { key: 'upgradeIntervalSec', label: '升级间隔', range: '前期 15–30s / 后期 60–90s', reference: '前 3 分钟高密度升级建立正反馈钩子' }
    ],
    synergies: ['exponential-multiplier-scaling', 'input-rng-draw', 'meta-progression-unlock', 'ai-director-pacing'],
    conflicts: ['parry-deflection', 'commitment-animation'],
    degenerateTrap: '中后期数值成型后若怪物无压迫机制，游戏会退化为“站桩挂机屏幕保护程序”，失去任何操作意义。',
    counterPatch: '引入强制位移目标（限时宝箱/激光圈/精英撞击预警）与《Brotato》式波次间商店深度决策。',
    killCriteria: '第 15 分钟时，玩家完全松开方向键站桩存活时间不得超过 15 秒。',
    lineage: [
      { year: 2019, game: 'Archero 弓箭传说', mutation: '停步自动射击开创移动端单手动作肉鸽浪潮' },
      { year: 2021, game: 'Vampire Survivors', mutation: '彻底取消停步限制+全自动武器进化，引爆全球类幸存者品类' }
    ],
    primarySources: [
      'Luca Galante (poncle) GDC / BAFTA Postmortem on Vampire Survivors Slot-Machine Feedback',
      'Brotato Wave Economy & Risk-Reward Analysis'
    ],
    codeStub: `export function tickAutoWeapon(w: Weapon, dt: number, nearestEnemy: Entity | null) {
  w.timer -= dt;
  if (w.timer <= 0 && nearestEnemy) { fireToward(w, nearestEnemy); w.timer = w.cooldown; }
}`
  },
  {
    id: 'combo-decay-meter',
    name: '连击衰减与评分',
    enName: 'Combo Decay & Style Rank Meter',
    layer: 'L0',
    category: '打击感',
    mda: ['Expression', 'Challenge', 'Sensation'],
    genreDNA: ['Character-Action', 'Arcade', 'Rhythm', 'Roguelike'],
    problemSolved: '连击分数会随时间往下掉，重复同一招加分很少，玩家得不停换招、保持进攻。',
    formalSpec: {
      verb: 'SCORE_VARIETY(move_id) - DECAY(dt)',
      inputSignal: '每次使用不同招式命中提升评分槽；重复同一招式收益急剧递减；停止进攻或受击大幅扣槽。',
      stateTransition: 'D -> C -> B -> A -> S -> SS -> SSS (dynamic BGM layer & reward multiplier)',
      resourceFlow: 'Machinations: VarietyAction -> Source(Style) <-> ContinuousDrain(TimeDecay + HitPenalty)'
    },
    parameters: [
      { key: 'repeatPenalty', label: '复读同一招式衰减', range: '第2次 50% / 第3次 0%', reference: 'DMC5 & ULTRAKILL 均强制切换武器/招式才能升至 SSS' },
      { key: 'decayDelaySec', label: '脱战掉槽延迟', range: '2.5 – 4.5s', reference: '驱动玩家主动用位移拉近下一只怪' }
    ],
    synergies: ['hitstop-cancel-chain', 'push-forward-sustain', 'parry-deflection'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若高评分只给虚荣字母却不挂钩动态音乐、资源掉落或机制强化，中段玩家很快会无视评分系统。',
    counterPatch: '把评分等级绑定动态编曲音轨（DMC5）+ 经验/货币倍率 + ULTRAKILL 式按风格等级降低硬伤害上限。',
    killCriteria: '通关玩家平均使用的不同招式种类占比应 ≥ 角色招式库总数的 60%。',
    lineage: [
      { year: 2001, game: 'Devil May Cry', mutation: '发明 D–SSS 风格评价体系，重塑动作游戏核心目标函数' },
      { year: 2020, game: 'ULTRAKILL', mutation: '引入武器新鲜度(Freshness) + 风格等级抵消血量上限污染' }
    ],
    primarySources: [
      'Hideaki Itsuno GDC 2019《Devil May Cry 5》Style Rank & Dynamic Audio System',
      'ULTRAKILL Wiki: Weapon Freshness Multiplier Formula (1.5x -> 0.0x)'
    ],
    codeStub: `export function calcStyleGain(moveId: string, recentQueue: string[], baseGain: number): number {
  const repeats = recentQueue.filter(id => id === moveId).length;
  return baseGain * Math.max(0, 1 - repeats * 0.45);
}`
  },

  // ===================== L1: SKILL ATOMS & MICRO-LOOPS =====================
  {
    id: 'posture-gauge',
    name: '架势条与处决',
    enName: 'Posture / Stagger Break Dual-Track Health',
    layer: 'L1',
    category: '战斗循环',
    mda: ['Challenge', 'Sensation'],
    genreDNA: ['Action', 'Souls-like', 'JRPG', 'Fighting'],
    problemSolved: '持续压制会累积敌人的架势，打满就能处决，不用把高血量的 Boss 一点点磨死。',
    formalSpec: {
      verb: 'BUILD_POSTURE(dmg) - RECOVER(hp_ratio, idle_t)',
      inputSignal: '进攻与弹反推高敌方架势条；一旦停止压制，架势条会随敌方当前血量百分比快速回落；打满立刻触发处决。',
      stateTransition: 'Combat -> PostureRising -> [Idle? FastDecay : Full -> StaggerBreak -> Deathblow]',
      resourceFlow: 'Machinations: Aggression -> Pool(Posture) <- NegativeFeedback(HP-Scaled Decay)'
    },
    parameters: [
      { key: 'decayByHpCurve', label: '血量决定架势恢复速度', range: '满血 100% 回速 -> 半血 33% 回速', reference: 'Sekiro 关键设计：血条负责拖慢架势恢复，架势条负责终结战斗' },
      { key: 'staggerWindowSec', label: '失衡处决窗', range: '2.0 – 3.5s', reference: '给予清晰红点+低沉音效确认处决机会' }
    ],
    synergies: ['parry-deflection', 'telegraphed-windup', 'push-forward-sustain'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若架势条完全不衰减，玩家可打一刀跑十圈慢慢攒满，重新退化为龟缩磨血。',
    counterPatch: '必须绑定「脱战快速衰减 + 低血量减速」双轨耦合公式，迫使玩家保持贴身高压交互。',
    killCriteria: 'Boss 战中「靠打满架势条处决」占比应 ≥ 65%，且平均单次脱战发呆时长 < 3 秒。',
    lineage: [
      { year: 2009, game: 'Final Fantasy XIII', mutation: 'Chain/Stagger 失衡槽进入主流 JRPG 体系' },
      { year: 2019, game: 'Sekiro', mutation: '和弹反判定绑定，架势的恢复速度随血量变化' }
    ],
    primarySources: [
      'Sekiro Posture Recovery Thresholds (100% HP = 100% regen, <75% = 66%, <50% = 33%, <25% = 0%)',
      'GDC 2020 Analysis of Dual-Meter Combat Pacing'
    ],
    codeStub: `export function postureDecayRate(hpRatio: number, baseDecay: number): number {
  if (hpRatio > 0.75) return baseDecay;
  if (hpRatio > 0.50) return baseDecay * 0.66;
  if (hpRatio > 0.25) return baseDecay * 0.33;
  return 0; // Below 25% HP posture no longer recovers
}`
  },
  {
    id: 'push-forward-sustain',
    name: '处决回血',
    enName: 'Push-Forward Combat Sustain (Glory Kill Loop)',
    layer: 'L1',
    category: '战斗循环',
    mda: ['Sensation', 'Challenge', 'Fantasy'],
    genreDNA: ['FPS', 'Action', 'Roguelike'],
    problemSolved: '残血时回血要靠近敌人处决，越缺血越得往前冲，躲起来回不了血。',
    formalSpec: {
      verb: 'AGGRESS_TO_HEAL(staggered_enemy -> health | ammo | armor)',
      inputSignal: '地图常规血包极少；将敌人打入濒死闪烁后近身处决掉血包，电锯/特定技能处决掉弹药，火焰灼烧掉护甲。',
      stateTransition: 'LowHP/LowAmmo -> ForcedRushIn -> Finisher(iFrames) -> ResourceRefill -> KeepPushing',
      resourceFlow: 'Machinations: LowPool(HP/Ammo) -> Forces Aggression -> EnemyConverter -> RefillPools'
    },
    parameters: [
      { key: 'lowHpDropBoost', label: '残血动态掉血倍率', range: '1.5x – 3.0x (HP < 30%)', reference: 'DOOM 2016/Eternal 在玩家低血时大幅提高处决血包产出' },
      { key: 'finisherIFrames', label: '处决无敌保护', range: '全动画无敌 (0.6–1.1s)', reference: '防止冲进怪堆回血反被秒杀' }
    ],
    synergies: ['posture-gauge', 'combo-decay-meter', 'ai-director-pacing', 'anti-heal-attrition'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若处决动画过长(>1.5s)且不可缩短，高频触发后会割裂战斗流畅度并产生视觉审美疲劳。',
    counterPatch: '把处决时长压在 0.5–0.9 秒内，按切入方向制作 4+ 种变体动画，并提供加速符文选项。',
    killCriteria: '玩家血量低于 35% 后的 5 秒内，朝敌人移动的矢量占比应 > 65%（而非逃离）。',
    lineage: [
      { year: 2016, game: 'DOOM (2016)', mutation: '确立了靠进攻回复血量的做法，后来的射击游戏大量沿用' },
      { year: 2020, game: 'DOOM Eternal', mutation: '把血(处决)/甲(喷火)/弹(电锯)拆成三元资源三角形闭环' },
      { year: 2020, game: 'ULTRAKILL', mutation: '更极端化：近距离喷血直接溅射回血，零动画打断' }
    ],
    primarySources: [
      'GDC 2017 Hugo Martin & Marty Stratton《Embracing Push-Forward Combat in DOOM》',
      'DOOM Eternal Combat Loop Resource Triangle Breakdown'
    ],
    codeStub: `export function gloryKillHealthDrop(playerHpRatio: number): number {
  return playerHpRatio < 0.30 ? 35 : playerHpRatio < 0.60 ? 20 : 10; // Adaptive risk reward
}`
  },
  {
    id: 'rally-regain',
    name: '受击后反击回血',
    enName: 'Rally / Regain Counter-Attack Window',
    layer: 'L1',
    category: '战斗循环',
    mda: ['Sensation', 'Challenge'],
    genreDNA: ['Souls-like', 'Action', 'Fighting'],
    problemSolved: '让玩家挨打后不急着后退喝药，而是马上反击，把刚掉的血抢回来。',
    formalSpec: {
      verb: 'RECOVER_RALLY_POOL(dmg_dealt, window_sec)',
      inputSignal: '受到伤害后，扣除血量变为白色虚血保留 4–5 秒；窗口内反击命中敌人可按比例把虚血转回实血。',
      stateTransition: 'HitTaken -> RallyPoolActive(4.5s) -> [CounterHit? RegainHP : TimeoutDecay]',
      resourceFlow: 'Machinations: DamageTaken -> TemporaryBuffer(RallyHP) -> CounterHitConverter -> RealHP'
    },
    parameters: [
      { key: 'rallyWindowSec', label: '虚血留存窗', range: '3.5 – 5.0s', reference: 'Bloodborne: ~4.5s，且连打倒地尸体仍可回血 0.5s' },
      { key: 'regainCap', label: '最大可抢回比例', range: '70% – 100%', reference: '重武器单刀抢回量远高于轻武器' }
    ],
    synergies: ['stamina-commitment', 'corpse-run-tension', 'iframes-dodge-roll'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若反抢回血量大于敌方 DPS 且霸体过强，玩家会退化成“无脑对撸换血”，无视一切闪避操作。',
    counterPatch: '再次受击时立刻清空上一轮未抢回的虚血池，防止无脑站桩换血。',
    killCriteria: '玩家在受击后 3 秒内选择立刻反击而非后退喝药的比例达到 40%–65%。',
    lineage: [
      { year: 1995, game: 'Vampire Hunter / Tekken Tag', mutation: '格斗游戏红血可恢复机制雏形' },
      { year: 2015, game: 'Bloodborne', mutation: '取消盾牌 + 虚血反抢，重塑魂系进攻侵略性' }
    ],
    primarySources: [
      'Bloodborne Wiki Rally Potential Table per Weapon Move',
      'Hidetaka Miyazaki Interviews on Shifting from Shield to Aggression'
    ],
    codeStub: `export function onTakeDamage(p: Player, dmg: number) {
  p.rallyPool = dmg; // Previous unrecovered rallyPool is overwritten to prevent face-tanking
  p.rallyTimer = 4.5;
  p.hp = Math.max(0, p.hp - dmg);
}`
  },
  {
    id: 'passive-regen',
    name: '脱战自动回血',
    enName: 'Passive Out-of-Combat Regeneration',
    layer: 'L1',
    category: '战斗循环',
    mda: ['Submission', 'Fantasy'],
    genreDNA: ['Shooter', 'Open-World', 'MOBA', 'MMO'],
    problemSolved: '一段时间没受伤就自动回血，不用满地图找血包，每场战斗都能以满状态开始。',
    formalSpec: {
      verb: 'AUTO_RECOVER(no_damage_sec > delay)',
      inputSignal: '连续 N 秒未受伤害后自动高速恢复生命或护盾至上限。',
      stateTransition: 'Damaged -> WaitInCover(4-6s) -> FastRegen -> FullReady',
      resourceFlow: 'Machinations: Time(NoHit) -> FreeSource(HP/Shield) -> Pool(Health)'
    },
    parameters: [
      { key: 'delaySec', label: '脱战触发延迟', range: '4.0 – 7.0s', reference: 'Halo CE 护盾: 5s | Call of Duty 呼吸回血: ~4.5s' },
      { key: 'hybridSplit', label: '护盾+实血混合比', range: '50% 可再生护盾 + 50% 永久耗损血', reference: 'Halo CE / Borderlands：回血快，紧张感也还在' }
    ],
    synergies: ['ai-director-pacing', 'objective-zone-control'],
    conflicts: ['attrition-checkpoint', 'corpse-run-tension', 'pvp-zero-sum-duel', 'role-trinity-synergy'],
    degenerateTrap: '极易诱发“缩墙角呼吸回血”龟缩最优解，并让长期资源管理与治疗道具彻底失效。',
    counterPatch: '采用 Halo 混合模式（仅护盾自动恢复，底血需搜集）或叠加区域毒圈/限时推进目标。',
    killCriteria: '单场交火中玩家躲在掩体后纯等回血的时间占比不得超过总交战时长的 20%。',
    lineage: [
      { year: 2001, game: 'Halo: Combat Evolved', mutation: '能量护盾再生 + 底层血包双层架构改变全球射击游戏史' },
      { year: 2005, game: 'Call of Duty 2', mutation: '完全取消血包改为纯呼吸回血，催生掩体射击时代' }
    ],
    primarySources: [
      'Bungie Jaime Griesemer《Halo Combat Design》Interviews',
      'GDC Postmortems on Regenerating Health vs Medkits'
    ],
    codeStub: `export function tickShieldRegen(p: Player, dt: number) {
  p.sinceLastHit += dt;
  if (p.sinceLastHit >= 5.0) p.shield = Math.min(p.maxShield, p.shield + p.maxShield * 0.4 * dt);
}`
  },
  {
    id: 'chemistry-state-engine',
    name: '元素与材质反应',
    enName: 'Systemic Chemistry & Material State Engine',
    layer: 'L1',
    category: '系统交互',
    mda: ['Discovery', 'Expression'],
    genreDNA: ['Immersive-Sim', 'Open-World', 'Sandbox', 'Roguelike'],
    problemSolved: '材质和元素之间按统一的规则互相反应，解法由玩家组合出来，不是脚本写死的。',
    formalSpec: {
      verb: 'REACT(element_A, material_B, physics_state)',
      inputSignal: '万物挂载统一材质标签(木/金属/水/油/冰)与元素状态(火/电/风/湿)，由全局规则矩阵自动结算传导、燃烧、上升气流与连锁爆炸。',
      stateTransition: 'Material(Wood)+Element(Fire) -> Burning -> Updraft(Wind) -> GliderLift',
      resourceFlow: 'Machinations: N Elements × M Materials = N×M Emergent Converters'
    },
    parameters: [
      { key: 'matrixSize', label: '元素 × 材质规则矩阵规模', range: '4–6 元素 × 5–8 材质', reference: 'Zelda BOTW: 火/水/电/冰/风 × 木/金/水/草/冰' },
      { key: 'propagationRadius', label: '连锁传导半径与上限', range: '限制递归深度防性能雪崩', reference: 'Divinity OS2 地形表面覆盖优先级队列' }
    ],
    synergies: ['sandbox-emergent-affordance', 'elemental-gauge-reaction', 'knowledge-gate-metroidbrainia'],
    conflicts: [],
    degenerateTrap: '若规则不具备现实直觉一致性（比如木箭能烧但木门烧不动），玩家会瞬间丧失探索信任；若无限连锁易引发帧率崩盘。',
    counterPatch: '严格遵守“乘法直觉法则”（所有同类材质必须响应同类元素）并对每帧连锁事件设传播上限与视觉清晰度分级。',
    killCriteria: '给 20 名玩家同一个营地关卡，独立产出的有效通关策略种数应 ≥ 5 种。',
    lineage: [
      { year: 2000, game: 'Deus Ex', mutation: '沉浸模拟开创系统化交互多解法范式' },
      { year: 2017, game: 'The Legend of Zelda: Breath of the Wild', mutation: 'GDC 公开「化学引擎 + 物理引擎」双轨乘法设计震撼业界' },
      { year: 2019, game: 'Noita', mutation: '把化学反应用到逐个像素的物理模拟上' }
    ],
    primarySources: [
      'GDC 2017 Fujibayashi / Takizawa / Dohta《Breaking Conventions with The Legend of Zelda: Breath of the Wild》',
      'GDC 2019 Petri Purho《Exploring the Tech and Design of Noita》'
    ],
    codeStub: `const CHEMISTRY_RULES: Record<string, Record<string, string>> = {
  FIRE:  { WOOD: 'IGNITE_UPDRAFT', OIL: 'EXPLODE_RADIUS_4', ICE: 'MELT_TO_WATER' },
  SHOCK: { WATER: 'AOE_CONDUCT_STUN', METAL: 'ARC_CHAIN_LIGHTNING' }
};
export const resolveReaction = (el: string, mat: string) => CHEMISTRY_RULES[el]?.[mat] ?? 'NONE';`
  },
  {
    id: 'part-break-stagger',
    name: '部位破坏',
    enName: 'Targeted Part-Break & Functional Crippling',
    layer: 'L1',
    category: '系统交互',
    mda: ['Challenge', 'Discovery', 'Fantasy'],
    genreDNA: ['Monster-Hunter', 'Action-RPG', 'Tactical', 'Mech'],
    problemSolved: 'Boss 的部位可以单独打坏，打坏以后它的招式会变弱，不再只是一根大血条。',
    formalSpec: {
      verb: 'DAMAGE_SUBPART(part_id) -> BREAK_AND_CRIPPLE(enemy_moveset)',
      inputSignal: '敌人按头部/尾部/翅膀/护甲独立计算肉质倍率与破坏阈值；打爆部位立刻触发大硬直、改变招式范围并产出专属素材。',
      stateTransition: 'PartIntact -> ThresholdReached -> VisualSever + BigStagger + MoveNerf + BonusLoot',
      resourceFlow: 'Machinations: PrecisionTargeting -> Converter(PartBreak) -> TacticalAdvantage + RareResource'
    },
    parameters: [
      { key: 'hitzoneMultiplier', label: '肉质伤害差异倍率', range: '0.2x (弹刀硬甲) – 1.8x (弱点)', reference: 'Monster Hunter 肉质表直接引导玩家主动抢占危险弱点身位' },
      { key: 'mechanicalPayoff', label: '破坏后机制削弱', range: '断尾缩减扫尾判定 40% / 破翼取消起飞', reference: 'Horizon Zero Dawn 拆下机器炮台反手捡起射击' }
    ],
    synergies: ['commitment-animation', 'hitstop-cancel-chain', 'deterministic-crafting-converter'],
    conflicts: [],
    degenerateTrap: '如果打非弱点全部无脑刮痧且弱点永远够不着（如一直浮空），会给近战武器造成极大折磨。',
    counterPatch: '设计“打脚倒地 → 倒地露头输出”的部位连锁链（修脚倒地 loop），给所有武器留出主动制造窗口的手段。',
    killCriteria: '玩家在 Boss 战中有明确靶向攻击特定部位的命中占比应 > 60%，且部位破坏后明显改变后半场打法。',
    lineage: [
      { year: 2004, game: 'Monster Hunter', mutation: '断尾破头改变攻击判定并挂钩锻造掉落，开创狩猎共斗支柱' },
      { year: 2008, game: 'Dead Space', mutation: '战术断肢取代传统爆头，把部位破坏做成恐怖射击核心' },
      { year: 2017, game: 'Horizon Zero Dawn', mutation: '把破坏拆下的重武器转化为玩家可拾取武器' }
    ],
    primarySources: [
      'Capcom Monster Hunter Hitzone & Part-Break Threshold Tables (Kiranico)',
      'GDC 2009 Dead Space Strategic Dismemberment Design Talk'
    ],
    codeStub: `export function hitPart(boss: Boss, partId: string, rawDmg: number) {
  const part = boss.parts[partId];
  const dmg = rawDmg * part.hitzoneMult;
  boss.hp -= dmg; part.breakAccum += dmg;
  if (!part.broken && part.breakAccum >= part.threshold) { part.broken = true; boss.disableMoves(part.linkedMoves); }
}`
  },
  {
    id: 'elemental-gauge-reaction',
    name: '元素附着与反应',
    enName: 'Elemental Gauge Theory & Reaction Triggers',
    layer: 'L1',
    category: '系统交互',
    mda: ['Discovery', 'Expression', 'Challenge'],
    genreDNA: ['Action-RPG', 'Gacha-RPG', 'Strategy', 'Roguelike'],
    problemSolved: '先手给敌人挂元素，后手用另一种元素触发反应，队伍因此需要搭配。',
    formalSpec: {
      verb: 'APPLY_GAUGE(elem, units) -> TRIGGER_REACTION(aura, trigger)',
      inputSignal: '先手角色给敌人挂上带时间衰减的元素量(Aura，如 1U/2U)；后手角色以特定元素触发增幅(2x/1.5x)、剧变或控制反应，并按系数消耗底层元素量。',
      stateTransition: 'NoAura -> Aura(Hydro, 2U) + Trigger(Pyro, 1U) -> Vaporize(1.5x, consumes 0.5U, Aura persists!)',
      resourceFlow: 'Machinations: CharA(AuraSource) + CharB(Trigger) -> MultiplicativeConverter(Reaction)'
    },
    parameters: [
      { key: 'icdRule', label: '内置附着冷却 (ICD)', range: '2.5s 或每 3 段命中附着 1 次', reference: '原神标准 ICD 防止高频多段技能无限触发反应失控' },
      { key: 'consumptionRatio', label: '克制消耗系数', range: '强克制 2.0x / 弱克制 0.5x', reference: '精准控制挂水/挂火谁做底、谁做触发的配队经济学' }
    ],
    synergies: ['exponential-multiplier-scaling', 'chemistry-state-engine', 'tactical-time-dilation', 'role-trinity-synergy'],
    conflicts: [],
    degenerateTrap: '隐藏 ICD 和复杂衰减公式若完全不给游戏内反馈，普通玩家完全看不懂配队原理，只能盲抄攻略。',
    counterPatch: '用直观的敌方头顶元素图标闪烁频次表现剩余附着量，并在教学关卡设置反应伤害大字视觉区分。',
    killCriteria: '4 人配队协同输出相较 4 个孤立单体输出均值应有 1.6x–2.8x 的策略增幅（高协同但不致完全锁死单一阵容）。',
    lineage: [
      { year: 2010, game: 'Magicka', mutation: '8 元素实时队列组合施法开创动作元素合成流派' },
      { year: 2020, game: 'Genshin Impact', mutation: '严谨元素量理论(Gauge Theory)+ICD+换人切轴，支撑超长线角色池差异化设计' }
    ],
    primarySources: [
      'KeqingMains Theorycrafting Library: Elemental Gauge Theory (1U/2U/4U Decay & ICD Math)',
      'GDC / Mihoyo Combat Design Insights on Team Rotation Architecture'
    ],
    codeStub: `export function applyElement(target: AuraState, triggerEl: string, units: number) {
  if (target.aura === 'HYDRO' && triggerEl === 'PYRO') {
    target.units -= units * 0.5; // Reverse Vaporize preserves Hydro aura for next hit
    return { reaction: 'VAPORIZE', multiplier: 1.5 };
  }
  target.aura = triggerEl; target.units = units; return { reaction: 'APPLY', multiplier: 1.0 };
}`
  },
  {
    id: 'anti-heal-attrition',
    name: '治疗衰减与禁疗',
    enName: 'Anti-Heal / Healing Dampening Pressure',
    layer: 'L1',
    category: '战斗循环',
    mda: ['Challenge'],
    genreDNA: ['MOBA', 'Hero-Shooter', 'Arena-PvP', 'MMO-PvP'],
    problemSolved: '给治疗设上限或衰减，避免回血比伤害还快、谁都打不死谁。',
    formalSpec: {
      verb: 'DAMPEN_HEAL(base_heal * (1 - wound_pct - overtime_dampen))',
      inputSignal: '受击施加短暂重伤 Debuff(-20%至-40%受治疗量)，或随竞技场时间推移全局递减所有治疗效果。',
      stateTransition: 'NormalHeal(100%) -> CombatHit -> GrievousWounds(60-80%) -> [Overtime? Dampening -> 20%]',
      resourceFlow: 'Machinations: CombatPressure -> NegativeValve(Dampening) -> Caps Heal/s < BurstDPS'
    },
    parameters: [
      { key: 'combatAntiHeal', label: '战斗受击减疗幅度', range: '20% – 40% (持续 2–3s)', reference: 'Overwatch 2 S9 DPS 被动 -20% 治疗 | LoL 重伤 -40%' },
      { key: 'overtimeDampen', label: '超时全局衰减斜率', range: '每 15s 全局减疗 +10%', reference: 'WoW Arena Dampening 彻底消灭无限耗蓝局' }
    ],
    synergies: ['role-trinity-synergy', 'pvp-zero-sum-duel', 'objective-zone-control', 'push-forward-sustain'],
    conflicts: [],
    degenerateTrap: '减疗数值若直接给到 80%–100%，会直接摧毁治疗职业的玩家成就感，引发辅助位匹配荒。',
    counterPatch: '把减疗做成「可反制窗口」（如躲掩体 2 秒清除重伤，迫使队友通过走位与掩体配合治疗，而非站着硬奶）。',
    killCriteria: '竞技对战中平均击杀时间(TTK)被稳定控制在目标带宽内，纯回复阵容胜率不超过 53%。',
    lineage: [
      { year: 2013, game: 'World of Warcraft Arena', mutation: '引入全局随时间递增的 Dampening 终结 45 分钟奶妈耗局' },
      { year: 2024, game: 'Overwatch 2 Season 9', mutation: '为全输出位赋予 20% 命中减疗被动，修复长期治疗膨胀顽疾' }
    ],
    primarySources: [
      'Blizzard Overwatch 2 Season 9 Patch Design Rationale (DPS Passive -20% Healing)',
      'Riot Games Systemic Healing & Grievous Wounds Engineering Blog'
    ],
    codeStub: `export function effectiveHeal(rawHeal: number, wounded: boolean, overtimeSec: number): number {
  const woundMult = wounded ? 0.8 : 1.0;
  const dampenMult = Math.max(0.2, 1 - Math.floor(overtimeSec / 15) * 0.1);
  return rawHeal * woundMult * dampenMult;
}`
  },
  {
    id: 'turn-based-phase-split',
    name: '回合制与行动顺序',
    enName: 'Turn-Based Phase Split & Initiative Timeline',
    layer: 'L1',
    category: '决策结构',
    mda: ['Challenge', 'Discovery', 'Expression'],
    genreDNA: ['Tactics', 'Deckbuilder', 'JRPG', '4X-Strategy'],
    problemSolved: '回合制下去掉了反应速度这个变量，玩家可以慢慢想。',
    formalSpec: {
      verb: 'PHASE_LOOP(Upkeep -> PlayerDecision -> Resolution -> EnemyTurn)',
      inputSignal: '时间轴在玩家决策阶段完全静止；支持行动条插队(CTB/速度轴)或交替激活(Into the Breach / Baldur’s Gate 3)。',
      stateTransition: 'Draw/APRefill -> PlayerPlan(InfiniteTime) -> CommitAction -> EnemyResolve',
      resourceFlow: 'Machinations: TurnStart -> FixedBudget(AP/Mana) -> OptimalAllocation -> NextTurn'
    },
    parameters: [
      { key: 'actionEconomy', label: '每回合决策动作数', range: '2 – 5 个高含金量决策', reference: 'Slay the Spire 3 费 ≈ 出 2–4 张牌；过多动作易致分析瘫痪' },
      { key: 'initiativeType', label: '先手机制', range: '全队交替 vs 速度行动条(CTB/ATB)', reference: '崩坏星穹铁道/FFX 行动值(AV = 10000/Speed)创造拉条/推条深层维度' }
    ],
    synergies: ['deckbuilding-cycle', 'visible-enemy-intent', 'deterministic-preview', 'input-rng-draw'],
    conflicts: [],
    degenerateTrap: '若每回合大量低价值微操（如 20 个单位逐个点移动），会迅速拖慢节奏诱发疲劳（后期 4X 游戏通病）。',
    counterPatch: '严控可控单位上限(3–4 单位)、提供一键预演预览与撤销上一步移动(Undo Move)机制。',
    killCriteria: '单回合中“有实质分支权衡的决策”占比应 > 75%，无意义机械确认点击率 < 15%。',
    lineage: [
      { year: 1994, game: 'X-COM: UFO Defense', mutation: '时间单位(TU)+警戒射击(Overwatch)奠定现代战棋基础' },
      { year: 2001, game: 'Final Fantasy X', mutation: '公开行动顺序条(CTB)让延迟/加速技能具备清晰可读规划性' },
      { year: 2018, game: 'Into the Breach', mutation: '每局仅 5 回合×3 机甲，打造极高密度零废话回合制典范' }
    ],
    primarySources: [
      'Keith Burgun《Clockwork Game Design》(Turn-Based Decision Density)',
      'FFX CTB Action-Value Formula (AV = Base / Speed)'
    ],
    codeStub: `export function advanceTimeline(units: CombatUnit[]): CombatUnit {
  const minAV = Math.min(...units.map(u => u.actionValue));
  units.forEach(u => u.actionValue -= minAV);
  const actor = units.find(u => u.actionValue <= 0)!;
  actor.actionValue = 10000 / actor.speed;
  return actor;
}`
  },
  {
    id: 'rule-as-object-logic',
    name: '规则可改写',
    enName: 'Rules-as-Objects Meta-Logic Manipulation',
    layer: 'L1',
    category: '决策结构',
    mda: ['Discovery', 'Expression'],
    genreDNA: ['Puzzle', 'Experimental', 'Roguelike-Puzzle'],
    problemSolved: '规则本身是关卡里的方块，玩家推动方块就能改写规则。',
    formalSpec: {
      verb: 'PARSE_WORLD_SENTENCES(SUBJECT + IS + PROPERTY)',
      inputSignal: '关卡内的文字方块构成实时生效的引擎规则（如 WALL IS STOP、BABA IS YOU）；推动一个方块即可重写物理法则。',
      stateTransition: 'PushWordBlock -> RecompileRuleAST -> InstantWorldBehaviorShift -> EurekaSolution',
      resourceFlow: 'Machinations: SpatialAction -> MetaRuleMutation -> NonLinearSolutionSpace'
    },
    parameters: [
      { key: 'ruleGrammar', label: '语法词类上限', range: '名词 + 连词(IS/HAS/AND) + 属性', reference: 'Baba Is You 用极简主系表语法支撑 200+ 烧脑关卡' },
      { key: 'undoDepth', label: '无限步撤销栈', range: '必须支持 100% 状态快照回退', reference: '消除实验挫败，鼓励大胆测试疯狂组合' }
    ],
    synergies: ['turn-based-phase-split', 'knowledge-gate-metroidbrainia', 'deterministic-preview'],
    conflicts: ['parry-deflection', 'commitment-animation'],
    degenerateTrap: '规则交互组合爆炸极易产生“逃课解(Unintended Cheese)”或死锁；同时高抽象逻辑会挡住非硬核解谜人群。',
    counterPatch: '用自动化 SAT/BFS 求解器扫描关卡是否存在一步通关漏洞，并通过「单关仅引入 1 个新词汇」控制学习曲线。',
    killCriteria: '玩家产生“啊哈时刻(Aha! Moment)”后的通关执行步数应短小精悍（验证思路正确而非繁琐体力活）。',
    lineage: [
      { year: 2019, game: 'Baba Is You', mutation: 'Game Jam 冠军作品，成为“规则即实体”元谜题品类代名词' },
      { year: 2022, game: 'Patrick’s Parabox', mutation: '把“空间包含自身(递归盒子)”做成可推拉规则对象' }
    ],
    primarySources: [
      'Arvi Teikari (Hempuli) GDC 2020《Reading the Rules of Baba Is You》',
      'Nordic Game Jam 2017 Original Prototype Postmortem'
    ],
    codeStub: `// Live Rule Compiler: parses grid triplets [NOUN, 'IS', PROP] every step
export function compileRules(grid: Token[][]): Map<string, Set<string>> {
  const rules = new Map<string, Set<string>>();
  for (const [subj, verb, prop] of scanHorizontalAndVerticalTriplets(grid)) {
    if (verb === 'IS') (rules.get(subj) ?? rules.set(subj, new Set()).get(subj)!).add(prop);
  }
  return rules;
}`
  },
  {
    id: 'cognitive-rule-escalation',
    name: '规则逐日叠加',
    enName: 'Cognitive Rule Escalation & Bureaucratic Tension',
    layer: 'L1',
    category: '决策结构',
    mda: ['Challenge', 'Narrative'],
    genreDNA: ['Simulation', 'Puzzle', 'Narrative', 'Time-Management'],
    problemSolved: '规则一天比一天多，时间又紧，查证件本身变成了游戏的压力来源。',
    formalSpec: {
      verb: 'VERIFY_ARTIFACT(doc_fields, active_rules[], timer)',
      inputSignal: '每天新增 1–2 条互斥或繁琐的审查细则；玩家需在有限桌面空间与倒计时内交叉比对多份证件，出错扣薪。',
      stateTransition: 'NewDayRuleAdded -> InspectDocs -> [Error? CitationFine : Paycheck] -> FamilySurvivalBill',
      resourceFlow: 'Machinations: DailyRuleCount↑ -> CognitiveLoad↑ -> ErrorRate↑ -> MoralDilemma(Bribe vs Duty)'
    },
    parameters: [
      { key: 'ruleAddRate', label: '规则递增频率', range: '+1 条核心规则 / 关卡日', reference: 'Papers, Please 31 天从 1 条核查滚雪球至 9 种证件联动' },
      { key: 'timePressure', label: '计件经济倒逼', range: '每审 1 人 +$5，家庭日支出固定', reference: '把“为了养家追求速度”与“为了不罚款追求精准”做成死结冲突' }
    ],
    synergies: ['turn-based-phase-split', 'stress-affliction-spiral', 'asymmetric-social-deduction'],
    conflicts: ['parry-deflection', 'iframes-dodge-roll'],
    degenerateTrap: '如果缺乏道德抉择或叙事爆点，纯核对文字会退化为枯燥的“上班打零工”。',
    counterPatch: '必须嵌入「规则与良知的正面冲突」（比如证件过期却哀求逃命的夫妻）让机制张力升华为伦理戏剧。',
    killCriteria: '第 10 天后玩家的“失误率”稳定在 10%–25%，且面对道德贿赂事件时选择分化率接近 50/50。',
    lineage: [
      { year: 2013, game: 'Papers, Please', mutation: 'Lucas Pope 开创“官僚审查即核心玩法+反乌托邦叙事”奇迹' },
      { year: 2016, game: 'Overcooked', mutation: '把规则叠加与空间拥堵带入多人合作高压喜剧' }
    ],
    primarySources: [
      'Lucas Pope《Papers, Please》DevLog (TIGSource 2012–2013 Primary Archive)',
      'GDC 2014 Microtalk on UI Space as Cognitive Budget'
    ],
    codeStub: `export function auditDiscrepancy(docA: Record<string, string>, docB: Record<string, string>, rules: Rule[]) {
  return rules.filter(r => !r.validate(docA, docB)).map(r => r.code);
}`
  }
];
