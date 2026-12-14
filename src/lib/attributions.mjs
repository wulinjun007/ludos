// Infers which of the lexicon's mechanics a Steam game uses, from its public store tags and its
// short description. This is a declared heuristic, not a review: every inference names the tag or
// the phrase it rests on, and carries one of four strengths.
//
// Steam tags are user votes, so the order matters: real genre tags sit near the top, joke tags
// ("Souls-like" on a wallpaper tool) sit near the bottom. A tag only counts within the first
// `within` tags (default 15). When a rule names both a tag pattern and a text pattern, both must
// match: the genre says "games like this usually have it", the text says "this one probably does".
import { byId, chartOverrides as OVERRIDES } from "./data.mjs";

export const STRENGTHS = {
  sourced: { label: "有出处", rank: 0, note: "标签和简介里看不出来，按公开资料补充，出处写在旁边" },
  strong: { label: "直接对应", rank: 1, note: "标签就是这个机制，或者简介里明写了" },
  mid: { label: "类型常见", rank: 2, note: "这个类型的游戏通常都有，这一款没有逐个确认" },
  weak: { label: "可能相关", rank: 3, note: "只是有可能，仅供顺手一看" }
};

const S = "strong";
const M = "mid";
const W = "weak";
const EITHER = { mode: "either" };

