// Builds data/resources.json from the audit files produced by check-github.mjs and check-urls.mjs.
// Anything that was not returned by the GitHub API or did not answer HTTP 200 is either excluded or,
// for blocked sites, listed under "excluded" with the reason.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const load = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null);
const gh = load("audit/github-resources.json");
const webAudit = load("audit/web-resources.json");
const manual = load("audit/web-resources-manual.json")?.results ?? [];
if (!gh || !webAudit) throw new Error("run scripts/check-github.mjs and scripts/check-urls.mjs first");

const repoIndex = new Map();
for (const r of gh.repos ?? []) if (!r.missing) repoIndex.set(r.full_name, r);
for (const s of gh.searches ?? []) for (const it of s.items ?? []) if (it.full_name) repoIndex.set(it.full_name, it);

// [group, repo, what it is / why it is here]
const CURATED = [
  ["adjacent", "momowangOUO/game-mechanics-atlas", "和本站思路很接近的项目。它自己的介绍里写的是：127 项机制图解、513 款游戏，案例带出处。"],
  ["adjacent", "yanis-ghazi/Game-Mechanics-Classification-Steam", "把 Steam 的玩家标签整理成结构化的玩法分类。这是“词从玩家语料里来”的一个尝试。"],
  ["adjacent", "joergrech/The-RPG-Knowledge-Base", "给 RPG 设计师用的结构化知识库。"],
  ["list", "ellisonleao/magictools", "按环节分类的游戏开发资源清单：设计、美术、音频、测试、发行。找工具可以先来这里。"],
  ["list", "hzoo/awesome-gametalks", "按主题整理的游戏开发演讲清单。想找开发者自己讲设计，可以从这里入手。"],
  ["list", "Roobyx/awesome-game-design", "游戏设计的学习材料、案例和工具清单。"],
  ["list", "bytecauldron/awesome-level-design", "关卡设计专用的资源与工具清单。"],
  ["list", "dawdle-deer/awesome-learn-gamedev", "一份学习游戏开发的路线清单。"],
  ["list", "Calinou/awesome-gamedev", "偏工程侧的开源游戏开发资源清单。"],
  ["list", "mikewesthad/Game-Design-Document-Resources", "设计文档的模板与范例合集。"],
  ["tool", "inkle/ink", "写分支对话用的脚本语言，可以嵌进游戏引擎。"],
  ["tool", "YarnSpinnerTool/YarnSpinner", "对话和分支叙事工具，和 ink 属于同一类。"],
  ["tool", "klembot/twinejs", "用链接组织起来的交互叙事工具，不用写代码。"],
  ["tool", "Ludeme/Ludii", "把桌游规则写成可运行代码的通用系统。想知道一种玩法怎么被形式化，这里有很多现成例子。"],
  ["tool", "BorisTheBrave/grids", "网格的数学与布局：六边形、矩形，以及各种坐标之间的换算。"],
  ["tool", "mxgmn/WaveFunctionCollapse", "用波函数坍缩做约束满足式的程序化生成。"],
  ["engine", "godotengine/godot", "开源游戏引擎。"],
  ["engine", "phaserjs/phaser", "跑在浏览器里的 2D 游戏框架，适合快速做网页原型。"],
  ["engine", "melonjs/melonJS", "另一个浏览器 2D 游戏引擎。"],
  ["engine", "love2d/love", "用 Lua 写的小型 2D 游戏框架。"],
  ["engine", "nesbox/TIC-80", "一台幻想主机：在小屏幕、低限制的环境里做小游戏。"],
  ["engine", "gamedev-skills/awesome-gamedev-agent-skills", "给 AI 编程助手用的游戏开发技能合集，覆盖多个引擎。"],
  ["impl", "NetHack/NetHack", "开源的经典 roguelike。回合制、随机生成、大量系统交互的完整实现。"],
  ["impl", "BrogueCE/BrogueCE", "规则极简的 roguelike，适合读源码。"],
  ["impl", "angband/angband", "开源 roguelike，维护历史很长。"],
  ["impl", "OpenRA/OpenRA", "即时战略的重制引擎，含完整的单位与经济规则。"],
  ["impl", "OpenTTD/OpenTTD", "运输经营模拟的开源实现。"],
  ["impl", "id-Software/DOOM", "1993 年《DOOM》的原始源码。"],
  ["impl", "id-Software/Quake", "《Quake》的原始源码。"],
  ["impl", "diasurgical/devilution", "把《暗黑破坏神》重建为可读代码的项目。"],
  ["impl", "DFHack/dfhack", "《Dwarf Fortress》的模组与工具框架。"],
  ["algo", "lightvector/KataGo", "围棋 AI 的开源实现。"],
  ["algo", "LeelaChessZero/lc0", "国际象棋的开源神经网络引擎。"],
  ["algo", "anvaka/ngraph.path", "图上的寻路库。"],
  ["algo", "Habrador/Unity-Programming-Patterns", "在 Unity 里实现常见编程模式的示例合集。"],
  ["algo", "QianMo/Unity-Design-Pattern", "用 Unity C# 写的设计模式与游戏编程模式示例。"],
  ["algo", "Unity-Technologies/game-programming-patterns-demo", "Unity 官方的游戏编程模式示例工程。"],
  ["data", "dgarijo/VideoGameOntology", "协作开发的电子游戏本体。"],
  ["data", "pyjamads/UnityVGDL", "电子游戏描述语言（VGDL）在 Unity 里的实现。"],
  ["data", "lcosmin/boardgamegeek", "访问 BoardGameGeek 数据的 Python 库。"],
  ["data", "leomaurodesenv/game-datasets", "游戏数据集与 AI 工具的清单。"]
];

