// L4: Spatial & Pacing Topology (10) + L5: Meta-Loops, Social & Live Ops (10) = 20 Mechanics

export const MECHANICS_L4_L5 = [
  // ===================== L4: SPATIAL & PACING TOPOLOGY =====================
  {
    id: 'ability-gate-metroidvania',
    name: '能力门控与捷径',
    enName: 'Ability-Gated Metroidvania Topology',
    layer: 'L4',
    category: '关卡结构',
    mda: ['Discovery', 'Challenge', 'Expression'],
    genreDNA: ['Metroidvania', 'Action-Adventure', 'Souls-like'],
    problemSolved: '新能力同时是钥匙：先让玩家看见去不了的地方，拿到能力后再回来。',
    formalSpec: {
      verb: 'UNLOCK_EDGE(Ability_k) => OPEN_BACKTRACK_SHORTCUT(Zone_A <-> Zone_B)',
      inputSignal: '将新位移/战斗能力（二段跳/冲刺/爬墙）直接兼作“钥匙”，同时改变移动手感、战斗连段与地图连通图。',
      stateTransition: 'ObserveLock -> ExploreBranch -> AcquireAbility -> BacktrackWithNewPower -> LoopShortcutOpen',
      resourceFlow: 'Machinations: SpatialGraph(DAG with Cycles) + AbilityKeys -> Layered World Revelation'
    },
    parameters: [
      { key: 'gatePreviewDistance', label: '锁孔提前曝光距', range: '拿到能力前 15–45 分钟提前路过锁孔', reference: 'Super Metroid / Hollow Knight 制造强烈好奇心悬念' },
      { key: 'fastTravelUnlock', label: '传送点密度', range: '每大区 1–2 个站点，防后期无聊跑图', reference: 'Hollow Knight 鹿角虫车站保持探索与便捷平衡' }
    ],
    synergies: ['coyote-input-buffer', 'knowledge-gate-metroidbrainia', 'attrition-checkpoint', 'corpse-run-tension'],
    conflicts: [],
    degenerateTrap: '若地图缺少视觉地标区分、且没有“自定义地图标记”，玩家拿到新能力后根本想不起 3 小时前哪个房间有高台。',
    counterPatch: '给每个区域赋予鲜明色温/建筑剪影 + 自动记录未探明出口 + 像《波斯王子：失落的王冠》支持一键截屏钉在地图上。',
    killCriteria: '玩家在获得核心新能力后的 5 分钟内，能不靠攻略自主定位至少 1 处之前路过的可解锁支线。',
    lineage: [
      { year: 1994, game: 'Super Metroid', mutation: '无文字垂直引导+隐藏高级技巧跳关(Sequence Break)，树立品类丰碑' },
      { year: 2011, game: 'Dark Souls', mutation: '把类银河城垂直捷径电梯环网搬入 3D 立体空间（传火祭祀场）' },
      { year: 2017, game: 'Hollow Knight', mutation: '十字路口多重非线性路径，打破单线锁钥顺序' }
    ],
    primarySources: [
      'Joris Dormans《Adventures in Level Design: Generating Missions and Spaces》(Cyclic Graph Theory)',
      'GMTK《Boss Keys》Series: Metroidvania Dependency Graph Analysis'
    ],
    codeStub: `export function getReachableRooms(graph: Edge[], start: string, abilities: Set<string>): Set<string> {
  const visited = new Set([start]), q = [start];
  while (q.length) {
    const cur = q.shift()!;
    for (const e of graph) if (e.from === cur && (!e.req || abilities.has(e.req)) && !visited.has(e.to)) {
      visited.add(e.to); q.push(e.to);
    }
  }
  return visited;
}`
  },
  {
    id: 'kishotenketsu-level-arc',
    name: '起承转合的关卡节奏',
    enName: 'Kishōtenketsu 4-Beat Level Grammar',
    layer: 'L4',
    category: '教学与节奏',
    mda: ['Discovery', 'Challenge', 'Sensation'],
    genreDNA: ['Platformer', 'Puzzle', 'Action-Adventure'],
    problemSolved: '不弹文字教程，在几分钟的一关里按“安全引入、组合、反转、收尾”的顺序教会玩家。',
    formalSpec: {
      verb: 'BEAT_SEQUENCE(IntroSafe -> DevelopRisk -> TwistCombine -> ConclusionCelebration)',
      inputSignal: '起（安全地试错）→ 承（加风险、变节奏）→ 转（和另一个机制组合出新情况）→ 合（收尾）。',
      stateTransition: 'SafeRoom -> EscalatedTest -> SurprisingTwist -> MasteryFinale',
      resourceFlow: 'Machinations: SkillAtomIntro -> MasteryRamp -> CreativeTwist -> IntrinsicJoy'
    },
    parameters: [
      { key: 'safeIntroDeaths', label: '“起”段容错率', range: '失败零死亡或 0 秒原地复活', reference: 'Nintendo EPD Super Mario 3D World：关卡常用的四段结构' }
    ],
    synergies: ['coyote-input-buffer', 'momentum-portal-conservation', 'ability-gate-metroidvania'],
    conflicts: [],
    degenerateTrap: '如果关卡只重复同一个机关 10 次而缺乏“转(Twist)”，玩家第 2 分钟就会陷入审美疲劳。',
    counterPatch: '每关只围绕 1 个核心新机制展开，但在第 3 段强制把该机制和另一基础规则做一次惊喜反转。',
    killCriteria: '关闭所有 UI 教程弹窗后，90% 以上新手仍能在 60 秒内自主学会“起”段机制并通过“承”段考验。',
    lineage: [
      { year: 1985, game: 'Super Mario Bros. World 1-1', mutation: '宫本茂用单屏构图完成史上最伟大无文字教学' },
      { year: 2013, game: 'Super Mario 3D World', mutation: '林田宏一公开“起承转合”四步关卡设计方法论，轰动全球业界' }
    ],
    primarySources: [
      'GDC 2012 Koichi Hayashida《Thinking in 3D: Kishōtenketsu Level Design in Super Mario》',
      'GMTK《Super Mario 3D World’s 4 Step Level Design》'
    ],
    codeStub: `export const LEVEL_BEATS = ['KI_SAFE_INTRO', 'SHO_ESCALATE', 'TEN_TWIST_COMBO', 'KETSU_FINALE'] as const;`
  },
  {
    id: 'shrinking-zone',
    name: '缩圈',
    enName: 'Shrinking Safe-Zone Spatial Convergence',
    layer: 'L4',
    category: '节奏控制',
    mda: ['Challenge', 'Sensation', 'Fellowship'],
    genreDNA: ['Battle-Royale', 'Extraction', 'Arena-PvP'],
    problemSolved: '可活动范围不断缩小，分散的玩家被逼到一起，对局一定会打起来。',
    formalSpec: {
      verb: 'SHRINK_RADIUS(R_t -> R_next) + DAMAGE_OUTSIDE(zone_phase)',
      inputSignal: '随时间递增的边界伤害圆圈逐步向随机圆心收缩，把分散在数十平方公里的百名玩家压进最终 50 米决赛圈。',
      stateTransition: 'LootPhase(LowDensity) -> RotationPinch -> MidCircleSkirmish -> FinalCircleShowdown',
      resourceFlow: 'Machinations: Time -> ShrinkingPlayableArea -> ForcedPlayerCollisionDensity↑'
    },
    parameters: [
      { key: 'circleDamageRamp', label: '毒圈阶段伤害递增', range: '1圈 0.4%/s → 5圈 3%/s → 终圈 10%/s', reference: 'PUBG / Apex 后期绝对禁止在圈外苟活打药' },
      { key: 'centerBias', label: '圈心偏移随机性', range: '制造跑毒转点博弈，打破固定守点最优解', reference: '强迫先占优势点位的队伍也可能被迫转移' }
    ],
    synergies: ['extraction-wipe', 'fog-of-war-vision', 'pvp-zero-sum-duel', 'anti-heal-attrition'],
    conflicts: [],
    degenerateTrap: '如果最终圈刷在绝壁/水面，或者前期跑毒时间短到只能全程马拉松，玩家会因“被天命圈劝退”感到极度挫败。',
    counterPatch: '给安全区圆心设地形白名单 + 提前预告下一圈扫描道具(Apex 侦察信标) + 载具/滑索机动补偿。',
    killCriteria: '单局时长方差控制在 ±15% 以内，决赛圈(前 5 队)交战密度达到开局 10 倍以上。',
    lineage: [
      { year: 2017, game: 'PUBG 绝地求生', mutation: '把大逃杀缩圈机制推向全球亿级现象' },
      { year: 2019, game: 'Apex Legends', mutation: '引入侦察信标提前读圈与英雄位移，把缩圈与快节奏小队博弈融合' }
    ],
    primarySources: [
      'PUBG Bluezone Phase Timing & DPS Table',
      'GDC 2018 Brendan Greene《Designing Battle Royale》'
    ],
    codeStub: `export function outsideZoneDps(pos: Vec2, center: Vec2, radius: number, phase: number): number {
  const dist = Math.hypot(pos.x - center.x, pos.y - center.y);
  return dist > radius ? [0.4, 0.8, 1.5, 3.0, 7.0, 11.0][Math.min(5, phase)] : 0;
}`
  },
  {
    id: 'oxygen-depth-tether',
    name: '氧气与深度',
    enName: 'Oxygen / Fuel Depth Tether Tension',
    layer: 'L4',
    category: '节奏控制',
    mda: ['Discovery', 'Sensation', 'Challenge'],
    genreDNA: ['Survival', 'Exploration', 'Roguelike', 'Horror'],
    problemSolved: '用一个只减不增的计时器，把“再往深处探一点拿宝藏”和“马上回头保命”绑在一起。',
    formalSpec: {
      verb: 'DIVE_DEEP(depth) => DRAIN_RATE(depth)↑; MUST_RETURN_BEFORE(O2 == 0)',
      inputSignal: '离开安全锚点（水面/潜艇/营火）后持续消耗氧气或火把；越深收益越丰厚且返航所需预留时间越长。',
      stateTransition: 'SafeAnchor -> PushDeeper(Greed) -> HalfTankWarning -> EmergencyAscent -> BreathRelief',
      resourceFlow: 'Machinations: DistanceFromHome -> AsymmetricDrain -> PushYourLuck Tension'
    },
    parameters: [
      { key: 'depthPressureCurve', label: '深度消耗加速曲线', range: '浅层 1x / 100m 1.5x / 200m+ 2.5x', reference: 'Subnautica 随水深增大耗氧倍增，倒逼升级载具与氧气瓶' },
      { key: 'audioHeartbeat', label: '30秒警报听觉锚点', range: '语音提示 "30 Seconds" + 低沉窒息滤镜', reference: '把剩余资源转化为强烈生理紧张体验' }
    ],
    synergies: ['extraction-wipe', 'deterministic-crafting-converter', 'ability-gate-metroidvania'],
    conflicts: ['passive-regen'],
    degenerateTrap: '如果往返安全点毫无变化且耗时 5 分钟，就会沦为极其折磨人的“往返跑腿模拟器”。',
    counterPatch: '让装备升级不断前移你的“移动安全锚点”（如《深海迷航》先做海蛾号、再造独眼巨人号移动基地），拓展探索半径。',
    killCriteria: '玩家在氧气剩余 < 15% 时惊险脱险的“擦边球体验”每小时至少出现 2 次。',
    lineage: [
      { year: 2018, game: 'Subnautica 深海迷航', mutation: '把氧气、水深和载具耐压深度做成不带战斗的恐怖探索' },
      { year: 2023, game: 'Dave the Diver 潜水员戴夫', mutation: '用“氧气即血条 + 负重减速”打造轻松上头的深海捕鱼撤离环' }
    ],
    primarySources: [
      'Unknown Worlds Subnautica Depth Efficiency & Crush-Depth Progression Curves',
      'GDC 2019 Jonas Boetel on Environmental Tension Without Combat'
    ],
    codeStub: `export function oxygenDrainPerSec(depthMeters: number): number {
  return depthMeters > 200 ? 3.0 : depthMeters > 100 ? 1.8 : 1.0;
}`
  },
  {
    id: 'attrition-checkpoint',
    name: '检查点与敌人复活',
    enName: 'Bonfire Attrition & World-Reset Tradeoff',
    layer: 'L4',
    category: '节奏控制',
    mda: ['Challenge', 'Discovery'],
    genreDNA: ['Souls-like', 'Metroidvania', 'Dungeon-Crawler'],
    problemSolved: '在检查点休息会回满状态，但敌人也会全部复活，玩家要决定走多远再休息。',
    formalSpec: {
      verb: 'REST_AT_CHECKPOINT() => REFILL_ESTUS + RESPAWN_ALL_ENEMIES',
      inputSignal: '玩家携带有限恢复药瓶(如 5–10 瓶)推进长箱庭；每次休整补满药瓶但重置路上所有怪物，开启捷径是真正永久存档。',
      stateTransition: 'PushForward(FlasksDwindling) -> [FindShortcut? PermanentRelief : RestAndRespawn]',
      resourceFlow: 'Machinations: FiniteFlaskPool -> LevelAttrition -> CheckpointReset(Cost = Respawn)'
    },
    parameters: [
      { key: 'estusCount', label: '阶段药瓶配额', range: '5 瓶(开荒) → 12–14 瓶(后期)', reference: '确保玩家单趟探索最多容忍 5–8 次中度失误' },
      { key: 'runbackTime', label: '坐火到 Boss 门跑图耗时', range: '≤ 15 秒（较新的游戏）', reference: 'Elden Ring 玛莉卡楔石大幅砍掉恶魂/黑魂1 的 2 分钟枯燥跑尸' }
    ],
    synergies: ['corpse-run-tension', 'ability-gate-metroidvania', 'stamina-commitment'],
    conflicts: ['passive-regen'],
    degenerateTrap: '若 Boss 门前跑尸时间长达 2 分钟且路上满是必打杂兵，会把挑战 Boss 的兴奋磨灭成纯粹垃圾时间。',
    counterPatch: '把“长消耗战”留给大箱庭探索（靠开单向门捷径奖励），但在 Boss 门前直接放置复活楔石实现 5 秒零摩擦重开。',
    killCriteria: '玩家空血瓶却强行推进终于踢开单向捷径门时的心率/情绪释放峰值显著高于普通宝箱。',
    lineage: [
      { year: 2011, game: 'Dark Souls', mutation: '篝火、元素瓶和单向捷径门，定了后来同类游戏的消耗战做法' },
      { year: 2022, game: 'Elden Ring', mutation: '引入玛莉卡楔石解耦「大地图探索消耗」与「Boss 战重开摩擦」' }
    ],
    primarySources: [
      'FromSoftware Level Checkpoint Spacing Analysis (Dark Souls vs Elden Ring)',
      'Matthewmatosis / GMTK Dark Souls Bonfire Economy Breakdown'
    ],
    codeStub: `export function restAtBonfire(player: Player, world: World) {
  player.hp = player.maxHp; player.flasks = player.maxFlasks;
  world.respawnNonBossEnemies(); // Meaningful cost for full refill
}`
  },
  {
    id: 'ai-director-pacing',
    name: '节奏导演',
    enName: 'AI Director Procedural Tension-Release Pacing',
    layer: 'L4',
    category: '节奏控制',
    mda: ['Sensation', 'Fellowship', 'Challenge'],
    genreDNA: ['Co-op-Shooter', 'Horror', 'Survival', 'Roguelike'],
    problemSolved: '系统根据玩家的状态调整刷怪和补给，交替安排紧张和喘息。',
    formalSpec: {
      verb: 'OBSERVE_PLAYER_INTENSITY() -> SWITCH_PHASE(BuildUp | Peak | Sustain | Relax)',
      inputSignal: '系统持续采样玩家血量、弹药、受击频率与站位密度合成“情感紧张度”，按正弦波目标动态增减刷怪与补给投放。',
      stateTransition: 'BuildUp(SpawnHorde) -> Peak(Intensity>80%) -> PeakSustain(3-5s) -> Relax(StopSpawns+Supply)',
      resourceFlow: 'Machinations: TelemetrySensor -> ClosedLoopPIDController -> TargetFlowSineWave'
    },
    parameters: [
      { key: 'relaxDurationSec', label: '高潮后喘息冷却时长', range: '30 – 45 秒', reference: 'Valve L4D AI Director 在峰值后强制停刷，让玩家重整情绪再迎下次惊吓' },
      { key: 'adaptiveSupply', label: '残局动态补给救场', range: '队伍均血 < 35% 时提高下一房医药包概率', reference: '在不显山露水的前提下制造“差一点全灭却翻盘”的电影感' }
    ],
    synergies: ['push-forward-sustain', 'auto-fire-movement-focus', 'rubber-banding-comeback'],
    conflicts: [],
    degenerateTrap: '如果动态难度调节太露骨（如玩家故意掉血就能白嫖神装，或打太好被恶意刷 10 只 Boss 惩罚），会摧毁公平信任。',
    counterPatch: '把动态调节严格限定在「节奏间隔与遭遇变体」，绝不暗改同一只怪的基础血量或伤害数值（如《生化危机4》隐式上限管控）。',
    killCriteria: '30 分钟合作关卡内呈现出 4–6 个清晰的心流峰谷波形，同一张图重玩 5 次的遭遇热点重合率 < 30%。',
    lineage: [
      { year: 2005, game: 'Resident Evil 4', mutation: '三上真司隐藏动态难度系统，保持生死一线恐怖张力' },
      { year: 2008, game: 'Left 4 Dead', mutation: 'Valve 公开介绍过 AI Director 的做法，之后很多游戏跟着做动态节奏' },
      { year: 2014, game: 'Alien: Isolation', mutation: '双层 AI 导演（宏观导演知道玩家位置，异形本体仅获模糊线索）' }
    ],
    primarySources: [
      'GDC 2009 Michael Booth (Valve)《The AI Systems of Left 4 Dead》Original Slides',
      'AI and Games: Dual-AI Director Architecture of Alien: Isolation'
    ],
    codeStub: `export function stepDirector(intensity: number, phase: DirectorPhase, timer: number): DirectorPhase {
  if (phase === 'BUILD_UP' && intensity > 0.85) return 'PEAK_FADE';
  if (phase === 'PEAK_FADE' && intensity < 0.25) return 'RELAX';
  if (phase === 'RELAX' && timer > 35) return 'BUILD_UP';
  return phase;
}`
  },
  {
    id: 'sandbox-emergent-affordance',
    name: '沙盒物理',
    enName: 'Emergent Sandbox Affordance & Toybox',
    layer: 'L4',
    category: '关卡结构',
    mda: ['Expression', 'Discovery', 'Fellowship'],
    genreDNA: ['Sandbox', 'Immersive-Sim', 'Survival-Craft'],
    problemSolved: '环境里的东西都遵循同一套物理规则，玩家可以自己拼出工具和玩法。',
    formalSpec: {
      verb: 'COMBINE_PRIMITIVES(Physics + Joints + Redstone/Logic + WorldBlocks)',
      inputSignal: '给所有环境物体赋予一致物理质量、浮力、粘连、动力与逻辑信号，玩家自由拼装载具、红石机器或荒诞陷阱。',
      stateTransition: 'ObserveAffordance -> PrototypeContraption -> EmergentResult -> ViralShare',
      resourceFlow: 'Machinations: OrthogonalBuildingBlocks -> CombinatorialCreativity -> InfiniteUGC'
    },
    parameters: [
      { key: 'affordanceClarity', label: '可供性直觉度', range: '无需说明书即可从外观看懂功能', reference: 'Zelda Tears of the Kingdom 究极手+风扇/火箭零门槛造高达' }
    ],
    synergies: ['chemistry-state-engine', 'automation-belt-throughput', 'momentum-portal-conservation', 'durability-attrition'],
    conflicts: [],
    degenerateTrap: '如果完全没有宏观目标引导，非创造型玩家在 30 分钟后就会陷入“我不知道该干嘛”的虚无空旷感。',
    counterPatch: '采用「开放沙盒 + 轻量目标钩子（如《我的世界》末影龙/《王国之泪》神庙考题）」，先给具体问题再放任你用离谱手段破题。',
    killCriteria: '社交媒体 UGC 分享中，策划团队在开发期从未预想过的野生造物/玩法占比 ≥ 40%。',
    lineage: [
      { year: 2009, game: 'Minecraft', mutation: '体素破坏重建 + 红石图灵完备逻辑，打造史上最伟大沙盒' },
      { year: 2023, game: 'Zelda: Tears of the Kingdom', mutation: 'Ultrahand 物理刚体实时粘连+左纳乌组件把工程创造大众化' }
    ],
    primarySources: [
      'GDC 2024 Takuhiro Dohta《Tunes of the Kingdom: Evolving Physics and Sounds for Tears of the Kingdom》',
      'Don Norman《The Design of Everyday Things》Affordance Theory Applied to Games'
    ],
    codeStub: `export interface PhysicalAffordance { mass: number; buoyancy: number; conductive: boolean; attachSockets: Vec3[]; }`
  },
  {
    id: 'objective-zone-control',
    name: '据点争夺',
    enName: 'Objective Zone Control & Spatial Focal Points',
    layer: 'L4',
    category: '多人目标',
    mda: ['Challenge', 'Fellowship'],
    genreDNA: ['Hero-Shooter', 'MOBA', 'Tactical-FPS', 'RTS'],
    problemSolved: '胜负看据点或推进目标，不看击杀数，队伍因此要围绕地点组织。',
    formalSpec: {
      verb: 'CONTEST_ZONE(ally_count, enemy_count) -> PROGRESS_METER + OVERTIME_LOCK',
      inputSignal: '胜负由占点/推车/拆包/控龙决定而非单纯人头数；逼迫防守方暴露身位、进攻方协同切入，并在 99% 处触发加时机制。',
      stateTransition: 'SetupPosition -> TradeCooldowns -> ContestZone -> [Overtime? HighTensionClutch]',
      resourceFlow: 'Machinations: SpatialPresence -> ObjectiveProgress -> AsymmetricTempoPressure'
    },
    parameters: [
      { key: 'overtimeBurn', label: '加时条燃烧加速', range: '随加时秒数加快离点清零速率', reference: 'Overwatch 加时机制造就无数最后 0.1 秒绝地翻盘' },
      { key: 'defenderAdvantage', label: '攻守重生点距离差', range: '进攻点 A 离攻方近 / 终点 B 离守方近', reference: '天然制造“开局易推、终点血战”的戏剧曲线' }
    ],
    synergies: ['role-trinity-synergy', 'fog-of-war-vision', 'anti-heal-attrition', 'elixir-positive-trade'],
    conflicts: [],
    degenerateTrap: '如果地图只有 1 条狭窄通道(Chokepoint)，防守方无脑架枪叠奶会让整局卡死在门口毫无突破体验。',
    counterPatch: '坚持「三线交错 + 至少 1 条高风险绕后侧翼(Flank Route)」并限制奶盾叠加效率。',
    killCriteria: '比赛中“翻盘/加时决胜局”占比达到 25%–40%，且团战发生热区 80% 集中在目标点 30 米内。',
    lineage: [
      { year: 1999, game: 'Counter-Strike', mutation: 'A/B 双爆破点+40秒拆包时间，确立现代战术射击空间博弈范式' },
      { year: 2007, game: 'Team Fortress 2', mutation: '推车(Payload)把静态据点变成沿复杂地形移动的动态战线' }
    ],
    primarySources: [
      'Valve TF2 Payload & Choke-Point Level Telemetry Heatmaps',
      'GDC Level Design Talks on Multi-Lane Sightlines & Defender Spawn Balancing'
    ],
    codeStub: `export function tickZoneControl(allies: number, enemies: number, progress: number, dt: number): number {
  if (allies > 0 && enemies === 0) return Math.min(100, progress + (6 + Math.min(3, allies) * 2) * dt);
  return progress; // Contested state freezes capture and builds climax
}`
  },
  {
    id: 'corpse-run-tension',
    name: '死亡掉落与跑尸',
    enName: 'Corpse-Run Stakes & Double-or-Nothing Tension',
    layer: 'L4',
    category: '死亡惩罚',
    mda: ['Sensation', 'Challenge'],
    genreDNA: ['Souls-like', 'Metroidvania', 'Survival'],
    problemSolved: '死后掉落的东西留在原地，跑回去可以捡回，再死一次就没了。',
    formalSpec: {
      verb: 'ON_DEATH(drop_currency_at_pos) -> SECOND_DEATH_WIPES_PREVIOUS_DROP',
      inputSignal: '死亡后身上未花费的魂/金币全部掉落在死处；玩家必须活着跑回原位拾取，若中途二次阵亡则永久清零。',
      stateTransition: 'CarryingStakes -> FirstDeath(DropCreated) -> HighStakesRecoveryRun -> [Touch? Relief | DieAgain? Wipe]',
      resourceFlow: 'Machinations: UnbankedPool -> RiskExposure -> DoubleOrNothingGate'
    },
    parameters: [
      { key: 'bankThreshold', label: '单次携带升级阈值', range: '通常携带 1.2–2.0 级经验时紧张感达峰', reference: '触发“见好就收回家升级 vs 贪前面那个宝箱”经典心理战' }
    ],
    synergies: ['attrition-checkpoint', 'stamina-commitment', 'rally-regain', 'ability-gate-metroidvania'],
    conflicts: ['passive-regen', 'output-rng-crit'],
    degenerateTrap: '如果掉魂在 Boss 房正中央而玩家进去只想拿完就跑，会把严肃挑战变成尴尬的“进去摸尸退出大法”。',
    counterPatch: '像《匹诺曹的谎言》直接把死亡掉落的魂放在 Boss 雾门外侧，保留跑图紧张、去除 Boss 房内垃圾摩擦。',
    killCriteria: '玩家在成功捡回大额掉落魂后的情绪心率骤降（宽慰感）与二次掉光时的失落感形成强记忆锚点，且不引发直接退游。',
    lineage: [
      { year: 1999, game: 'EverQuest / Diablo II', mutation: '早期跑尸捡装备机制雏形' },
      { year: 2009, game: 'Demon’s Souls / Dark Souls', mutation: '细化成“只掉没花掉的货币，等级和装备保留”' },
      { year: 2023, game: 'Lies of P', mutation: '优化掉魂落点至 Boss 门外，消除多余挫败' }
    ],
    primarySources: [
      'Kahneman & Tversky Prospect Theory (Loss Aversion ~2x Weight) Applied to Souls Design',
      'Hidetaka Miyazaki Interviews on Death as Learning Currency'
    ],
    codeStub: `export function onPlayerDeath(player: Player, pos: Vec3) {
  world.activeBloodstain = { pos, souls: player.souls }; // Overwrites prior unclaimed drop!
  player.souls = 0;
}`
  },
  {
    id: 'extraction-wipe',
    name: '搜打撤',
    enName: 'Extraction Risk-Curve & Full-Loot Wipe',
    layer: 'L4',
    category: '死亡惩罚',
    mda: ['Sensation', 'Challenge', 'Fellowship'],
    genreDNA: ['Extraction-Shooter', 'PvPvE', 'Dungeon-Extraction'],
    problemSolved: '带出去才算你的，死了就全没，所以每一秒搜刮都有代价；在同一张有其他玩家的地图上，背叛、停火和见好就收会自己冒出来。',
    formalSpec: {
      verb: 'ENTER_WITH_GEAR(Risk) -> LOOT_ACCUMULATE -> REACH_EXTRACT(KeepAll) | DIE(LoseAll)',
      inputSignal: '玩家自主决定带多少昂贵装备进局(自选筹码)；局内越贪心包里越值钱，脚步声与撤离倒计时引发全图高价值狙击。',
      stateTransition: 'GearUp(BetSize) -> RaidLoot(GrowingExposure) -> ExtractSignal(HighTension) -> BankOrWipe',
      resourceFlow: 'Machinations: PlayerGearStake -> HighRiskPvPvE -> HardGearSink + MassiveDopamineSpike'
    },
    parameters: [
      { key: 'safePouchSlots', label: '安全箱保底格数', range: '2–6 格死亡不掉落', reference: 'Escape from Tarkov 安全箱缓冲极端破产绝望，保留底线正反馈' },
      { key: 'extractTimeSec', label: '撤离点倒计时暴露窗', range: '7 – 30 秒 (含拉闸全图警报)', reference: '最后 10 秒最紧张' }
    ],
    synergies: ['hard-resource-sink', 'meta-insurance-floor', 'fog-of-war-vision', 'shrinking-zone', 'free-market-auction'],
    conflicts: ['output-rng-crit', 'passive-regen'],
    degenerateTrap: '若无保底保险/低保跑刀机制且外挂横行，底层玩家连输 3 局彻底破产后瞬间永久退游，生态池枯竭。',
    counterPatch: '必须内置「安全箱 + 免费拾荒者模式(Scav Run) + 装备分级战备匹配区间 + 强反外挂/死亡回放补偿」。',
    killCriteria: '破产玩家通过免费低保局在 2 局内恢复常规进图战力的成功率 ≥ 85%；撤离率维持在 35%–55% 张力区间。',
    lineage: [
      { year: 2016, game: 'The Division Dark Zone', mutation: '首次将暗区掠夺与直升机拉绳撤离带入主流视野' },
      { year: 2017, game: 'Escape from Tarkov 逃离塔科夫', mutation: '把自选进局筹码、安全箱、跳蚤市场与 Scav 拾荒整合为“搜打撤”完整品类' },
      { year: 2023, game: 'Dark and Darker / 暗区突围', mutation: '向奇幻冷兵器与移动端轻度化跨品类扩散' }
    ],
    primarySources: [
      'Battlestate Games Tarkov Risk/Scav/Insurance Loop Structural Analysis',
      'GDC 2023–2025 Extraction Genre Economy & Retention Postmortems'
    ],
    codeStub: `export function resolveRaidEnd(extracted: boolean, gear: Item[], loot: Item[], safeBox: Item[]) {
  if (extracted) return [...gear, ...loot, ...safeBox];
  return [...safeBox]; // Everything outside safeBox enters the world loot/sink ecosystem
}`
  },

  // ===================== L5: META-LOOPS, SOCIAL & LIVE OPS =====================
  {
    id: 'permadeath-run',
    name: '永久死亡',
    enName: 'Permadeath Single-Run Reset',
    layer: 'L5',
    category: '单局结构',
    mda: ['Challenge', 'Discovery', 'Narrative'],
    genreDNA: ['Roguelike', 'Action-Roguelite', 'Deckbuilder'],
    problemSolved: '死了就重开，这一局的一切都清零，所以单局里可以给很大胆的构筑。',
    formalSpec: {
      verb: 'ON_RUN_END() => WIPE_BUILD_AND_LEVEL() -> NEW_SEED_RUN()',
      inputSignal: '角色死亡即本局构筑、道具、进度全部清零，从第 1 层重新生成随机地图开跑。',
      stateTransition: 'FreshRun -> SnowballBuild -> WinOrDie -> CleanSlate -> NextDistinctStory',
      resourceFlow: 'Machinations: HardRunReset -> Eliminates Long-Term Inflation -> Enables Extreme Power Spikes'
    },
    parameters: [
      { key: 'runDurationMin', label: '黄金单局时长', range: '25 – 55 分钟', reference: '超过 90 分钟的永久死亡会显著放大重开倦怠感' }
    ],
    synergies: ['exponential-multiplier-scaling', 'deckbuilding-cycle', 'input-rng-draw', 'meta-progression-unlock'],
    conflicts: ['output-rng-crit'],
    degenerateTrap: '纯硬核零继承(Traditional Roguelike)在前 5 局连续惨死时，容易让泛用户产生“白玩 2 小时毫无收获”的虚无感。',
    counterPatch: '区分「横向解锁池（新卡牌/新武器/剧情对话，如 Hades/杀戮尖塔）」与「纵向数值膨胀」，优先用横向丰富度驱动重开。',
    killCriteria: '玩家在单局阵亡后的 10 秒内直接点击“再来一局(One More Run)”的比率 ≥ 55%。',
    lineage: [
      { year: 1980, game: 'Rogue', mutation: 'ASCII 字符随机地牢+永久死亡开创整条 Roguelike 血脉' },
      { year: 2008, game: 'Spelunky', mutation: 'Derek Yu 将永久死亡与即时动作平台结合，开启现代肉鸽黄金时代' }
    ],
    primarySources: [
      'Derek Yu《Spelunky》(Boss Fight Books, 2016) Primary Design Reflections',
      'Berlin Interpretation of Roguelikes (2008)'
    ],
    codeStub: `export function startNewRun(metaPool: UnlockPool, seed = Date.now()) {
  return { seed, floor: 1, hp: 80, deck: createStarterDeck(), availableRewards: metaPool.unlockedIds };
}`
  },
  {
    id: 'meta-progression-unlock',
    name: '局外成长',
    enName: 'Roguelite Meta-Progression & Narrative Return',
    layer: 'L5',
    category: '单局结构',
    mda: ['Submission', 'Narrative', 'Discovery'],
    genreDNA: ['Roguelite', 'Survivors-like', 'Action', 'Live-Ops'],
    problemSolved: '单局结束后带回局外资源，用来解锁新内容，输了也有进展。',
    formalSpec: {
      verb: 'RUN_DEATH -> BANK_META_CURRENCY -> UNLOCK(Stats | Sidegrades | StoryBeats)',
      inputSignal: '单局哪怕倒在第 2 关，依然带回局外永久资源用于点亮天赋树、解锁武器池或触发营地 NPC 专属对白。',
      stateTransition: 'DieInRun -> ReturnToHub -> SpendMetaCurrency + NewDialogue -> Stronger/WiderNextRun',
      resourceFlow: 'Machinations: RunEffort -> PersistentPool(MetaCurrency) -> LongTermRetentionArc'
    },
    parameters: [
      { key: 'verticalVsHorizontal', label: '纵向加数值 vs 横向加选项比例', range: '建议 30% 软难度递减 + 70% 横向流派解锁', reference: 'Hades 暗夜之镜有明确上限，后期转入热度(Heat)高难挑战' }
    ],
    synergies: ['permadeath-run', 'auto-fire-movement-focus', 'soft-pity-curve'],
    conflicts: ['knowledge-gate-metroidbrainia', 'free-market-auction'],
    degenerateTrap: '若设计成“不刷够 10 小时局外数值绝对打不过第一关”，游戏就从技巧肉鸽退化成了伪装成肉鸽的枯燥肝游。',
    counterPatch: '保证顶级玩家开 0 养成新档也能靠纯技术首局通关（Hades 首局通关实测可行），把局外养成做成自然的自适应难度扶梯。',
    killCriteria: '第 1 次死亡后返回主城触发新内容/升级的次日留存提升 ≥ 25%，且全满局外后仍有 50+ 小时高难词条复玩空间。',
    lineage: [
      { year: 2013, game: 'Rogue Legacy', mutation: '确立“死后花金币升级城堡再换后代出征”现代 Roguelite 模板' },
      { year: 2020, game: 'Hades', mutation: '把“死亡回家”变成全游戏最期待的剧情演出与人际关系推进器' }
    ],
    primarySources: [
      'GDC 2021 Greg Kasavin《Hades: Building a Narrative-Driven Roguelike》',
      'Cellar Door Games Rogue Legacy Meta-Progression Postmortem'
    ],
    codeStub: `export function completeRunMeta(runCurrency: number, hub: HubState) {
  hub.darkness += runCurrency;
  hub.runsCompleted += 1;
  return hub.pickFreshDialogue(hub.lastKilledByBossId); // Turns death into story reward
}`
  },
  {
    id: 'meta-insurance-floor',
    name: '保险与保底装备',
    enName: 'Risk Insurance & Bankruptcy Floor',
    layer: 'L5',
    category: '单局结构',
    mda: ['Submission', 'Challenge'],
    genreDNA: ['Extraction', 'MMO-FullLoot', 'Survival', 'Card-Draft'],
    problemSolved: '在高惩罚的全损游戏里留一层保底，既保住赌注的分量，也不至于让人一夜破产直接卸载。',
    formalSpec: {
      verb: 'INSURE_LOADOUT(fee) + SAFE_POUCH(k_slots) + FREE_SCAV_KIT()',
      inputSignal: '进图前花 15% 保费投保装备（若未被其他玩家捡走则 24h 后邮寄退还）；随身安全箱保底；仓库见底自动发免费救济装。',
      stateTransition: 'HighStakesDeath -> LoseLiquidLoot -> InsuranceReturnsBaseGear -> ImmediateRe-Entry',
      resourceFlow: 'Machinations: BankruptcyRisk -> FloorValve(Insurance/Scav) -> Preserves ActivePlayerPool'
    },
    parameters: [
      { key: 'insuranceFeePct', label: '投保费率（兼货币回收槽）', range: '12% – 20% 装备估价', reference: '一石二鸟：既托底防弃坑，又充当全服现金回收槽' }
    ],
    synergies: ['extraction-wipe', 'hard-resource-sink', 'output-rng-crit'],
    conflicts: [],
    degenerateTrap: '若安全箱过大导致所有最值钱的高级物品进图 1 分钟就被塞进安全箱，击杀对手将变得毫无收益，摧毁 PvP 动力。',
    counterPatch: '限制核心高价值物品（武器/大件战利品）无法塞入安全箱，或规定放入安全箱后失去“战局内发现(Found in Raid)”高价交易标签。',
    killCriteria: '遭遇连续 3 次全损阵亡玩家的 7 日留存率比无兜底对照组高出 ≥ 35%。',
    lineage: [
      { year: 2003, game: 'EVE Online', mutation: '飞船白金保险赔付机制维系全爆太空生态' },
      { year: 2017, game: 'Escape from Tarkov', mutation: 'Prapor 投保 + Gamma 安全箱 + 免费 Scav 模式构成搜打撤三层护垫' }
    ],
    primarySources: [
      'EVE Online Ship Insurance Economic Sink/Faucet Documentation',
      'Tarkov Insurance & Found-in-Raid (FiR) Anti-Hatchet-Runner Patch History'
    ],
    codeStub: `export function evaluateInsuranceReturn(insuredItems: Item[], lootedByPlayers: Set<string>): Item[] {
  return insuredItems.filter(it => !lootedByPlayers.has(it.id)); // Unlooted gear returns next day
}`
  },
  {
    id: 'seasonal-ladder-reset',
    name: '赛季重置',
    enName: 'Seasonal Ladder Reset & Fresh Economy Cycle',
    layer: 'L5',
    category: '单局结构',
    mda: ['Discovery', 'Fellowship', 'Challenge'],
    genreDNA: ['ARPG', 'Extraction', 'Survival', 'Competitive'],
    problemSolved: '每隔几个月开一个新赛季，进度和经济重新开始，新老玩家站上同一条起跑线。',
    formalSpec: {
      verb: 'ARCHIVE_OLD_REALM() -> LAUNCH_FRESH_LEAGUE(new_mechanic_M, zero_economy)',
      inputSignal: '旧角色保留在永久区，不删；新赛季开一个干净的经济环境，并加入一个当季专属的新机制。',
      stateTransition: 'PeakLaunch -> 6WeekEconomyMaturity -> Saturation -> FreshSeasonHypeLoop',
      resourceFlow: 'Machinations: PeriodicMacroReset -> Restores Day-1 Scarcity & Social Buzz'
    },
    parameters: [
      { key: 'cadenceMonths', label: '黄金赛季周期', range: '3 – 4 个月', reference: 'Path of Exile 13 周周期创造长达 11 年的持续增长脉冲曲线' }
    ],
    synergies: ['free-market-auction', 'hard-resource-sink', 'socket-combinatorics', 'loot-tier-gacha'],
    conflicts: [],
    degenerateTrap: '如果重置只是清空进度、新东西不够，玩家会觉得只是被逼着重刷一遍。',
    counterPatch: '每赛季必须交付至少 1 套改变核心构筑逻辑的新机制（并在赛季末择优吸收进永久核心库），且永久保留外观与图鉴。',
    killCriteria: '连续 4 个赛季开服首周峰值在线人数呈平稳或上升脉冲，而非单调衰减。',
    lineage: [
      { year: 2003, game: 'Diablo II Ladder 1.10', mutation: '天梯赛季重置与专属符文之语开启周期制刷宝浪潮' },
      { year: 2013, game: 'Path of Exile', mutation: '把“13 周赛季实验场 + 择优并入主线”打磨成全球最稳健长线模式' }
    ],
    primarySources: [
      'GDC 2019 Chris Wilson《Designing Path of Exile to Be Played Forever》SteamDB Concurrency Graphs',
      'Rust / Escape from Tarkov Wipe Cycle Player Retention Telemetry'
    ],
    codeStub: `export function rolloverSeason(seasonNum: number, players: Account[]) {
  players.forEach(p => { p.standardVault.push(...p.leagueStash); p.leagueStash = []; });
  return { leagueId: \`S\${seasonNum + 1}\`, economyInflation: 0 };
}`
  },
  {
    id: 'pvp-zero-sum-duel',
    name: '对称竞技',
    enName: 'Zero-Sum Competitive Duel & RPS Yomi Layers',
    layer: 'L5',
    category: '对抗平衡',
    mda: ['Challenge', 'Fellowship'],
    genreDNA: ['Fighting', 'RTS', 'MOBA', 'Tactical-FPS', 'Card-Duel'],
    problemSolved: '用“攻击克投技、投技克防御、防御克攻击”的循环克制和读心博弈，让人类对手成为练不完的对手。',
    formalSpec: {
      verb: 'PAYOFF_MATRIX(Action_P1, Action_P2) // Mixed-Strategy Nash Equilibrium',
      inputSignal: '任何选项都存在清晰的风险反制手段，不存在无条件最优纯策略；高手胜负取决于对对手习惯的动态读心与反制。',
      stateTransition: 'NeutralFootsies -> ReadOpponentHabit -> CounterPick -> AdvantageState -> Adaptation',
      resourceFlow: 'Machinations: PayoffMatrix(ZeroSum) -> YomiLayers(1..N) -> InfiniteSkillCeiling'
    },
    parameters: [
      { key: 'rpsPayoffAsymmetry', label: '非对称收益矩阵', range: '反制猜对回报 > 常规安全招', reference: 'Street Fighter 凹升龙风险极高但可震慑对手无脑压起身' },
      { key: 'matchmakingAlgo', label: '实力匹配收敛算法', range: 'Glicko-2 / TrueSkill 2', reference: '让绝大多数玩家稳定处于 48%–52% 势均力敌心流带' }
    ],
    synergies: ['elixir-positive-trade', 'fog-of-war-vision', 'pseudo-random-prd', 'anti-heal-attrition', 'bounty-shutdown-sink'],
    conflicts: ['exponential-multiplier-scaling', 'passive-regen'],
    degenerateTrap: '若存在单一无克制强势解法（纳什纯策略坍塌）或匹配系统失衡，竞技生态会在两周内彻底僵死。',
    counterPatch: '建立高频遥测胜率/出场率监控 + 小幅微调平衡补丁 + 为低胜率对局保留高光个人成就反馈。',
    killCriteria: '顶级天梯中没有任何单一角色/武器同时拥有 > 55% 胜率且 > 25% 出场率。',
    lineage: [
      { year: 1991, game: 'Street Fighter II', mutation: '确立立回(Footsies)+投防打循环猜拳与读心(Yomi)现代竞技语法' },
      { year: 1998, game: 'StarCraft: Brood War', mutation: '三个阵营各不相同却保持平衡，成了电竞长期平衡的一个参照' }
    ],
    primarySources: [
      'David Sirlin《Playing to Win》& Yomi Layer Theory',
      'Microsoft Research《TrueSkill 2: An Improved Bayesian Skill Rating System》(2018)'
    ],
    codeStub: `// Classic Fighting Game RPS Payoff Matrix (Strike / Throw / Guard)
const PAYOFF = { STRIKE: { STRIKE: 0, THROW: +25, GUARD: -10 }, THROW: { STRIKE: -25, THROW: 0, GUARD: +18 }, GUARD: { STRIKE: +10, THROW: -18, GUARD: 0 } };
export const resolveYomi = (a: keyof typeof PAYOFF, b: keyof typeof PAYOFF) => PAYOFF[a][b];`
  },
  {
    id: 'kill-snowball-bounty',
    name: '击杀滚雪球',
    enName: 'Kill-Snowball & Tempo Lead Amplification',
    layer: 'L5',
    category: '对抗平衡',
    mda: ['Fantasy', 'Challenge'],
    genreDNA: ['MOBA', 'FPS-Economy', 'Battle-Royale'],
    problemSolved: '让前期打出的优势变成实打实的装备和等级领先，胜方滚起来，对局也因此能结束。',
    formalSpec: {
      verb: 'ON_KILL() => GOLD_BURST + XP_DENY -> HIGHER_STATS -> EASIER_NEXT_KILL',
      inputSignal: '击杀对手不仅直接获得金币/经济，还剥夺对方发育时间与兵线经验，加速优势滚大。',
      stateTransition: 'EvenLane -> SoloKill -> ItemSpike -> MapControl -> ThreatenCloseout',
      resourceFlow: 'Machinations: Lead(Δx) -> PositiveFeedback(K>1) -> AcceleratedWinCondition'
    },
    parameters: [
      { key: 'killSwingGold', label: '单次击杀总经济差', range: '300g 直接赏金 + ~250g 兵线损失', reference: 'CS2 手枪局赢下带来的长枪经济压制同样属于典型滚雪球' }
    ],
    synergies: ['bounty-shutdown-sink', 'rubber-banding-comeback', 'pvp-zero-sum-duel'],
    conflicts: [],
    degenerateTrap: '没有赏金回收与追赶阻尼的纯正反馈会让对局前 5 分钟定胜负，后 25 分钟变成毫无希望的垃圾折磨时间。',
    counterPatch: '必须成对绑定「连杀终结赏金(Shutdown Bounty)」+「CS2 阶梯连败经济补贴」+「后期复活时间拉长」。',
    killCriteria: '10 分钟领先 3000 经济方的最终胜率落在 72%–82% 之间（优势确实管用，但绝非 99% 毫无翻盘可能）。',
    lineage: [
      { year: 2000, game: 'Counter-Strike', mutation: '回合胜负金钱系统创造 Eco局/强起局深层战术节奏' },
      { year: 2009, game: 'League of Legends', mutation: '前期靠击杀滚雪球，后期靠大龙留一个翻盘点，整局的节奏曲线被很多 MOBA 沿用' }
    ],
    primarySources: [
      'Riot Games Snowballing & Game Length Telemetry Dev Blogs',
      'Valve CS:GO 2019 Loss-Bonus Economy Overhaul Patch Notes'
    ],
    codeStub: `export function calcKillAdvantage(baseBounty: number, deniedWaveGold: number, leadRatio: number) {
  return baseBounty + deniedWaveGold; // Requires paired shutdown bounty to prevent runaway
}`
  },
  {
    id: 'bounty-shutdown-sink',
    name: '终结悬赏',
    enName: 'Shutdown Bounty & Risk-Transfer Valve',
    layer: 'L5',
    category: '对抗平衡',
    mda: ['Challenge', 'Sensation'],
    genreDNA: ['MOBA', 'Extraction', 'Battle-Royale', 'FPS'],
    problemSolved: '领跑者的装备照拿，但头上挂一笔赏金：劣势方只要协力击杀他一次，就能追回不少经济。',
    formalSpec: {
      verb: 'BOUNTY(streak, gold_lead) => HIGH_PAYOUT_ON_SHUTDOWN(up to 1000g)',
      inputSignal: '连杀或补刀大幅领先的玩家头顶自动累积高额悬赏金；只要阵亡一次，悬赏一次性转交击杀方。',
      stateTransition: 'DominantCarry(Bounty+700g) -> Overextends -> Co-opShutdown -> MassiveComebackSwing',
      resourceFlow: 'Machinations: ExcessLead -> RiskConcentration -> SingleMistakeTransfer -> Re-Equilibrium'
    },
    parameters: [
      { key: 'maxBountyCap', label: '单次终结赏金上限', range: '总计 700–1000g (~3.3 个人头)', reference: '既给劣势方明确翻盘战术焦点，又不过分惩罚领跑者' }
    ],
    synergies: ['kill-snowball-bounty', 'pvp-zero-sum-duel', 'rubber-banding-comeback'],
    conflicts: [],
    degenerateTrap: '如果赏金计算漏洞允许玩家故意“送死刷零赏金”或连杀太高一次失误直接输掉全盘，反而鼓励领跑方消极避战。',
    counterPatch: '单次死亡赏金设上限(剩余部分留待下次死亡兑现) + 结合团队防御塔战略点悬赏分散单一英雄压力。',
    killCriteria: '劣势方在落后 5000 经济下的翻盘率维持在 12%–22% 健康区间，投降率下降 ≥ 20%。',
    lineage: [
      { year: 2014, game: 'Dota 2 (6.82 Rubberband)', mutation: '引入净资产差赏金公式，经多次调优建立现代 MOBA 翻盘数学' },
      { year: 2018, game: 'League of Legends', mutation: '把补刀发育领先也纳入动态悬赏与战略点悬赏体系' }
    ],
    primarySources: [
      'Riot Games《Objective & Champion Bounties Math》Patch 11.23 / 14.x Engineering Docs',
      'Dota 2 Kill Gold Net-Worth Factor Formula'
    ],
    codeStub: `export function calcShutdownBounty(killStreak: number, goldLeadOverAvg: number): number {
  const streakBounty = killStreak >= 2 ? Math.min(700, (killStreak - 1) * 150) : 0;
  const farmBounty = goldLeadOverAvg > 1000 ? Math.min(400, Math.floor((goldLeadOverAvg - 1000) / 400) * 50) : 0;
  return 300 + Math.min(700, streakBounty + farmBounty);
}`
  },
  {
    id: 'rubber-banding-comeback',
    name: '追赶机制',
    enName: 'Negative-Feedback Rubber-Banding Comeback',
    layer: 'L5',
    category: '对抗平衡',
    mda: ['Fellowship', 'Sensation'],
    genreDNA: ['Party-Racing', 'Auto-Battler', 'Sports', 'MOBA'],
    problemSolved: '落后的玩家获得一些帮助，大部分人在大部分时间里都还有机会赢。',
    formalSpec: {
      verb: 'ADJUST_ODDS_BY_RANK(player_rank) => BETTER_ITEMS_FOR_TRAILING',
      inputSignal: '排名越靠后，抽到强力道具（金蘑菇/闪电/蓝龟壳）、选秀优先权或追赶经验的权重越高。',
      stateTransition: 'FallBehind -> TrailingAssistTriggered -> PackTightens -> PhotoFinishClimax',
      resourceFlow: 'Machinations: RankGap -> NegativeFeedbackGain -> TightensVarianceToFinishLine'
    },
    parameters: [
      { key: 'itemTableByDistance', label: '按与第一名物理距离赋权', range: '马里奥赛车 8 改为按距离而非名次抽道具', reference: '防止“紧咬第一的第二名”抽到超模道具反杀，同时真帮落后玩家追回战团' }
    ],
    synergies: ['interest-compound-economy', 'shared-pool-draft', 'ai-director-pacing', 'bounty-shutdown-sink'],
    conflicts: [],
    degenerateTrap: '若橡皮筋过强（“蓄意控分苟后排最后冲刺”成为最强策略，俗称 Bagging），严肃玩家会感到前期努力全是笑话。',
    counterPatch: '马车 8 后期补丁专门给原地停顿/倒车摸箱子加“禁发强道具惩罚”，把橡皮筋控制在让高手依然 75%+ 胜率的柔和区间。',
    killCriteria: '终点线前 10 秒内前 4 名差距在 2 秒以内的精彩胶着局占比 ≥ 50%，同时高水平玩家长期胜率仍显著高于新手。',
    lineage: [
      { year: 1992, game: 'Super Mario Kart', mutation: '开创按排名动态分发道具表，统治合家欢竞速三十年' },
      { year: 2019, game: 'Teamfight Tactics', mutation: '选秀环节按最低血量优先挑选装备，成为策略追赶范例' }
    ],
    primarySources: [
      'Mario Kart 8 Deluxe Datamined Distance-Based Item Probability Tables (MarioWiki)',
      'Nintendo MK8D Wave 6 Anti-Bagging Patch Analysis'
    ],
    codeStub: `export function trailingItemTier(distBehindFirst: number, isStalling: boolean): 'DEFENSE' | 'MID' | 'POWER' {
  if (isStalling) return 'DEFENSE'; // Anti-bagging guard
  return distBehindFirst > 4500 ? 'POWER' : distBehindFirst > 1500 ? 'MID' : 'DEFENSE';
}`
  },
  {
    id: 'role-trinity-synergy',
    name: '职业分工',
    enName: 'Tank-DPS-Support Role Trinity',
    layer: 'L5',
    category: '多人协作',
    mda: ['Fellowship', 'Fantasy', 'Challenge'],
    genreDNA: ['MMO-Raid', 'Hero-Shooter', 'MOBA', 'Co-op-RPG'],
    problemSolved: '坦克、输出、治疗各缺一块，谁也替不了谁，组队因此有意义。',
    formalSpec: {
      verb: 'COOP_COMPOSITION(Tank_Space + DPS_Kill + Support_Sustain) > 3 * Solo',
      inputSignal: '坦克用仇恨/屏障换取空间，辅助用治疗与增益维持战线，输出抓住空间倾泻爆发；彼此缺一不可。',
      stateTransition: 'TankEngages -> SupportEnables -> DPSCapitalizes -> SharedVictoryBond',
      resourceFlow: 'Machinations: AsymmetricRoleCaps -> MutualDependency -> SocialRetentionBond'
    },
    parameters: [
      { key: 'queueRatioRisk', label: '队列人数供需失衡风险', range: '通常 60% 玩家想玩 DPS，仅 15% 愿玩 Tank', reference: 'Overwatch 2 从 6v6(2T) 改 5v5(1T) 核心动因即缓解坦克排队瓶颈' }
    ],
    synergies: ['objective-zone-control', 'anti-heal-attrition', 'elemental-gauge-reaction'],
    conflicts: ['passive-regen'],
    degenerateTrap: '两个常见问题：一是治疗和护盾太强，大家全用坦克辅助，输出没人玩；二是坦克和辅助不好玩，排输出的人太多，匹配排队很长。',
    counterPatch: '给坦克和辅助赋予高主动操作高光（击杀助攻/强控制开团）+ 引入减疗压制防奶量通胀 + 必要时软化纯铁三角职责。',
    killCriteria: '三大职责排位等待时间方差 < 2x，且各职责玩家赛后正反馈 MVP/高光占比均 ≥ 25%。',
    lineage: [
      { year: 1999, game: 'EverQuest / World of Warcraft', mutation: '仇恨列表加上团队副本，把战法牧的分工固定了下来，后来的网游大多照搬' },
      { year: 2016, game: 'Overwatch', mutation: '把 MMO 铁三角成功移植到第一人称竞技射击' }
    ],
    primarySources: [
      'Blizzard Overwatch 2 5v5 Role Queue Telemetry & Queue-Time Analysis',
      'GDC MMO Raid Role Dependency Postmortems'
    ],
    codeStub: `export function evaluateCompBalance(tanks: number, dps: number, supports: number) {
  const healInflationRisk = supports >= 3 && tanks >= 2;
  return { valid: tanks >= 1 && dps >= 1 && supports >= 1, healInflationRisk };
}`
  },
  {
    id: 'nemesis-procedural-rivalry',
    name: '宿敌系统',
    enName: 'Nemesis Procedural Rivalry & Memory Graph',
    layer: 'L5',
    category: '个人叙事',
    mda: ['Narrative', 'Discovery', 'Fantasy'],
    genreDNA: ['Open-World', 'Action', 'Roguelike', 'Strategy'],
    problemSolved: '打败过你的敌人会被记住，他可能升职、变强，下次再回来找你。',
    formalSpec: {
      verb: 'ON_ENEMY_KILLS_PLAYER(orc) => PROMOTE(orc) + MUTATE_TRAITS(resist_last_tactic) + RECORD_HISTORY',
      inputSignal: '小兵击杀玩家后晋升为有名有姓的队长并进化出针对你常用打法的抗性；你用火烧死他后，他可能毁容复活并畏火或免疫火，记住全部历史恩怨。',
      stateTransition: 'RandomGrunt -> KillsPlayer -> PromotedCaptain -> PersonalGrudge -> Betrayal/Return',
      resourceFlow: 'Machinations: CombatEventMemory -> ProceduralHierarchyMutation -> UniquePlayerStory'
    },
    parameters: [
      { key: 'traitMemorySlots', label: '宿敌记忆槽与弱点平衡', range: '每增长 1 项抗性必伴随可利用的恐惧/弱点', reference: '防止后期进化出全免疫无敌怪卡死流程' }
    ],
    synergies: ['sandbox-emergent-affordance', 'chemistry-state-engine', 'meta-progression-unlock'],
    conflicts: [],
    degenerateTrap: '法律壁垒注意：华纳持有该系统的具体实现专利(US10926179B2，2036 年到期)，且若反派无限制叠免疫会产生打不死的噩梦怪。',
    counterPatch: '架构上必须保持「可攻破弱点守恒」（每次进化免疫需保留至少 1 个环境或交互弱点）；商业项目需围绕动态阵营/记忆图谱做差异化独立创新规避专利权利要求。',
    killCriteria: '通关玩家在问卷中能自发讲出至少 1 段“属于自己独一无二、编剧从未写过”的宿敌恩怨故事占比 ≥ 75%。',
    lineage: [
      { year: 2014, game: 'Middle-earth: Shadow of Mordor', mutation: 'Monolith 发明复仇女神系统，震撼业界十余年' },
      { year: 2021, game: 'Warframe (Kuva Lich) / Watch Dogs: Legion', mutation: '不同变体探索动态宿敌与角色记忆网络' }
    ],
    primarySources: [
      'US Patent US10926179B2 (Warner Bros. / Monolith: Nemesis Characters & Social Vendettas)',
      'GDC 2015 Michael de Plater《The Design of the Nemesis System》'
    ],
    codeStub: `export function promoteNemesis(rival: Rival, killMethod: string) {
  rival.rank += 1; rival.memory.push(\`killed_player_via_\${killMethod}\`);
  if (!rival.immunities.includes(killMethod) && rival.immunities.length < 2) rival.immunities.push(killMethod);
}`
  }
];