/** [mechanic id, strength, tag pattern, text pattern, options] */
const RULES = [
  // ---- L0 手感
  ["parry-deflection", S, null, /parry|riposte|perfect guard|弹反|格挡|招架|弹刀/i],
  ["parry-deflection", M, /souls-like|^fighting$|character action/i, null],
  ["iframes-dodge-roll", S, null, /dodge[- ]?roll|roll to dodge|翻滚/i],
  ["iframes-dodge-roll", M, /souls-like|character action/i, null],
  ["iframes-dodge-roll", M, null, /\bdodge\b|闪避/i],
  ["hitstop-cancel-chain", S, null, /hit[- ]?stop|顿帧/i],
  ["hitstop-cancel-chain", M, /character action|^fighting$/i, /\bcombos?\b|连招|连击/i],
  ["commitment-animation", M, /souls-like|^fighting$/i, null],
  ["commitment-animation", M, /character action/i, /cannot be cancel|punishable|硬直|后摇/i],
  ["coyote-input-buffer", M, /precision platformer/i, /input buffer|coyote|缓冲/i],
  ["coyote-input-buffer", W, /precision platformer/i, null],
  ["telegraphed-windup", S, /^fighting$/i, null],
  ["telegraphed-windup", M, /souls-like|character action/i, null],
  ["stamina-commitment", S, null, /\bstamina\b|精力条|耐力条|精力值/i],
  ["stamina-commitment", M, /souls-like/i, null],
  ["momentum-portal-conservation", S, null, /momentum-based|air[- ]straf|bunny[- ]?hop|wall[- ]?run|动量/i],
  ["momentum-portal-conservation", M, /movement shooter|speedrun/i, /momentum|grapple|wall[- ]?run|抓钩/i, EITHER],
  ["momentum-portal-conservation", W, /parkour/i, null],
  ["momentum-portal-conservation", W, null, /跑酷/],
  ["tactical-time-dilation", S, /^time manipulation$/i, /bullet time|slow[- ]?mo(tion)?|time stop|子弹时间|时停|慢动作|减缓时间/i, EITHER],
  ["auto-fire-movement-focus", S, /survivors-like/i, /auto-?(attack|fire)|自动攻击|自动射击/i, EITHER],
  ["combo-decay-meter", S, /score attack/i, /style (meter|rank|system|points)|combo (meter|system)|scoring system|连击评分/i, EITHER],
  ["combo-decay-meter", M, /rhythm/i, /style (meter|rank|system|points)|combo (meter|system)|scoring system|连击评分/i],
  // ---- L1 微循环
  ["posture-gauge", M, null, /posture|架势|失衡|处决|\bexecutions?\b/i],
  ["posture-gauge", W, /souls-like/i, null],
  ["push-forward-sustain", S, null, /glory kill|execute[^.]{0,40}(heal|health|ammo)|处决[^。]{0,12}(回血|恢复)/i],
  ["push-forward-sustain", W, /boomer shooter|arena shooter/i, null],
  ["rally-regain", S, null, /\brally\b|regain (health|hp)|反击回血/i],
  ["passive-regen", M, /hero shooter|arena shooter|twin-stick shooter/i, null],
  ["passive-regen", M, /looter shooter|cover shooter/i, /regenerat\w* (health|shield)|health (recharg|regen)|自动回血|回复生命/i],
  ["chemistry-state-engine", M, null, /elemental reaction|chemical reaction|chemistry engine|元素反应/i],
  ["chemistry-state-engine", W, /immersive sim/i, null],
  ["part-break-stagger", S, /^hunting$/i, /sever|dismember|part[- ]?break|breakable (parts|piece)|部位破坏|断尾/i],
  ["part-break-stagger", S, /^hunting$/i, /monster|怪物/i],
  ["elemental-gauge-reaction", M, null, /elemental (reaction|gauge)|元素附着|元素反应/i],
  ["anti-heal-attrition", S, null, /anti-?heal|healing reduction|heal reduction|grievous|治疗衰减|禁疗|减疗/i],
  ["turn-based-phase-split", S, /^turn-based/i, /turn-based|回合制/i, EITHER],
  ["rule-as-object-logic", S, null, /change the rules|rewrite the rules|rules themselves|push[^.]{0,40}blocks?[^.]{0,40}rules|规则[^。]{0,10}方块/i],
  ["rule-as-object-logic", W, /^programming$/i, null],
  ["cognitive-rule-escalation", M, null, /passport|inspect[^.]{0,30}document|bureaucra|paperwork|证件/i],
  // ---- L2 经济
  ["deckbuilding-cycle", S, /deckbuild/i, /deckbuild|build (a|your) deck|构筑卡牌|卡牌构筑|组建卡组|卡组/i, EITHER],
  ["deckbuilding-cycle", W, /^(card game|trading card game|card battler)$/i, null],
  ["input-rng-draw", M, /^roguelite$/i, null],
  ["exponential-multiplier-scaling", M, /^clicker$|^idler$|^incremental$/i, null],
  ["exponential-multiplier-scaling", W, /deckbuild|automation/i, /synerg|叠加|组合收益/i],
  ["socket-combinatorics", M, null, /combine (spells|skills|abilities)|spell combination|skill combination|组合技能|技能组合/i],
  ["socket-combinatorics", W, /character customization/i, null],
  ["elixir-positive-trade", M, null, /\belixir\b|圣水/i],
  ["interest-compound-economy", M, null, /\binterest\b|win streak|lose streak|连胜|连败|利息/i],
  ["interest-compound-economy", M, /^farming sim$|^clicker$|^idler$|^incremental$/i, null],
  ["automation-belt-throughput", S, /^(automation|factory building|logistics)$/i, /conveyor|throughput|流水线/i, EITHER],
  ["automation-belt-throughput", M, /^resource management$/i, /conveyor|factory|production (line|chain)|throughput|流水线|自动化/i],
  ["hard-resource-sink", M, null, /salvage|dismantl|分解|回收/i],
  ["hard-resource-sink", W, /looter shooter|^mmorpg$/i, null],
  ["durability-attrition", M, null, /durability|耐久/i],
  ["durability-attrition", M, /^open world survival craft$/i, null],
  ["durability-attrition", M, /^survival$/i, /\bcraft(ing)?\b|制作(物品|道具|装备|武器)|建造|scaveng\w*|搜刮/i],
  ["deterministic-crafting-converter", M, null, /deterministic craft|guaranteed[^.]{0,30}craft|craft[^.]{0,30}guarantee|定向合成|保底合成/i],
  ["deterministic-crafting-converter", W, /^crafting$/i, null],
  ["soft-pity-curve", S, null, /\bpity\b|保底/i],
  ["soft-pity-curve", M, null, /\bgacha\b|抽卡/i],
  ["free-market-auction", M, null, /player-?driven economy|player economy|auction house|marketplace|player trading|trade (with|between) players|拍卖行|交易行|玩家交易/i],
  ["free-market-auction", W, /^mmorpg$|^trading$|^economy$/i, null],
  // ---- L3 随机与信息
  ["input-rng-draw", S, /^(roguelike|roguelike deckbuilder|procedural generation)$/i, /procedural|randomly generated|random (dungeon|events|levels)|随机生成|程序生成|肉鸽/i, EITHER],
  ["output-rng-crit", S, null, /critical hit|crit chance|chance to (hit|miss)|hit chance|暴击|命中率/i],
  ["output-rng-crit", W, /^turn-based tactics$|^arpg$|^rpg$|^jrpg$/i, null],
  ["visible-enemy-intent", S, null, /enemy intent|telegraph[^.]{0,30}(next|upcoming)|敌人意图/i],
  ["visible-enemy-intent", W, /^turn-based tactics$/i, null],
  ["deterministic-preview", M, /^turn-based tactics$/i, /damage preview|outcome preview|forecast|预演/i],
  ["pseudo-random-prd", S, null, /pseudo-?random|\bprd\b/i],
  ["fog-of-war-vision", S, null, /fog of war|战争迷雾/i],
  ["fog-of-war-vision", M, /^(rts|real time tactics)$/i, null],
  ["loot-tier-gacha", S, /^(loot|looter shooter)$/i, /rarity|loot (system|drops?)|战利品|掉落|稀有度/i, EITHER],
  ["loot-tier-gacha", M, /^arpg$|hack and slash|dungeon crawler/i, /loot|rarity|掉落|装备|战利品/i],
  ["loot-tier-gacha", W, /^mmorpg$|^arpg$|hack and slash|dungeon crawler/i, null],
  ["shared-pool-draft", S, /auto battler/i, /auto battler|auto chess|自走棋/i, EITHER],
  ["shared-pool-draft", W, /^card battler$/i, null],
  ["stress-affliction-spiral", M, null, /\bstress (meter|level|bar|system|mechanic)|\bsanity (meter|level|system)|affliction|madness (meter|system)|压力值|理智值/i],
  ["knowledge-gate-metroidbrainia", M, null, /knowledge is (the )?(key|power|only)|nothing to unlock|what you (learn|know)|知识就是/i],
  ["knowledge-gate-metroidbrainia", W, /^puzzle$/i, null],
  ["asymmetric-social-deduction", S, /social deduction/i, /impostor|traitor|hidden role|social deduction|非对称社交|内鬼|隐藏身份/i, EITHER],
  // ---- L4 空间与节奏
  ["ability-gate-metroidvania", S, /metroidvania/i, /metroidvania|银河城/i, EITHER],
  ["kishotenketsu-level-arc", M, /^3d platformer$/i, null],
  ["kishotenketsu-level-arc", W, /^platformer$/i, null],
  ["shrinking-zone", S, /battle royale/i, /battle royale|shrinking (zone|circle|storm|area)|closing circle|safe zone|大逃杀|缩圈|安全区/i, EITHER],
  ["oxygen-depth-tether", S, null, /oxygen|air supply|oxygen tank|氧气/i],
  ["oxygen-depth-tether", M, /^diving$/i, null],
  ["oxygen-depth-tether", W, /^underwater$/i, null],
  ["attrition-checkpoint", M, /souls-like/i, null],
  ["ai-director-pacing", S, null, /ai director|dynamic (difficulty|intensity)|adaptive difficulty|director system|故事讲述者|storyteller/i],
  ["sandbox-emergent-affordance", S, null, /emergent|fully (simulated|destructible)|physics sandbox|涌现|物理沙盒/i],
  ["sandbox-emergent-affordance", M, /^immersive sim$/i, /emergent|physics-driven|simulated|destruc|物理|涌现/i],
  ["sandbox-emergent-affordance", W, /^sandbox$|^building$|^immersive sim$/i, null],
  ["objective-zone-control", S, /^moba$|hero shooter/i, /payload|control point|capture the (point|flag|objective)|king of the hill|推车|占点|据点/i, EITHER],
  ["objective-zone-control", W, /^pvp$/i, null],
  ["corpse-run-tension", S, null, /drop[^.]{0,30}(on|where) (you )?die|retrieve your (body|corpse|souls)|recover your (body|lost)|run back|跑尸|掉落在/i],
  ["corpse-run-tension", M, /souls-like/i, null],
  ["corpse-run-tension", W, /^open world survival craft$/i, null],
  ["corpse-run-tension", W, /^extraction/i, null],
  ["extraction-wipe", S, /^extraction/i, /extraction shooter|extract the loot|escape with the loot|撤离|搜打撤|搜刮/i, EITHER],
  // ---- L5 长线与对抗
  ["permadeath-run", S, /^(roguelike|perma death|roguelike deckbuilder)$/i, /permadeath|permanent death|永久死亡/i, EITHER],
  ["permadeath-run", M, /^roguelite$/i, null],
  ["meta-progression-unlock", S, null, /meta-?progression|permanent (upgrades|unlock)|between runs|persistent upgrades|carry over|局外成长|永久解锁/i],
  ["meta-progression-unlock", M, /^roguelite$/i, null],
  ["meta-progression-unlock", W, /^roguelite$|^roguelike deckbuilder$/i, null],
  ["meta-insurance-floor", S, null, /insur|保险|安全箱/i],
  ["meta-insurance-floor", W, /^extraction/i, null],
  ["seasonal-ladder-reset", M, null, /battle pass|ranked season|new season|seasonal (rank|reward|reset)|赛季|通行证|战令/i],
  ["seasonal-ladder-reset", W, /^esports$|^competitive$/i, null],
  ["pvp-zero-sum-duel", S, /^fighting$/i, null],
  ["pvp-zero-sum-duel", M, /^(competitive|esports|moba|battle royale|hero shooter|team-based pvp|pvp|arena shooter)$/i, /玩家对战|\bpvp\b|versus|对战|竞技|multiplayer|多人/i],
  ["pvp-zero-sum-duel", W, null, /玩家对战/],
  ["kill-snowball-bounty", S, null, /snowball|滚雪球/i],
  ["kill-snowball-bounty", W, /^moba$/i, null],
  ["bounty-shutdown-sink", S, null, /bount(y|ies)|kill streak|悬赏/i],
  ["bounty-shutdown-sink", W, /^moba$/i, null],
  ["rubber-banding-comeback", S, null, /rubber-?band|comeback (mechanic|system)|catch-?up|blue shell|落后追赶|逆风翻盘/i],
  ["rubber-banding-comeback", W, /^racing$|^kart/i, null],
  ["role-trinity-synergy", S, /hero shooter|class-based/i, /tank[,. /]*(healer|support|dps)|坦克.{0,8}(治疗|输出)|职责分工|战法牧/i, EITHER],
  ["role-trinity-synergy", M, /^mmorpg$/i, /\bhealer\b|support (class|role)|\btank\b|治疗|坦克|职业/i],
  ["role-trinity-synergy", W, /co-?op/i, /\bclass(es)?\b|职业/i],
  ["nemesis-procedural-rivalry", S, null, /nemesis|remembers? (you|your)|宿敌/i],
  // ---- 手机与小游戏：中文商店简介和分类标签里的常见说法
  ["soft-pity-curve", M, null, /抽卡|卡池|十连|扭蛋|祈愿|招募/],
  ["loot-tier-gacha", S, null, /(?<![A-Za-z])(SSR|UR)(?![A-Za-z])|抽卡|卡池|十连|扭蛋|开箱|爆神装|爆极品装备|极品装备/],
  ["loot-tier-gacha", M, null, /掉落|装备品质|稀有度|抽奖/],
  ["turn-based-phase-split", M, null, /回合制|回合战斗|回合对战|回合策略|回合PK/],
  ["deckbuilding-cycle", S, null, /构筑卡组|卡组构筑|牌组构筑|卡牌构筑|构筑牌组/],
  ["deckbuilding-cycle", W, null, /卡牌|卡组|牌组/],
  ["shared-pool-draft", S, null, /自走棋/],
  ["input-rng-draw", M, null, /肉鸽|roguelike|roguelite|随机生成|随机冒险|每一局都不同/i],
  ["permadeath-run", W, null, /肉鸽|roguelike|roguelite/i],
  ["meta-progression-unlock", W, null, /肉鸽|roguelike|roguelite|养成/i],
  ["shrinking-zone", S, null, /大逃杀|缩圈|吃鸡/],
  ["extraction-wipe", S, null, /搜打撤|撤离|搜刮/],
  ["objective-zone-control", M, null, /推塔|占点|据点|MOBA|三路/],
  ["pvp-zero-sum-duel", M, null, /竞技对战|排位赛|PVP|1v1|3v3|5v5/i],
  ["sandbox-emergent-affordance", W, null, /沙盒|开放世界/],
  ["exponential-multiplier-scaling", M, null, /放置(类|挂机|卡牌|RPG|手游|游戏|玩法)|挂机|离线收益|挂机收益/],
  ["combo-decay-meter", W, null, /音游|节奏/],
  ["rubber-banding-comeback", W, null, /道具赛|落后.{0,4}加速/]
];