const WEB_NOTES = {
  theory: {
    "mda-2004": "MDA 框架的原始论文：机制、动态、体验三层，以及八种游戏体验。本站的“体验标签”用的就是它的词。",
    "gameplay-design-patterns": "Björk 等人维护的玩法设计模式集合。本站每个条目按“问题、规则、参数”来写，参考了它的结构。",
    "mit-rules-of-play": "Salen 与 Zimmerman 的教科书，讨论规则、意义和系统。",
    "mit-uncertainty": "Costikyan 论不确定性在游戏里的作用。",
    "mit-characteristics": "从桌游出发讨论运气、技巧和游戏结构。",
    "doi-sdt-2006": "用自我决定理论解释游戏动机的实证论文。",
    "digra-library": "游戏研究协会的论文库。"
  },
  primary: {
    "gdc-vault": "GDC 演讲的官方存档。很多设计意图最早的公开陈述在这里。",
    "game-developer": "原 Gamasutra。深度文章和开发者复盘。",
    "lost-garden": "Daniel Cook 的博客，写学习和技能原子那一类主题。",
    sirlin: "关于对抗性游戏设计的长文。",
    "lol-patch-notes": "《英雄联盟》的官方补丁说明，是带日期的数值调整记录。",
    "dota2-patches": "《Dota 2》的官方补丁历史。",
    "nintendo-ir": "任天堂披露的主力作品出货数据。规模类的断言应该引这里，而不是引二手报道。",
    cedec: "日本的 CEDEC 大会。",
    "tencent-gi": "腾讯游戏学堂，中文的开发者文章和课程。",
    indienova: "中文独立游戏社区。",
    gcores: "机核，中文的游戏文化内容。",
    nppa: "国家新闻出版署。抽卡概率公示、未成年人游戏时长这些规定的发布机构。"
  },
  database: { ludii: "Ludii 项目的网站，可以在线试玩它形式化过的桌游。", roguebasin: "roguelike 开发 wiki。" },
  tool: {
    redblob: "用可以拖动的图讲解游戏里的常用算法：寻路、六边形、程序化生成。",
    gpp: "《Game Programming Patterns》的在线全文。",
    machinations: "画游戏经济图的工具。",
    "balance-concepts": "Ian Schreiber 的游戏平衡课程笔记。"
  },
  ui: {
    "interface-in-game": "按游戏和界面类型整理的真实游戏界面截图与录屏。",
    "game-a11y": "游戏可访问性指南，按门槛分级。"
  }
};
const WEB_GROUPS = {
  theory: ["mda-2004", "gameplay-design-patterns", "mit-rules-of-play", "mit-uncertainty", "mit-characteristics", "doi-sdt-2006", "digra-library"],
  primary: ["gdc-vault", "game-developer", "lost-garden", "sirlin", "lol-patch-notes", "dota2-patches", "nintendo-ir", "cedec", "tencent-gi", "indienova", "gcores", "nppa"],
  database: ["ludii", "roguebasin"],
  tool: ["redblob", "gpp", "machinations", "balance-concepts"],
  ui: ["interface-in-game", "game-a11y"]
};

