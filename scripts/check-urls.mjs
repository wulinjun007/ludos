// Verifies candidate reference URLs by actually fetching them. No credentials are used.
// A resource only enters the resources page with the status recorded here.
import { writeFileSync, mkdirSync } from "node:fs";

export const CANDIDATES = [
  // Theory & research
  { id: "mda-2004", cat: "theory", title: "MDA: A Formal Approach to Game Design and Game Research (Hunicke, LeBlanc, Zubek)", url: "https://www.cs.northwestern.edu/~hunicke/MDA.pdf" },
  { id: "gameplay-design-patterns", cat: "theory", title: "Gameplay Design Patterns collection (Björk et al.)", url: "https://www.gameplaydesignpatterns.org/" },
  { id: "mit-rules-of-play", cat: "theory", title: "Rules of Play (MIT Press)", url: "https://mitpress.mit.edu/9780262240451/rules-of-play/" },
  { id: "mit-uncertainty", cat: "theory", title: "Uncertainty in Games (MIT Press)", url: "https://mitpress.mit.edu/9780262018968/uncertainty-in-games/" },
  { id: "mit-characteristics", cat: "theory", title: "Characteristics of Games (MIT Press)", url: "https://mitpress.mit.edu/9780262017138/characteristics-of-games/" },
  { id: "doi-sdt-2006", cat: "theory", title: "The motivational pull of video games: A self-determination theory approach (2006)", url: "https://doi.org/10.1007/s11031-006-9051-8" },
  { id: "doi-trueskill2", cat: "theory", title: "TrueSkill 2: An improved Bayesian skill rating system (2018)", url: "https://doi.org/10.1038/s41586-018-0277-1" },
  { id: "digra-library", cat: "theory", title: "DiGRA Digital Library", url: "https://digra.org/digital-library/" },
  // Primary-source hubs (developer accounts)
  { id: "gdc-vault", cat: "primary", title: "GDC Vault", url: "https://www.gdcvault.com/" },
  { id: "gdc-youtube", cat: "primary", title: "GDC (official YouTube channel)", url: "https://www.youtube.com/@Gdconf" },
  { id: "game-developer", cat: "primary", title: "Game Developer (formerly Gamasutra)", url: "https://gamedeveloper.com/" },
  { id: "lost-garden", cat: "primary", title: "Lost Garden (Daniel Cook)", url: "https://lostgarden.com/" },
  { id: "sirlin", cat: "primary", title: "Sirlin.net — game design articles", url: "https://www.sirlin.net/" },
  { id: "lol-patch-notes", cat: "primary", title: "League of Legends patch notes", url: "https://www.leagueoflegends.com/en-us/news/tags/patch-notes/" },
  { id: "dota2-patches", cat: "primary", title: "Dota 2 patch history", url: "https://www.dota2.com/patches" },
  { id: "nintendo-ir", cat: "primary", title: "Nintendo IR — software sell-in data", url: "https://www.nintendo.co.jp/ir/en/finance/software/index.html" },
  { id: "tcrf", cat: "primary", title: "The Cutting Room Floor (game internals research)", url: "https://tcrf.net/" },
  { id: "cedec", cat: "primary", title: "CEDEC (Japan)", url: "https://cedec.cesa.or.jp/" },
  { id: "tencent-gi", cat: "primary", title: "腾讯游戏学堂", url: "https://gameinstitute.tencent.com/" },
  { id: "indienova", cat: "primary", title: "indienova", url: "https://indienova.com/" },
  { id: "gcores", cat: "primary", title: "机核 GCORES", url: "https://www.gcores.com/" },
  { id: "gamelook", cat: "primary", title: "GameLook", url: "https://www.gamelook.com.cn/" },
  { id: "nppa", cat: "primary", title: "国家新闻出版署", url: "https://www.nppa.gov.cn/" },
  // Databases & taxonomies
  { id: "bgg-mechanics", cat: "data", title: "BoardGameGeek — board game mechanics", url: "https://boardgamegeek.com/browse/boardgamemechanics" },
  { id: "bgg-api", cat: "data", title: "BoardGameGeek XML API2 documentation", url: "https://boardgamegeek.com/wiki/page/BGG_XML_API2" },
  { id: "mobygames", cat: "data", title: "MobyGames", url: "https://www.mobygames.com/" },
  { id: "igdb", cat: "data", title: "IGDB", url: "https://www.igdb.com/" },
  { id: "wikidata-videogame", cat: "data", title: "Wikidata — video game (Q7889)", url: "https://www.wikidata.org/wiki/Q7889" },
  { id: "steam-tags", cat: "data", title: "Steam — user-applied tags", url: "https://store.steampowered.com/tags/" },
  { id: "steamdb", cat: "data", title: "SteamDB", url: "https://steamdb.info/" },
  { id: "roguebasin", cat: "data", title: "RogueBasin — roguelike development wiki", url: "https://www.roguebasin.com/index.php/Main_Page" },
  { id: "berlin-interpretation", cat: "data", title: "Berlin Interpretation (roguelike definition)", url: "https://www.roguebasin.com/index.php/Berlin_Interpretation" },
  { id: "ludii", cat: "data", title: "Ludii — Digital Ludeme Project", url: "https://ludii.games/" },
  // Tools & method
  { id: "redblob", cat: "tool", title: "Red Blob Games — interactive algorithm explanations", url: "https://www.redblobgames.com/" },
  { id: "gpp", cat: "tool", title: "Game Programming Patterns (online book)", url: "https://gameprogrammingpatterns.com/" },
  { id: "machinations", cat: "tool", title: "Machinations — game economy diagramming", url: "https://machinations.io/" },
  { id: "balance-concepts", cat: "tool", title: "Game Balance Concepts (Ian Schreiber)", url: "https://gamebalanceconcepts.wordpress.com/" },
  // UI / UX
  { id: "game-ui-database", cat: "ui", title: "The Game UI Database", url: "https://www.gameuidatabase.com/" },
  { id: "interface-in-game", cat: "ui", title: "Interface In Game", url: "https://interfaceingame.com/" },
  { id: "game-a11y", cat: "ui", title: "Game Accessibility Guidelines", url: "https://gameaccessibilityguidelines.com/" },
];

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const clean = (s) => (s ?? "").replace(/\s+/g, " ").trim();