/** Genres that mark a store entry as a tool rather than a game. */
const TOOL_GENRE = /^实用工具$|音频制作|设计.*插画|软件培训|动画.*建模|视频制作|照片编辑|^utilities$|audio production|design & illustration|software training|animation & modeling|video production|photo editing/i;

/** Hand-checked corrections and additions, keyed by app id. See data/chart-overrides.json. */
const additions = new Map();
for (const a of OVERRIDES.add) {
  if (!byId.has(a.id)) throw new Error(`chart override names an unknown mechanic: ${a.id}`);
  if (!a.source?.url || !a.note) throw new Error(`chart override for ${a.appId} (${a.id}) needs a note and a source URL`);
  additions.set(a.appId, [...(additions.get(a.appId) ?? []), a]);
}

/**
 * @param {{appId: number, name: string, nameZh?: string, description?: string, tags?: string[], genres?: string[], categories?: string[]}} game
 * @returns {{ id: string, strength: keyof typeof STRENGTHS, basis: string[] }[]} strongest first
 */
export function attributeGame(game) {
  const tags = (game.tags ?? []).map((t) => t.trim()).filter(Boolean);
  const text = [game.name ?? "", game.nameZh ?? "", game.description ?? "", (game.genres ?? []).join(" "), (game.categories ?? []).join(" ")].join(" \n ");
  const dropped = OVERRIDES.drop[String(game.appId)] ?? {};
  const found = new Map();

  const keep = (id, strength, basis) => {
    if (dropped[id]) return;
    const cur = found.get(id);
    if (!cur || STRENGTHS[strength].rank < STRENGTHS[cur.strength].rank) found.set(id, { id, strength, basis: [basis] });
    else if (cur.basis.length < 2 && !cur.basis.includes(basis)) cur.basis.push(basis);
  };

  for (const [id, strength, tagRe, textRe, opts = {}] of RULES) {
    if (!byId.has(id)) throw new Error(`attribution rule names an unknown mechanic: ${id}`);
    const within = opts.within ?? (strength === S ? 20 : 15);
    const at = tagRe ? tags.findIndex((t) => tagRe.test(t)) : -1;
    const tag = at !== -1 && at < within ? tags[at] : null;
    const m = textRe ? textRe.exec(text) : null;
    const needsBoth = Boolean(tagRe && textRe && opts.mode !== "either");
    if (needsBoth ? !(tag && m) : !(tag || m)) continue;
    if (tag) keep(id, strength, `标签「${tag}」`);
    if (m) {
      let basis = `简介或类型里的“${m[0]}”`;
      const around = text.slice(Math.max(0, m.index - 24), m.index + m[0].length + 24).replace(/\s+/g, " ").trim();
      if (around.length > m[0].length) basis += `：…${around}…`;
      keep(id, strength, basis);
    }
  }

  for (const a of additions.get(game.appId) ?? []) {
    keep(a.id, "sourced", a.note);
    const cur = found.get(a.id);
    if (cur?.strength === "sourced" && !cur.source) cur.source = a.source;
  }
  return [...found.values()].sort((a, b) => STRENGTHS[a.strength].rank - STRENGTHS[b.strength].rank || byId.get(a.id).layer.localeCompare(byId.get(b.id).layer));
}

/** Entries Steam types as "game" but that are really utilities; they get no mechanics. */
export const isTool = (game) => (game.genres ?? []).some((g) => TOOL_GENRE.test(g));

/** How many chart games carry each mechanic, per strength. Sourced, strong and mid count as "uses". */
export function mechanicCounts(games) {
  const counts = {};
  for (const g of games) {
    for (const a of g.uses ?? []) {
      counts[a.id] ??= { id: a.id, sourced: 0, strong: 0, mid: 0, weak: 0 };
      counts[a.id][a.strength] += 1;
    }
  }
  return Object.values(counts)
    .map((c) => ({ ...c, total: c.sourced + c.strong + c.mid }))
    .sort((a, b) => b.sourced + b.strong - (a.sourced + a.strong) || b.total - a.total);
}