const DESIGN = [
  ["radix-ui/colors", 1775, "MIT", "十二阶语义色阶的思路：背景、边框、文字各有固定档位。本站的色值是自建的，沿用了这种分档方式。"],
  ["adobe/leonardo", 2219, "Apache-2.0", "按对比度生成主题。本站用脚本实测了 38 组配色的对比度，要求都不低于 4.5 : 1。"],
  ["primer/css", 13068, "MIT", "小字号、等宽数字、克制的描边。表格里的数字对齐用的是等宽数字。"],
  ["carbon-design-system/carbon", 9694, "Apache-2.0", "把信息密度当成设计参数；标题层级编号化。"],
  ["palantir/blueprint", 22283, "Apache-2.0", "深色优先、等宽数字、紧凑的数据表。"],
  ["ant-design/ant-design", 100574, "MIT", "八像素基准网格，以及表单控件的尺寸档位。"],
  ["mui/material-ui", 99483, "MIT", "用叠加一层透明度来表达悬停和按下，而不是换一种颜色。"],
  ["microsoft/fluentui", 20473, "NOASSERTION", "焦点环和键盘可达性的处理方式。"],
  ["elastic/eui", 6389, "NOASSERTION", "高密度数据表的行高与对齐。"],
  ["tremorlabs/tremor", 3782, "Apache-2.0", "图表只留必要的网格线和刻度。"],
  ["apache/echarts", 67937, "Apache-2.0", "参考它坐标轴和提示的克制程度。本站的图表是手写的 SVG。"],
  ["motiondivision/motion", 36369, "MIT", "动效只动位移和透明度；时长分成快、中、慢三档。"],
  ["argyleink/open-props", 5605, "MIT", "用 CSS 变量集中管理尺寸和缓动曲线。"],
  ["w3c/aria-practices", 1372, "NOASSERTION", "章节导航、分段按钮、展开折叠的无障碍写法。"],
  ["tailwindlabs/tailwindcss", 99156, "MIT", "借鉴了工具类的命名习惯，没有使用框架本身。"],
  ["shadcn-ui/ui", 130534, "MIT", "反面参考：它是目前最容易被一眼认出来的模板外观。本站刻意避开。"],
  ["chakra-ui/chakra-ui", 40796, "MIT", "看过，没有直接采用。"],
  ["mantinedev/mantine", 32109, "MIT", "看过，没有直接采用。"],
  ["saadeghi/daisyui", 43193, "MIT", "看过，没有直接采用。"],
  ["grommet/grommet", 8350, "Apache-2.0", "看过，没有直接采用。"],
  ["kiwicom/orbit", 1436, "MIT", "看过，没有直接采用。"],
  ["element-plus/element-plus", 27905, "MIT", "看过，没有直接采用。"],
  ["arco-design/arco-design", 5789, "MIT", "看过，没有直接采用。"],
  ["DouyinFE/semi-design", 10723, "NOASSERTION", "看过，没有直接采用。"],
  ["Shopify/polaris", 6144, "NOASSERTION", "看过，没有直接采用。"],
  ["material-components/material-components-web", 17020, "MIT", "看过，没有直接采用。"],
  ["radix-ui/primitives", 19784, "MIT", "看过，没有直接采用。"],
  ["primer/primitives", 425, "MIT", "看过，没有直接采用。"]
];