async function check(r) {
  try {
    const res = await fetch(r.url, { headers: { "User-Agent": UA, Accept: "text/html,*/*;q=0.8" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
    const ct = res.headers.get("content-type") ?? "";
    let title = "";
    if (ct.includes("html")) {
      const text = await res.text();
      title = clean((text.match(/<title[^>]*>([^<]*)<\/title>/i) ?? [])[1]);
    } else {
      await res.arrayBuffer();
    }
    return { ...r, status: res.status, finalUrl: res.url, contentType: ct.split(";")[0], title };
  } catch (e) {
    return { ...r, status: 0, error: String(e?.cause?.code ?? e?.name ?? e) };
  }
}

const results = [];
const queue = [...CANDIDATES];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) results.push(await check(queue.shift()));
}));
results.sort((a, b) => CANDIDATES.findIndex((c) => c.id === a.id) - CANDIDATES.findIndex((c) => c.id === b.id));

mkdirSync("audit", { recursive: true });
writeFileSync("audit/web-resources.json", JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 1));

const ok = results.filter((r) => r.status === 200);
console.log(`HTTP 200: ${ok.length} / ${results.length}\n`);
for (const r of results) {
  console.log(`${r.status === 200 ? "OK  " : "FAIL"} ${String(r.status).padEnd(4)} ${r.id.padEnd(22)} ${r.title.slice(0, 70)}${r.status !== 200 ? "   " + (r.error ?? "") : ""}`);
}