const EXCLUDED = [
  { name: "BoardGameGeek 的机制分类和数据接口文档", reason: "站点拦截了自动访问。需要人工确认后再收录。" },
  { name: "MobyGames、IGDB、SteamDB", reason: "站点拦截了自动访问。需要人工确认后再收录。" },
  { name: "The Cutting Room Floor", reason: "站点拦截了自动访问。需要人工确认后再收录。" },
  { name: "The Game UI Database", reason: "站点拦截了自动访问。需要人工确认后再收录。" },
  { name: "Wikidata 的电子游戏条目", reason: "访问时被限流，没有确认。" },
  { name: "GameLook", reason: "访问时连接被重置，没有确认。" },
  { name: "柏林诠释（roguelike 定义）", reason: "访问时连接中断，没有确认。" },
  { name: "TrueSkill 2 论文", reason: "原先记下的 DOI 并不存在，已剔除。" },
  { name: "GDC 的 YouTube 频道", reason: "原先记下的频道地址返回 404，已剔除。" }
];

const github = CURATED.filter(([, repo]) => repoIndex.has(repo)).map(([group, repo, note]) => {
  const r = repoIndex.get(repo);
  return { group, repo, url: `https://github.com/${r.full_name ?? repo}`, note, stars: r.stars ?? r.stargazers_count ?? 0, license: r.license ?? null, pushed: r.pushed_at ?? "" };
});

const webResults = new Map(webAudit.results.map((r) => [r.id, r]));
for (const r of manual) if (r.status === 200) webResults.set(r.id, { ...webResults.get(r.id), ...r, viaBrowser: true });
const web = [];
for (const [group, ids] of Object.entries(WEB_GROUPS)) {
  for (const id of ids) {
    const r = webResults.get(id);
    if (!r || r.status !== 200) continue; // listed under "excluded" below
    web.push({ group, id, title: r.title, url: r.finalUrl || r.url, note: WEB_NOTES[group][id] ?? "", viaBrowser: Boolean(r.viaBrowser) });
  }
}

// Anything that was checked and did not come back clean goes on the excluded list, so the gap is visible.
const missing = [];
for (const [group, ids] of Object.entries(WEB_GROUPS)) {
  for (const id of ids) {
    const r = webResults.get(id);
    if (r && r.status !== 200 && !EXCLUDED.some((e) => e.name === r.title)) missing.push({ name: r.title, reason: `自动访问返回 ${r.status === 0 ? "连接错误" : `HTTP ${r.status}`}，没有收录。` });
  }
}

const design = DESIGN.map(([repo, stars, license, took]) => ({ repo, url: `https://github.com/${repo}`, stars, license, took }));

writeFileSync(
  "data/resources.json",
  JSON.stringify(
    {
      githubCheckedAt: gh.checkedAt,
      webCheckedAt: web ? new Date().toISOString() : "",
      note: "Only items returned by the GitHub REST API or fetched with HTTP 200 are listed. Excluded items carry the reason.",
      github,
      web,
      design,
      excluded: [...EXCLUDED, ...missing]
    },
    null,
    1
  )
);
console.log(`github ${github.length} (skipped ${CURATED.length - github.length}: ${CURATED.filter(([, repo]) => !repoIndex.has(repo)).map(([, r]) => r).join(", ") || "none"})`);
console.log(`web ${web.length}, design ${design.length}, excluded ${EXCLUDED.length + missing.length}`);
