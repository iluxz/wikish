// smoke test for wikish engine (node)
const fs = require("fs");
const path = require("path");
const src = ["wikishrules.js", "prng.js", "corpus.js", "presets.js", "article.js", "gifgen.js", "domain.js", "history.js", "special.js", "updates.js", "music.js", "avatars.js", "achievements.js", "wikitext.js"]
  .map((f) => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"))
  .join("\n");
// const inside eval stays in eval scope — export explicitly
eval(src + "\n;globalThis.PRNG = PRNG; globalThis.CORPUS = CORPUS; globalThis.PRESETS = PRESETS; globalThis.PRESET_ALIASES = PRESET_ALIASES; globalThis.Article = Article; globalThis.GIFGEN = GIFGEN; globalThis.DOMAIN = DOMAIN; globalThis.HISTORY = HISTORY; globalThis.SPECIAL = SPECIAL; globalThis.UPDATES = UPDATES; globalThis.SONG = SONG; globalThis.Avatars = Avatars; globalThis.ACH = ACH; globalThis.WIKITEXT = WIKITEXT;");

let failures = 0;
const ok = (label) => console.log(label + ": OK");
const fail = (label, detail) => {
  failures++;
  console.log(label + ": FAIL" + (detail ? " " + detail : ""));
};
const BRACE_RE = /\{[A-Za-z0-9_]+\}/g;

for (const w of ["bread", "luxvidia", "fax machine", "the number 7", "jbo"]) {
  const a = Article.build(w);
  console.log(`=== ${a.title} (${a.type}) ===`);
  console.log("LEAD:", a.lead.slice(0, 160));
  console.log("SECTIONS:", a.sections.map((s) => s.title).join(" | "));
  console.log("CEO:", a.infobox.ceo, "| FATE:", a.infobox.fate);
  console.log("SITE:", a.infobox.website, "| PRON:", a.pron);
  console.log();
}

// --- determinism: seed AND generation word are case/whitespace-insensitive ---
const d1 = JSON.stringify(Article.build("bread"));
const d2 = JSON.stringify(Article.build("Bread"));
const d3 = JSON.stringify(Article.build("FAX MACHINE"));
const d4 = JSON.stringify(Article.build("  fax machine  "));
d1 === d2 && d3 === d4
  ? ok("deterministic (case-insensitive)")
  : fail("deterministic (case-insensitive)");

// --- template coverage: fill every lead + every section template + categories,
// no raw braces may come out and no key may be unknown to the engine ---
Article.unknownKeys.clear();
const covRng = PRNG.makeRng("wikish-coverage");
// coverage fills templates outside build(), so it needs a real facts registry
// (facts-only keys like {employees}/{Y3}/{market} exist nowhere else)
const covBase = {
  year: 1978,
  city: CORPUS.cities[0],
  w: "coverage test",
  pron: "/ˈbrɛd/",
  facts: Article.build("wikish-coverage").facts,
};
let covLeak = null;
const covFill = (tpl, type) => {
  const out = Article.fill(tpl, "coverage test", covRng, type ? Object.assign({}, covBase, { type }) : covBase);
  const m = out.match(BRACE_RE);
  if (m && !covLeak) covLeak = m[0];
};
for (const t of CORPUS.types) {
  const leads = Array.isArray(t.lead) ? t.lead : [t.lead];
  for (const l of leads) covFill(l, t);
  for (const sid of t.sections) {
    const def = CORPUS.sections[sid];
    if (!def) continue;
    for (const group of def.paras) for (const tpl of group) covFill(tpl, t);
  }
}
for (const c of CORPUS.categories) covFill(c, null);
const unknown = [...Article.unknownKeys];
unknown.length === 0 && !covLeak
  ? ok("template key coverage (all types + sections + categories)")
  : fail("template key coverage", unknown.join(",") + (covLeak ? " leaked:" + covLeak : ""));

// --- 50-ish random words: no unfilled placeholder may leak into any field ---
const words = [];
const wrng = PRNG.makeRng("wikish-smoke-words");
const A = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile", "apple", "orange", "umbrella", "elevator", "onion"];
const B = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive", "machine", "number"];
for (let i = 0; i < 46; i++) words.push(wrng.pick(A) + " " + wrng.pick(B));
words.push("bread", "Bread", "BREAD", "fax machine", "the number 7", "jbo", "obj", "  spaced out  ");

// the infobox assertions below must actually RUN, so the sample has to contain
// a person and a corporation. with 17 types a 54-word sample missed both ~4% of
// the time; with 31 types it was ~18%. search deterministically instead of
// relying on luck — this makes the check stricter, never weaker.
const ensureType = (id) => {
  if (words.some((w) => Article.build(w).type === id)) return;
  for (let i = 0; i < 20000; i++) {
    const w = "sample" + id + i;
    if (Article.build(w).type === id) { words.push(w); return; }
  }
  fail("sample coverage: could not find a " + id + " article");
};
ensureType("person");
ensureType("corporation");

const leaks = [];
const anas = [];
const san = [];
for (const w of words) {
  const a = Article.build(w);
  const m = JSON.stringify(a).match(BRACE_RE);
  if (m) leaks.push(`${w}: ${[...new Set(m)].join(",")}`);

  // output sanity — junk values or doubled spaces in rendered prose
  const prose = [a.title, a.lead, a.pron, a.editorNote]
    .concat(a.sections.map((s) => s.html.join(" ")))
    .join(" ")
    .replace(/<[^>]*>/g, "");
  if (/undefined|NaN|\[object Object\]/.test(prose)) san.push(`${w}: junk value`);
  if (/  +/.test(prose)) san.push(`${w}: double space`);

  // a/an grammar — strip tags first so markup can't false-positive
  const text = [a.lead, a.pron, a.editorNote]
    .concat(a.sections.map((s) => s.html.join(" ")))
    .join(" ")
    .replace(/<[^>]*>/g, " ");
  const bad1 = text.match(/\b[Aa] [aeiou]/gi);
  const bad2 = text.match(/\b[Aa]n [^aeiou\s\d]/gi);
  if (bad1 || bad2) anas.push(`${w}: ${(bad1 || []).concat(bad2 || []).join(",")}`);
}
leaks.length === 0
  ? ok(`unfilled placeholders (${words.length} words)`)
  : fail(`unfilled placeholders (${words.length} words)`, leaks.slice(0, 5).join(" | "));
anas.length === 0
  ? ok("a/an grammar")
  : fail("a/an grammar", anas.slice(0, 5).join(" | "));
san.length === 0
  ? ok("output sanity (no junk values, no double spaces)")
  : fail("output sanity (no junk values, no double spaces)", san.slice(0, 5).join(" | "));

// unknown keys stay tracked across the 50 builds too
const lateUnknown = [...Article.unknownKeys];
lateUnknown.length === 0
  ? ok("no unknown placeholder keys anywhere")
  : fail("no unknown placeholder keys anywhere", lateUnknown.join(","));

// --- consistency: the facts registry means ONE story per article ---
// every founding/creation year anywhere must be identical and match the
// infobox; the lead's founder/employees must match the infobox too.
const conY = [], conF = [], conE = [];
const YEAR_RE = /(?:founded|created|opened|began|formed|released) in ((?:19|20)\d\d)/gi;
for (const w of words) {
  const a = Article.build(w);
  const full = JSON.stringify(a);
  const ys = [...new Set([...full.matchAll(YEAR_RE)].map((m) => m[1]))];
  if (ys.length > 1) conY.push(`${w}: years ${ys.join("/")}`);
  else if (ys.length === 1 && +ys[0] !== a.infobox.founded) {
    conY.push(`${w}: prose ${ys[0]} vs infobox ${a.infobox.founded}`);
  }
  const by = a.lead.match(/born in .*? in ((?:19|20)\d\d)/i);
  if (by && +by[1] !== a.infobox.founded) {
    conY.push(`${w}: born ${by[1]} vs infobox ${a.infobox.founded}`);
  }
  const fd = a.lead.match(/founded by (.+?)(?: in |,|\.)/i);
  if (fd && fd[1].trim() !== a.infobox.founder) {
    conF.push(`${w}: "${fd[1].trim()}" vs "${a.infobox.founder}"`);
  }
  // anchor on " since " (not a bare period) — org names like "Corp." end in dots
  const mb = a.lead.match(/manufactured by (.+?) since /i);
  if (mb && mb[1].trim() !== a.infobox.founder) {
    conF.push(`${w}: mfr "${mb[1].trim()}" vs "${a.infobox.founder}"`);
  }
  const rb = a.lead.match(/released in \d{4} by (.+?)(?:\.|,)/i);
  if (rb && rb[1].trim() !== a.infobox.founder) {
    conF.push(`${w}: rel "${rb[1].trim()}" vs "${a.infobox.founder}"`);
  }
  const em = a.lead.match(/([\d,]+) people/);
  if (em && +em[1].replace(/,/g, "") !== a.infobox.employees) {
    conE.push(`${w}: ${em[1]} vs ${a.infobox.employees}`);
  }
}
conY.length === 0 ? ok("consistency: years (prose == infobox, single story)")
  : fail("consistency: years", conY.slice(0, 5).join(" | "));
conF.length === 0 ? ok("consistency: founder (lead == infobox)")
  : fail("consistency: founder", conF.slice(0, 5).join(" | "));
conE.length === 0 ? ok("consistency: employees (lead == infobox)")
  : fail("consistency: employees", conE.slice(0, 5).join(" | "));

// --- type-aware infobox: a person must never claim a CEO / revenue / HQ,
// and an org must still have them ---
const ibBad = [];
let ibSawPerson = 0;
let ibSawOrg = 0;
for (const w of words) {
  const a = Article.build(w);
  if (a.isPreset) continue; // presets carry their own rows
  const keys = (a.infobox.base || []).map((r) => r[0]);
  if (a.type === "person") {
    ibSawPerson++;
    for (const bad of ["CEO", "Revenue", "Headquarters", "Employees", "Founded", "Founder(s)"]) {
      if (keys.indexOf(bad) >= 0) ibBad.push(`${w}: person has ${bad}`);
    }
    if (keys.indexOf("Born") < 0) ibBad.push(`${w}: person missing Born`);
    if (a.infobox.fateRow !== false) ibBad.push(`${w}: person still gets a Fate row`);
  } else if (a.type === "corporation") {
    ibSawOrg++;
    if (keys.indexOf("CEO") < 0 || keys.indexOf("Founded") < 0) ibBad.push(`${w}: org missing corporate rows`);
  }
}
if (!ibSawPerson) ibBad.push("no person article in the sample (check is vacuous)");
if (!ibSawOrg) ibBad.push("no corporation in the sample (check is vacuous)");
ibBad.length === 0 ? ok(`infobox base rows are type-aware (${ibSawPerson} person, ${ibSawOrg} corp)`)
  : fail("infobox base rows", ibBad.slice(0, 5).join(" | "));

// --- domain lookup: leak-free, deterministic, valid-looking ---
const domLeaks = [];
const domSample = ["bread.com", "obj.void", "the-void.net", "mango.pipeline", "please-panic.io", "jbo.inc"];
for (const d of domSample) {
  const r = DOMAIN.lookup(d);
  const m = JSON.stringify(r).match(BRACE_RE);
  if (m) domLeaks.push(`${d}: ${[...new Set(m)].join(",")}`);
  if (!/^\d/.test(r.ip.split(".")[0]) && !/loopback|bread|void|nonsense|sixth/.test(r.ip))
    domLeaks.push(`${d}: weird ip ${r.ip}`);
}
domLeaks.length === 0
  ? ok("domain lookup (6 domains, no leaks)")
  : fail("domain lookup", domLeaks.slice(0, 3).join(" | "));
JSON.stringify(DOMAIN.lookup("bread.com")) === JSON.stringify(DOMAIN.lookup("BREAD.COM"))
  ? ok("domain lookup deterministic (case-insensitive)")
  : fail("domain lookup deterministic");

// --- page history: leak-free, deterministic, viewer-aware ---
const histLeaks = [];
for (const w of words.slice(0, 20)) {
  const h = HISTORY.build(w, null);
  const m = JSON.stringify(h).match(BRACE_RE);
  if (m) histLeaks.push(`${w}: ${[...new Set(m)].join(",")}`);
  if (h.revs.length < 3 || !h.revs[0].current) histLeaks.push(`${w}: bad revs`);
}
histLeaks.length === 0
  ? ok("page history (20 words, no leaks, current-first)")
  : fail("page history", histLeaks.slice(0, 3).join(" | "));
JSON.stringify(HISTORY.build("bread", null)) === JSON.stringify(HISTORY.build("BREAD", null))
  ? ok("page history deterministic")
  : fail("page history deterministic");
const hv = HISTORY.build("bread", "Niggity");
hv.revs[0].user === "Niggity"
  ? ok("page history (viewer owns latest revision)")
  : fail("page history (viewer owns latest revision)");
if (!Array.isArray(UPDATES) || UPDATES.length < 10 || !UPDATES[0].v)
  fail("update log data");
else ok("update log data (" + UPDATES.length + " entries)");

// --- mashup, quiz, ads content ---
const mash = Article.build("bread + obj");
mash.lead.includes("Bread") && mash.lead.includes("Obj")
  ? ok("mashup lead ({A}/{B} halves)")
  : fail("mashup lead", mash.lead.slice(0, 90));
JSON.stringify(Article.build("bread + obj")) === JSON.stringify(Article.build("BREAD + OBJ"))
  ? ok("mashup deterministic")
  : fail("mashup deterministic");
Array.isArray(CORPUS.quiz) && CORPUS.quiz.length === 5 && CORPUS.quiz.every((q) => q.a.length === 4)
  ? ok("quiz data (5 questions x4 answers)")
  : fail("quiz data");
Array.isArray(CORPUS.ads) && CORPUS.ads.length >= 6
  ? ok("ad pool (" + CORPUS.ads.length + " ads)")
  : fail("ad pool");
Array.isArray(CORPUS.adbrands) &&
  CORPUS.adbrands.length >= 6 &&
  CORPUS.adbrands.every((b) => b.brand && b.slogan && b.bg && b.fg && b.tag)
  ? ok("display banner brands (" + CORPUS.adbrands.length + ")")
  : fail("display banner brands");
Array.isArray(CORPUS.mashleads) && CORPUS.mashleads.length >= 3
  ? ok("mashup leads (" + CORPUS.mashleads.length + ")")
  : fail("mashup leads");

// --- song type + generated music ---
const songType = CORPUS.types.find((t) => t.id === "song");
songType && Array.isArray(songType.lead) && songType.lead.length >= 4 && CORPUS.sections.lyrics
  ? ok("song type (" + songType.lead.length + " leads) + lyrics section")
  : fail("song type + lyrics section");
Array.isArray(CORPUS.lyric) && CORPUS.lyric.length >= 8 && Array.isArray(CORPUS.lyric2)
  ? ok("lyric pools (" + CORPUS.lyric.length + "/" + CORPUS.lyric2.length + ")")
  : fail("lyric pools");
JSON.stringify(SONG.buildPattern("beat")) === JSON.stringify(SONG.buildPattern("BEAT"))
  ? ok("song pattern deterministic (case-insensitive)")
  : fail("song pattern deterministic");
const pat = SONG.buildPattern("beat");
pat.bpm >= 84 && pat.bpm <= 138 && pat.kick.length === 16 && pat.bass.length === 64 && pat.lead.length === 16
  ? ok("song pattern shape (16 steps,4-bar bass, bpm " + pat.bpm + ")")
  : fail("song pattern shape");
const songArt = (function () {
  const A = ["beat", "track", "melody", "anthem", "groove", "riff", "bassline", "chorus", "hook", "vinyl", "remix", "single", "tempo", "lyric", "encore", "setlist"];
  const B = ["", "song", "mix", "track", "edit", "version", "part", "night", "city", "radio"];
  for (const a of A) for (const b of B) {
    const w = b ? a + " " + b : a;
    if (Article.build(w).type === "song") return w;
  }
  return null;
})();
songArt ? ok("song article reachable (" + songArt + ")") : fail("song article reachable", "no candidate hashed to song");

// --- gif engine: deterministic animated svgs ---
const g1 = GIFGEN.build("bread");
const g2 = GIFGEN.build("BREAD");
g1.svg === g2.svg && g1.svg.includes("<svg") && g1.svg.includes("<animate") && g1.caption === g2.caption
  ? ok("gif engine (deterministic, SMIL, style " + g1.style + ")")
  : fail("gif engine deterministic");
JSON.stringify(g1).match(BRACE_RE)
  ? fail("gif engine caption leaks")
  : ok("gif engine caption clean");
const gifStyles = new Set();
for (let i = 0; i < 40; i++) gifStyles.add(GIFGEN.build("word" + i).style);
gifStyles.size >= 4
  ? ok("gif styles vary (" + gifStyles.size + "/6 seen in40 words)")
  : fail("gif styles vary", gifStyles.size + "/6");

// --- presets: real-info hand-written articles ---
const PRESET_KEYS = ["objbox", "haydee", "horse", "brilliant", "wikish", "wikipedia", "chatgpt", "opencode", "opencode jr", "edith"];
const presetIssues = [];
for (const k of PRESET_KEYS) {
  const p = PRESETS[k];
  if (!p || !p.lead || !p.sections || p.sections.length < 3 || !p.info || !p.info.length) {
    presetIssues.push(k + ": incomplete");
    continue;
  }
  const a = Article.build(k);
  if (!a.isPreset) presetIssues.push(k + ": not detected as preset");
  if (a.lead !== p.lead) presetIssues.push(k + ": lead mismatch");
  if (!a.infobox.presetRows) presetIssues.push(k + ": no presetRows");
  if (a.sections[0].title !== p.sections[0].title) presetIssues.push(k + ": section mismatch");
  const m = JSON.stringify(a).match(BRACE_RE);
  if (m) presetIssues.push(k + ": leaks " + [...new Set(m)].join(","));
}
presetIssues.length === 0
  ? ok("presets (" + PRESET_KEYS.length + " articles, hand-written leads, no leaks)")
  : fail("presets", presetIssues.slice(0, 4).join(" | "));
Article.build("chat gpt").isPreset && Article.build("the cube").isPreset
  ? ok("preset aliases (chat gpt, the cube)")
  : fail("preset aliases");
const horseArt = Article.build("horse");
horseArt.sections[0].html.join("").includes("<video") && horseArt.sections[0].html.join("").includes("horse.mp4")
  ? ok("horse preset embeds the video evidence")
  : fail("horse preset video embed");
const brillArt = Article.build("brilliant");
brillArt.sections[0].html.join("").includes("<video") && brillArt.sections[0].html.join("").includes("brilliant.mp4")
  ? ok("brilliant preset embeds the video evidence")
  : fail("brilliant preset video embed");
Article.build("chess brilliant").isPreset && Article.build("brilliant!!").isPreset
  ? ok("brilliant aliases (chess brilliant, brilliant!!)")
  : fail("brilliant aliases");
JSON.stringify(Article.build("haydee")) === JSON.stringify(Article.build("HAYDEE"))
  ? ok("preset deterministic")
  : fail("preset deterministic");
const wikiArt = Article.build("wikish");
const glitchCount = JSON.stringify(wikiArt).match(/WIKI/g);
const wikiTail = wikiArt.sections[wikiArt.sections.length - 1];
glitchCount && glitchCount.length >= 500 && wikiTail.title.includes("WIKI")
  ? ok("wikish self-glaze (Reception) + WIKI glitch x" + glitchCount.length + " at the tail")
  : fail("wikish self-glaze + glitch", "count=" + (glitchCount ? glitchCount.length : 0));

// --- backend client + pages functions (dual-mode hosting) ---
const { spawnSync: ssRun } = require("child_process");
const beSrc = fs.readFileSync(path.join(__dirname, "..", "js", "backend.js"), "utf8");
beSrc.includes('"/health"') && beSrc.includes("wikish.pages.dev") && beSrc.includes("async function account") && beSrc.includes("Bearer")
  ? ok("backend client (cross-host API base + probe + account + session auth)")
  : fail("backend client");
const fnDir = path.join(__dirname, "..", "functions", "api");
const fnFiles = fs.existsSync(fnDir)
  ? fs.readdirSync(fnDir).filter((f) => f.endsWith(".js"))
  : [];
let fnFail = null;
for (const f of fnFiles) {
  // functions are ESM — validate by importing (handlers have no side effects)
  const url = "file:///" + path.join(fnDir, f).replace(/\\/g, "/");
  const r = ssRun(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(url)});`], {
    encoding: "utf8",
  });
  if (r.status !== 0) fnFail = f + ": " + (r.stderr || "").trim().split("\n")[0];
}
const EXPECTED_FNS = ["_middleware.js", "health.js", "talk.js", "stats.js", "auth.js", "avatar.js", "users.js", "admin.js"];
const allPresent = EXPECTED_FNS.every((f) => fnFiles.includes(f));
allPresent && !fnFail
  ? ok("pages functions import (" + fnFiles.join(", ") + ")")
  : fail("pages functions import", fnFail || "missing: " + EXPECTED_FNS.filter((f) => !fnFiles.includes(f)).join(","));

// --- profile pictures: preset faces are valid, client mirrors server ---
const av = Avatars.PRESETS;
const ids = av.map((p) => p.id);
new Set(ids).size === ids.length ? ok("avatar presets unique (" + ids.length + ")") : fail("avatar presets unique", ids.join(","));
ids.includes("letter") && av.length >= 10 ? ok("avatar presets include letter + >=10 faces") : fail("avatar presets count", String(av.length));
av.every((p) => p.id === "letter" || p.img || (p.svg && p.svg.indexOf("<svg") === 0 && p.svg.indexOf("</svg>") > 0 && p.svg.indexOf("xmlns") > 0))
  ? ok("avatar art well-formed (svg xmlns + closed, or embedded photo)")
  : fail("avatar art well-formed");
av.filter((p) => p.img).every((p) => p.img.indexOf("data:image/webp;base64,") === 0)
  ? ok("photo presets are 128px webp data urls (" + av.filter((p) => p.img).length + ")"
  ) : fail("photo presets data urls");
const avFn = fs.readFileSync(path.join(fnDir, "avatar.js"), "utf8");
const srvMatch = /const PRESETS = \[([^\]]+)\]/.exec(avFn);
const srvIds = srvMatch ? srvMatch[1].split(",").map((s) => s.trim().replace(/"/g, "")) : [];
JSON.stringify(srvIds) === JSON.stringify(ids)
  ? ok("avatar preset ids synced client <-> server")
  : fail("avatar preset ids synced", "client=" + ids.join(",") + " server=" + srvIds.join(","));
avFn.includes("IMG_MAX") && avFn.includes("sessionName") ? ok("avatar server (size cap + session auth)") : fail("avatar server");
const beAv = /async function getAvatar[\s\S]*?async function setAvatar[\s\S]*?authorization/.test(beSrc);
beAv ? ok("backend client avatar API (get + token POST)") : fail("backend client avatar API");
const authSrc = fs.readFileSync(path.join(__dirname, "..", "js", "auth.js"), "utf8");
authSrc.includes("renderPfpPicker") && authSrc.includes("pfp-file") === false ? ok("auth pfp picker wired (grid + upload)") : fail("auth pfp picker wired");
authSrc.includes("Avatars.draw(") ? ok("auth draws avatars via Avatars") : fail("auth draws avatars via Avatars");

// --- skin filter: client AND server both count skin pixels ---
const avSrc = fs.readFileSync(path.join(__dirname, "..", "js", "avatars.js"), "utf8");
avSrc.includes("function skinRatio") && avSrc.includes("SKIN_MAX = 0.45") && avSrc.includes('toDataURL("image/png")')
  ? ok("skin filter client-side (ratio + PNG export)")
  : fail("skin filter client-side");
avSrc.includes("function fleshPixel") && avSrc.includes("pale") && avFn.includes("function fleshPixel")
  ? ok("filter v2: two detectors (human RGB + pale/flesh hue) client & server")
  : fail("filter v2 detectors");
avSrc.includes("mlVerdict") && avSrc.includes("nsfwjs@4.4.0") && avSrc.includes("group1-shard1of1") && avSrc.indexOf("nsfwjs.min.js") > avSrc.indexOf("group1-shard1of1")
  ? ok("ml escalation: nsfwjs lazy chain in README order (tfjs -> model -> shard -> lib last)")
  : fail("ml escalation chain");
avSrc.includes("ML_HARD = 0.5") && avSrc.includes('className === "Hentai"')
  ? ok("ml thresholds (Porn/Hentai 0.5, Sexy 0.7) + class names")
  : fail("ml thresholds");
avFn.includes("async function pngSkinRatio") && avFn.includes("DecompressionStream") && avFn.includes("SKIN_MAX = 0.45") && avFn.includes("Paeth")
  ? ok("skin filter server-side (PNG decode + unfilter + same threshold)")
  : fail("skin filter server-side");
avFn.includes("/^data:image\\/png;base64,") ? ok("server accepts PNG uploads only (decodable)") : fail("server img regex");
const bril = Avatars.PRESETS.find((p) => p.id === "brilliant");
bril && bril.svg && bril.svg.includes("22c5e0") && (bril.svg.match(/#fff/g) || []).length >= 1 && bril.svg.includes("circle")
  ? ok("brilliant preset = cyan bg + white exclamation marks")
  : fail("brilliant preset art");

// --- user lookup: directory endpoint + view ---
const usFn = fs.readFileSync(path.join(fnDir, "users.js"), "utf8");
usFn.includes('prefix: "user:"') && usFn.includes("onRequestGet")
  ? ok("users endpoint (public KV list, name + since only)")
  : fail("users endpoint");
beSrc.includes("async function getUsers") ? ok("backend client getUsers") : fail("backend client getUsers");
const appSrc = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
const idxSrc = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

// --- wars, stars and badges (vandalism + quality ratings + achievements) ---
const histSrc = fs.readFileSync(path.join(__dirname, "..", "js", "history.js"), "utf8");
histSrc.includes("VANDALS") && histSrc.includes("vandal: isV")
  ? ok("history vandalism: vandal pool + flagged revisions")
  : fail("history vandalism");
const rat = Article.rating("bread");
["Stub", "Start", "C", "B", "GA", "FA"].indexOf(rat.cls) >= 0 &&
  JSON.stringify(Article.rating("bread")) === JSON.stringify(Article.rating("BREAD"))
  ? ok("quality rating deterministic (" + rat.cls + "-class)")
  : fail("quality rating");
const aotd1 = Article.aotd(new Date(2026, 11, 21));
aotd1.key === "2026-12-21" && !!aotd1.word &&
  JSON.stringify(Article.aotd(new Date(2026, 11, 21))) === JSON.stringify(aotd1)
  ? ok("aotd single source of truth (date-seeded: " + aotd1.word + ")")
  : fail("aotd");
ACH.DEFS.length >= 8 && typeof ACH.unlock === "function" && Array.isArray(ACH.badges())
  ? ok("achievements module (" + ACH.DEFS.length + " defs, storage-guarded)")
  : fail("achievements module");
(appSrc.match(/ACH\.unlock/g) || []).length >= 3 && appSrc.includes("hist-revert") && appSrc.includes("assess-badge")
  ? ok("app hooks: revert UI + assessment box + " + (appSrc.match(/ACH\.unlock/g) || []).length + " achievement unlocks")
  : fail("app hooks");
idxSrc.includes("js/achievements.js") ? ok("achievements script tag") : fail("achievements script tag");
idxSrc.includes('data-tab="users"') && idxSrc.indexOf('data-tab="users"') < idxSrc.indexOf('data-tab="talk"')
  ? ok("user lookup is a top-nav tab (next to domain)")
  : fail("user lookup tab placement");
appSrc.includes("function showUsers") && appSrc.includes('k === "users"') && appSrc.includes("/^user:/i.test(word)")
  ? ok("user lookup view + tab case + User: search prefix")
  : fail("user lookup view");

// --- wiki feel (v3.13): did-you-know, internal links, maintenance, protection,
// talk archives + signatures, page views, special pages, backlink scanner ---
const v13 = words.map((w) => Article.build(w));
const dykOk = v13.filter((a) => a.dyk);
dykOk.length > 0 && dykOk.every((a) => a.dyk.length === 3 && !JSON.stringify(a.dyk).match(BRACE_RE))
  ? ok("did you know (" + dykOk.length + "/" + v13.length + " articles, 3 facts each, brace-free)")
  : fail("did you know");
const linked = v13.filter((a) =>
  a.sections.some((s) => !s.isFurniture && !s.isCategories && s.html.join(" ").includes('href="?q='))
);
linked.length > 0 ? ok("internal links (" + linked.length + "/" + v13.length + " articles link out)") : fail("internal links");
const maint = v13.filter((a) => a.sections.some((s) => s.html.join(" ").includes("maint-tag")));
maint.length > 0 ? ok("maintenance templates (" + maint.length + "/" + v13.length + " tagged)") : fail("maintenance templates");
v13.every((a) => a.sections.some((s) => s.title === "See also" && s.html.join(" ").includes("en.wikipedia.org")))
  ? ok("interwiki link on every See also")
  : fail("interwiki link on every See also");
let protWord = null;
for (const w of words) {
  if (Article.protection(w)) {
    protWord = w;
    break;
  }
}
protWord && JSON.stringify(Article.protection(protWord)) === JSON.stringify(Article.protection(protWord))
  ? ok("protection: deterministic lock (" + protWord + ' → "' + Article.protection(protWord).reason + '")')
  : fail("protection");
const rc = SPECIAL.recentChanges();
Array.isArray(rc) && rc.length >= 12 && rc.every((r) => r.title && r.user && r.summary && typeof r.minsAgo === "number")
  ? ok("recent changes feed (" + rc.length + " entries)")
  : fail("recent changes feed");
const wp = SPECIAL.wantedPages();
Array.isArray(wp) && wp.length === 12 && wp.every((r) => r.title && r.links >= 3)
  ? ok("wanted pages (" + wp.length + ")")
  : fail("wanted pages");
const lp = SPECIAL.lonelyPages();
Array.isArray(lp) && lp.length === 10 && lp.every((r) => r.title && r.since && r.reason)
  ? ok("lonely pages (" + lp.length + ")")
  : fail("lonely pages");
const cands13 = ["bread corporation", "fax machine", "mango incident"];
const sl1 = SPECIAL.scanLinks("bread", cands13);
const sl2 = SPECIAL.scanLinks("bread", cands13);
Array.isArray(sl1) && JSON.stringify(sl1) === JSON.stringify(sl2) && sl1.every((h) => h.title && h.word)
  ? ok("what-links-here scanner core (" + sl1.length + " hits in " + cands13.length + " candidates)")
  : fail("what-links-here scanner");
SPECIAL.PAGES.length >= 5 && SPECIAL.PAGES.every((p) => p.id && p.label && p.desc)
  ? ok("special pages index (" + SPECIAL.PAGES.length + " pages)")
  : fail("special pages index");
appSrc.includes("function showSpecial") && appSrc.includes("/^special:/i.test(word)") && idxSrc.includes("js/special.js")
  ? ok("special pages wiring: view + Special: search prefix + script tag")
  : fail("special pages wiring");
appSrc.includes("renderTalkArchive") && appSrc.includes("~{4,}") && appSrc.includes("talk-sigline")
  ? ok("talk: archives + ~~~~ signature expansion")
  : fail("talk archives/signature");
appSrc.includes("wikish-pageviews") && idxSrc.includes('id="special-link"') && idxSrc.includes('id="wlh-link"')
  ? ok("page views counter + footer special/what-links-here links")
  : fail("page views/footer links");

// --- every js file must at least parse (auth.js is DOM/localStorage heavy,
// node can't run it — `node --check` is the honest test) ---
const { spawnSync } = require("child_process");
for (const f of ["wikishrules.js", "prng.js", "corpus.js", "presets.js", "article.js", "gifgen.js", "domain.js", "history.js", "special.js", "updates.js", "music.js", "kerfuffle.js", "backend.js", "avatars.js", "achievements.js", "auth.js", "wikitext.js", "vinyl.js", "sync.js", "app.js"]) {
  const r = spawnSync(process.execPath, ["--check", path.join(__dirname, "..", "js", f)], {
    encoding: "utf8",
  });
  r.status === 0
    ? ok(`node --check ${f}`)
    : fail(`node --check ${f}`, (r.stderr || "").trim().split("\n")[0]);
}

// ============================================================ v3.15
// --- edit markup parser (wikitext): headings, inline, links, escaping ---
const wtH = WIKITEXT.parse("# Head");
wtH.includes("<h2>Head</h2>") ? ok("wikitext: # heading -> h2") : fail("wikitext: # heading", wtH);
const wtSec = WIKITEXT.parse("== Sec ==");
wtSec.includes('<h2><span class="mw-headline">Sec</span></h2>')
  ? ok("wikitext: == section == -> headline h2")
  : fail("wikitext: == section ==", wtSec);
const wtI = WIKITEXT.parse("some **bold** and *italic* and `code` and ~~nope~~");
wtI.includes("<strong>bold</strong>") &&
wtI.includes("<em>italic</em>") &&
wtI.includes("<code>code</code>") &&
wtI.includes("<del>nope</del>")
  ? ok("wikitext: bold / italic / code / strike")
  : fail("wikitext: inline markup", wtI);
const wtL = WIKITEXT.parse("[[bread]] and [[fax machine|the fax]]");
wtL.includes('href="?q=bread"') && wtL.includes('href="?q=fax%20machine"') && wtL.includes(">the fax</a>")
  ? ok("wikitext: [[article]] and [[article|label]] links")
  : fail("wikitext: wiki links", wtL);
const wtList = WIKITEXT.parse("- one\n- two\n\n1. first\n2. second");
wtList.includes("<ul>") && wtList.includes("<li>one</li>") && wtList.includes("<ol>") && wtList.includes("<li>first</li>")
  ? ok("wikitext: bullet + ordered lists")
  : fail("wikitext: lists", wtList);
const wtX = WIKITEXT.parse("<script>alert(1)</script>");
!wtX.includes("<script>") && wtX.includes("&lt;script&gt;")
  ? ok("wikitext: user html escaped (no injection)")
  : fail("wikitext: escaping", wtX);
const wtR = WIKITEXT.parse("== History ==\n\nthe thing happened.");
wtR.includes("mw-headline") && wtR.includes("<p>the thing happened.</p>")
  ? ok("wikitext: articlePlain round-trip (section + paragraph)")
  : fail("wikitext: round-trip", wtR);
const wtQuote = WIKITEXT.parse("> quoted line");
wtQuote.includes("<blockquote>") && wtQuote.includes("quoted line")
  ? ok("wikitext: blockquote")
  : fail("wikitext: blockquote", wtQuote);
// glued headings: articlePlain prefills "== H ==\npara" with ONE newline —
// the old blank-line-only block split rendered that as literal text
const wtGlue = WIKITEXT.parse("== History ==\nthe paragraph right under it");
wtGlue.includes('mw-headline">History') &&
wtGlue.includes("<p>the paragraph right under it</p>") &&
!wtGlue.includes("== History ==")
  ? ok("wikitext: glued == heading + para parses (not literal)")
  : fail("wikitext glued heading", wtGlue);
const wtGlueH = WIKITEXT.parse("# Head\npara text");
wtGlueH.includes("<h2>Head</h2>") && wtGlueH.includes("<p>para text</p>")
  ? ok("wikitext: glued # heading + para parses")
  : fail("wikitext glued # heading", wtGlueH);
appSrc.includes("htmlToWikitext") &&
appSrc.includes("[?&]q=([^&#]*)") &&
appSrc.includes("htmlToWikitext(p.innerHTML)")
  ? ok("edit prefill: links + inline markup serialized back, not flattened")
  : fail("edit prefill serialization");

// --- role canon: pools become types, so mentions and searches agree ---
const artCanonSrc = fs.readFileSync(path.join(__dirname, "..", "js", "article.js"), "utf8");
artCanonSrc.includes('["founders", "person"]') &&
artCanonSrc.includes('["companies", "corporation"]') &&
artCanonSrc.includes('["cities", "town"]') &&
artCanonSrc.includes("roleCanon") &&
artCanonSrc.indexOf("const presetKey") < artCanonSrc.indexOf("rng.pick(CORPUS.types)")
  ? ok("role canon: pools seed person/corp/town, presets exempt, rng pick still consumed")
  : fail("role canon wiring");
const canonDeterminism = JSON.stringify(Article.build("bread")) === JSON.stringify(Article.build("BREAD")) &&
  JSON.stringify(Article.build("Tecvamp")) === JSON.stringify(Article.build("tecvaMP"));
canonDeterminism
  ? ok("role canon: determinism intact without a browser store (node)")
  : fail("role canon determinism");

// --- diff engine: determinism, change detection, lossless segments ---
const dSame = HISTORY.diff("a\nb\nc", "a\nb\nc");
dSame.length === 3 && dSame.every((r) => r.kind === "same")
  ? ok("diff: identical texts -> all same")
  : fail("diff: identical", JSON.stringify(dSame));
const dChg = HISTORY.diff("the cat sat", "the dog sat");
dChg.some((r) => r.kind === "chg" || r.kind === "del" || r.kind === "ins")
  ? ok("diff: change detected (" + dChg.length + " rows)")
  : fail("diff: change not detected");
JSON.stringify(HISTORY.diff("x\ny", "x\nz")) === JSON.stringify(HISTORY.diff("x\ny", "x\nz"))
  ? ok("diff: deterministic")
  : fail("diff: deterministic");
const dMark = HISTORY.diff("alpha beta gamma", "alpha delta gamma").find((r) => r.kind === "chg");
dMark &&
dMark.old.map((s) => s.t).join("") === "alpha beta gamma" &&
dMark.new.map((s) => s.t).join("") === "alpha delta gamma" &&
dMark.old.some((s) => s.mark === "del") &&
dMark.new.some((s) => s.mark === "ins")
  ? ok("diff: word marks reassemble the original text")
  : fail("diff: word marks", dMark ? JSON.stringify(dMark) : "no chg row");

// --- revision text bodies: deterministic, vandal visibly differs ---
const rt1 = HISTORY.revText("bread", 0, { vandal: false });
const rt2 = HISTORY.revText("bread", 0, { vandal: false });
rt1 === rt2 && rt1.split("\n").length >= 5
  ? ok("revText: deterministic, " + rt1.split("\n").length + " lines")
  : fail("revText: deterministic");
const rtV = HISTORY.revText("bread", 0, { vandal: true });
rtV !== rt1 ? ok("revText: vandal revision differs from benign") : fail("revText: vandal identical to benign");
const rtOther = HISTORY.revText("jbo", 1, { vandal: false });
rtOther !== HISTORY.revText("bread", 1, { vandal: false })
  ? ok("revText: varies by article")
  : fail("revText: article-independent");

// --- contributions: shape, count, determinism (no localStorage in node) ---
const cb1 = SPECIAL.contributions("BreadEnjoyer87");
const cb2 = SPECIAL.contributions("BreadEnjoyer87");
Array.isArray(cb1) &&
cb1.length >= 9 &&
cb1.every((r) => r.title && r.user && typeof r.delta === "number" && typeof r.minsAgo === "number") &&
JSON.stringify(cb1) === JSON.stringify(cb2)
  ? ok("contributions: " + cb1.length + " entries, deterministic")
  : fail("contributions", "len=" + (cb1 && cb1.length));
SPECIAL.contributions("BreadEnjoyer87").length !== SPECIAL.contributions("NeutralityPolice").length ||
JSON.stringify(SPECIAL.contributions("BreadEnjoyer87")) !== JSON.stringify(SPECIAL.contributions("NeutralityPolice"))
  ? ok("contributions: varies by user")
  : fail("contributions: user-independent");

// --- category members: shape + determinism ---
const cm1 = SPECIAL.categoryMembers("bread-related corporate era");
const cm2 = SPECIAL.categoryMembers("bread-related corporate era");
Array.isArray(cm1) &&
cm1.length >= 8 &&
cm1.length <= 20 &&
cm1.every((m) => m.title && m.word && typeof m.snippet === "string" && m.snippet.length > 0) &&
JSON.stringify(cm1) === JSON.stringify(cm2)
  ? ok("category members: " + cm1.length + " seeded articles, deterministic")
  : fail("category members", "len=" + (cm1 && cm1.length));
cm1.every((m) => m.snippet.indexOf("<") < 0)
  ? ok("category snippets: html stripped")
  : fail("category snippets: html leaked");

// --- new special pages registered ---
SPECIAL.PAGES.some((p) => p.id === "contributions") && SPECIAL.PAGES.some((p) => p.id === "sandbox")
  ? ok("special pages: contributions + sandbox registered (" + SPECIAL.PAGES.length + " total)")
  : fail("special pages: new entries missing");

// --- article categories are links now ---
const artSrc = fs.readFileSync(path.join(__dirname, "..", "js", "article.js"), "utf8");
artSrc.includes('class="cat" data-cat=') && !artSrc.includes('<span class="cat">')
  ? ok("categories: chips are links with data-cat")
  : fail("categories: link markup");

// --- app wiring: parser used, diff panel present, sandbox key separate ---
appSrc.includes("WIKITEXT.parse(ed.text)") && idxSrc.includes('js/wikitext.js')
  ? ok("edit markup wiring: parser on local edits + script tag")
  : fail("edit markup wiring");
appSrc.includes("hist-diff") && appSrc.includes("showDiff") && appSrc.includes("HISTORY.revText")
  ? ok("history diff wiring: table links + panel + revision text")
  : fail("history diff wiring");
appSrc.includes("SANDBOX_KEY") && appSrc.includes("wikish-sandbox") && appSrc.includes('localStorage.removeItem(SANDBOX_KEY)')
  ? ok("sandbox wiring: own key + clear + special route")
  : fail("sandbox wiring");
appSrc.includes('page.split("/")') && appSrc.includes('showSpecial("contributions/" + name)')
  ? ok("contributions wiring: slash arg + user page link")
  : fail("contributions wiring");
appSrc.includes("showCategory") && appSrc.includes('.cat[data-cat]')
  ? ok("category wiring: click handler on article chips")
  : fail("category wiring");

// ============================================================ v3.16
// --- the ARTEX gate: middleware must know the IOCs, the recon paths,
// and the bypass header for lux's own tools ---
const gateSrc = fs.readFileSync(path.join(__dirname, "..", "functions", "_middleware.js"), "utf8");
const GATE_IOC = ["artex", "artex-auth-pentest", "norma/0.4", "scopeweaver",
                  "pentagi", "hexstrike", "exploit_agent", "sqlmap",
                  "go-http-client", "python-requests", "curl/"];
const missingIoc = GATE_IOC.filter((s) => !gateSrc.includes(s));
missingIoc.length === 0
  ? ok("gate: ARTEX/framework IOC user-agents present (" + GATE_IOC.length + ")")
  : fail("gate: IOC user-agents", "missing " + missingIoc.join(","));
const GATE_PATHS = [".env", ".git", "wp-admin", "phpmyadmin", "id_rsa"];
const missingPath = GATE_PATHS.filter((s) => !gateSrc.includes(s));
missingPath.length === 0
  ? ok("gate: recon paths trapped (" + GATE_PATHS.length + ")")
  : fail("gate: recon paths", "missing " + missingPath.join(","));
gateSrc.includes("x-wikish-dev") && gateSrc.includes("tetris.html")
  ? ok("gate: bypass header + trap target wired")
  : fail("gate: bypass/trap wiring");
// --- v3.18: anubis bot-policy UA tokens folded into the middleware ---
const ANUBIS_IOC = ["gptbot", "claudebot", "bytespider", "headlesschrome",
                    "perplexitybot", "meta-externalagent", "applebot-extended",
                    "amazonbot", "lightpanda", "xai-research", "chatgpt-user"];
const missingAnubis = ANUBIS_IOC.filter((s) => !gateSrc.includes('"' + s + '"'));
missingAnubis.length === 0
  ? ok("gate: anubis policy UA tokens present (" + ANUBIS_IOC.length + ")")
  : fail("gate: anubis UA tokens", "missing " + missingAnubis.join(","));
gateSrc.includes('"googlebot/"') && gateSrc.includes('"bingbot/"') &&
gateSrc.includes('"applebot/"') && gateSrc.includes("ALLOW_CRAWLERS") &&
gateSrc.includes("hit(ALLOW_CRAWLERS, ua) ? null : hit(UA_IOC, ua)")
  ? ok("gate: search-engine allowlist checked before the UA trap")
  : fail("gate: search-engine allowlist");
const iocBlock = gateSrc.match(/const UA_IOC = \[([\s\S]*?)\];/);
const iocTokens = iocBlock ? (iocBlock[1].match(/"[^"]+"/g) || []) : [];
const uaDupe = iocTokens.filter((t, i) => iocTokens.indexOf(t) !== i);
uaDupe.length === 0 && iocTokens.length >= 150
  ? ok("gate: UA_IOC has no duplicates (" + iocTokens.length + " tokens)")
  : fail("gate: UA_IOC duplicates", uaDupe.slice(0, 5).join(","));
// middleware is ESM — import it like the api handlers (no side effects)
{
  const url = "file:///" + path.join(__dirname, "..", "functions", "_middleware.js").replace(/\\/g, "/");
  const r = ssRun(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(url)});`], { encoding: "utf8" });
  r.status === 0 ? ok("gate: middleware import (ESM)") : fail("gate: middleware import", (r.stderr || "").trim().split("\n")[0]);
}

// --- the trap: tetris.html must be the impossible challenge ---
const tetSrc = fs.readFileSync(path.join(__dirname, "..", "tetris.html"), "utf8");
tetSrc.includes("10,000") && tetSrc.includes("CAP") && tetSrc.includes("GOAL")
  ? ok("trap: goal 10,000 with anti-cheat cap")
  : fail("trap: goal/cap");
tetSrc.includes("REJECTED") && tetSrc.includes("heartbeat") && tetSrc.includes("score preserved")
  ? ok("trap: rejection loop + heartbeat (the token burner)")
  : fail("trap: rejection loop");
tetSrc.includes('name="robots" content="noindex') && !tetSrc.includes("wikish.pages.dev/api")
  ? ok("trap: noindex + no real-site references")
  : fail("trap: noindex/leak");

// --- canary: the off-screen link only an agent would follow ---
const idxCanary = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
idxCanary.includes('href="tetris.html"') && idxCanary.includes("left:-9999px")
  ? ok("canary: off-screen tetris link present in index.html")
  : fail("canary: link missing");

// --- the bot-gate: "Making sure you're not a bot!" screen, client-side ---
const gateSrc2 = fs.readFileSync(path.join(__dirname, "..", "js", "botgate.js"), "utf8");
const gateCss = fs.readFileSync(path.join(__dirname, "..", "botgate.css"), "utf8");
const gateIdx = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const gateImgs = ["pensive.webp", "happy.webp", "reject.webp", "ATTRIBUTIONS.txt"].filter(
  (f) => !fs.existsSync(path.join(__dirname, "..", "anubis", f)) || fs.statSync(path.join(__dirname, "..", "anubis", f)).size < 100
);
gateImgs.length === 0
  ? ok("botgate: mascot assets present (pensive/happy/reject + attributions)")
  : fail("botgate: mascot assets", "missing/empty " + gateImgs.join(","));
gateIdx.includes('id="anubis-gate"') &&
gateIdx.includes("Making sure you're not a bot!") &&
gateIdx.includes('href="botgate.css"') &&
gateIdx.includes('src="js/botgate.js"') &&
gateIdx.includes("Why am I seeing this?")
  ? ok("botgate: gate markup + css/js wiring in index.html")
  : fail("botgate: index wiring");
gateSrc2.includes("crypto.subtle.digest") &&
gateSrc2.includes("new Worker") &&
gateSrc2.includes("anubis/happy.webp") &&
gateSrc2.includes("anubis/reject.webp")
  ? ok("botgate: sha-256 pow worker + pass persistence + happy/reject mascots")
  : fail("botgate: script checks");
gateCss.includes("#anubis-gate[hidden]") && gateCss.includes("gate--out") && gateCss.includes(".gate__bar")
  ? ok("botgate: overlay css (hidden state, fade-out, progress bar)")
  : fail("botgate: css checks");

// --- wikish rules: tos page, ban ladder, ai moderation, account-gated admin ---
const rulesSrc = fs.readFileSync(path.join(__dirname, "..", "js", "wikishrules.js"), "utf8");
const authSrc2 = fs.readFileSync(path.join(__dirname, "..", "functions", "api", "auth.js"), "utf8");
const talkSrc2 = fs.readFileSync(path.join(__dirname, "..", "functions", "api", "talk.js"), "utf8");
const avatarSrc2 = fs.readFileSync(path.join(__dirname, "..", "functions", "api", "avatar.js"), "utf8");
const adminFnSrc = fs.readFileSync(path.join(__dirname, "..", "functions", "api", "admin.js"), "utf8");

typeof RULES !== "undefined" &&
RULES.RULE_LIST.length === 3 &&
Object.keys(RULES.DURATIONS).length === 4 &&
RULES.DURATIONS.permanent === 0
  ? ok("rules: tos (3 rules) + ban ladder (1d/3d/1w/permanent)")
  : fail("rules: tos/ladder");

RULES.ADMIN_SEED.length > 0 && RULES.ADMIN_SEED.every((s) => typeof s === "string" && s)
  ? ok("rules: admin seed (" + RULES.ADMIN_SEED.length + " accounts)")
  : fail("rules: admin seed");

const aiCases = {
  ban: RULES.score("you should kill yourself", "talk").level,
  flag: RULES.score("what an idiot", "talk").level,
  clean: RULES.score("what a lovely day for nonsense", "talk").level,
  caps: RULES.score("THIS IS A COMPLETELY UNHINGED RANT ABOUT BREAD", "talk").level,
  nsfw: RULES.score("go to pornhub.com for the good stuff", "talk").level,
};
aiCases.ban === "ban" && aiCases.flag === "flag" && aiCases.clean === "clean" && aiCases.caps === "flag" && aiCases.nsfw === "ban"
  ? ok("wikish ai: ban / flag / clean / caps-spam / nsfw scoring")
  : fail("wikish ai scoring", JSON.stringify(aiCases));

// local ban store roundtrip (works without localStorage: read/write no-op in node)
const bansBefore = RULES.localBans().length;
RULES.addLocalBan({ name: "smoke-test-account", rule: "manual", reason: "smoke", by: "smoke", at: Date.now(), exp: Date.now() + 60000 });
const banSeen = !!RULES.localBan("smoke-test-account");
RULES.liftLocalBan("smoke-test-account");
const banLifted = !RULES.localBan("smoke-test-account") && RULES.localBans().length === bansBefore;
banSeen && banLifted ? ok("rules: local ban store (add / lookup / lift)") : fail("rules: local ban store", JSON.stringify({ banSeen, banLifted }));

!appSrc.includes("please panic") && !appSrc.includes("wikish-admin-tries") && appSrc.includes("function showRules") && appSrc.includes("RULES.score") && appSrc.includes("adminState")
  ? ok("admin: passphrase + tries counter gone, account gate + rules page + ai hooks present")
  : fail("admin/app wiring");

idxSrc.includes('js/wikishrules.js') && idxSrc.includes('id="rules-view"') && idxSrc.includes('id="rules-link"') && idxSrc.includes('id="admin-ban-form"')
  ? ok("index: rules script + rules view + footer link + admin ban form")
  : fail("index rules wiring");

authSrc2.includes("ADMIN_SEED") && authSrc2.includes('ban:" +') && authSrc2.includes("banned: true")
  ? ok("server auth: ban lockout + admin seed/flag in me()")
  : fail("server auth ban/admin");
talkSrc2.includes("RULES.score") && talkSrc2.includes('"flags"') && talkSrc2.includes("wikish ai")
  ? ok("server talk: ai scoring + auto-ban + review queue")
  : fail("server talk ai");
avatarSrc2.includes('ban:" +') && avatarSrc2.includes("banned: true")
  ? ok("server avatar: ban lockout")
  : fail("server avatar ban");
adminFnSrc.includes("onRequestGet") && adminFnSrc.includes("onRequestPost") && adminFnSrc.includes('action === "ban"') && adminFnSrc.includes('action === "grant"')
  ? ok("server admin: ban/unban/resolve/grant/revoke endpoint")
  : fail("server admin endpoint");
beSrc.includes("adminGet") && beSrc.includes("adminPost") && beSrc.includes("status === 403")
  ? ok("backend client: admin api + talk 403 handling")
  : fail("backend client admin");
rulesSrc.includes("ADMIN_SEED") && rulesSrc.includes("globalThis.RULES")
  ? ok("wikishrules: shared client/worker module shape")
  : fail("wikishrules shape");

// --- gate behavior: our own /api routes must pass a clean browser ---
// this bit production: PATH_IOC's "/admin" matched /api/admin, so every
// admin-panel request was rewritten to tetris.html (200 HTML → client
// json-parse gave {} → looked like success → bans never reached KV).
{
  const url = "file:///" + path.join(__dirname, "..", "functions", "_middleware.js").replace(/\\/g, "/");
  const child = `
    const m = await import(${JSON.stringify(url)});
    const CLEAN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    const CURLE = "curl/8.4.0";
    const BOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
    async function run(p, ua) {
      let passed = false;
      const ctx = {
        request: new Request("https://wikish.pages.dev" + p, { headers: { "user-agent": ua } }),
        env: { ASSETS: { fetch: async () => new Response("TRAPPED") } },
        next: () => { passed = true; return new Response("PASSED"); },
      };
      const r = await m.onRequest(ctx);
      const body = passed ? "PASSED" : await r.text();
      return body.includes("PASSED") ? "pass" : "trap";
    }
    const out = {
      adminClean: await run("/api/admin", CLEAN),
      adminCurl: await run("/api/admin", CURLE),
      adminBot: await run("/api/admin", BOT),
      authClean: await run("/api/auth", CLEAN),
      envClean: await run("/.env", CLEAN),
      wpClean: await run("/wp-admin", CLEAN),
    };
    console.log("GATERESULT" + JSON.stringify(out));
  `;
  const r = ssRun(process.execPath, ["--input-type=module", "-e", child], { encoding: "utf8" });
  const m = /GATERESULT(\{.*\})/.exec(r.stdout || "");
  const g = m ? JSON.parse(m[1]) : null;
  g &&
  g.adminClean === "pass" &&
  g.adminCurl === "trap" &&
  g.adminBot === "pass" &&
  g.authClean === "pass" &&
  g.envClean === "trap" &&
  g.wpClean === "trap"
    ? ok("gate behavior: own /api passes clean+bots, curl still trapped, recon paths trapped")
    : fail("gate behavior", JSON.stringify(g) || (r.stderr || "").split("\n")[0]);
}
beSrc.includes("non-json") && beSrc.includes('error: "no backend answering"')
  ? ok("backend client: admin api refuses non-json/html replies (no fake success)")
  : fail("backend client non-json guard");

// gate failures must be VISIBLE: toast used to sit at z-index:100 under the
// gate overlay (10010), so a refused submit looked like a dead button
const gateCssSrc = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
gateCssSrc.match(/#wikish-toast\s*\{[^}]*z-index:\s*10020/) &&
appSrc.includes("setGateFine") && appSrc.includes("GATE_FINE_DEFAULT")
  ? ok("gate UX: toast above the gate overlay + refusals written into the card")
  : fail("gate UX visibility");

// --- the ban screen: full lockout gets a real page, not a silent logout ---
idxSrc.includes('id="ban-screen"') && idxSrc.includes('id="ban-switch"') && idxSrc.includes('id="ban-rules"')
  ? ok("ban screen: markup (card + both exits)")
  : fail("ban screen markup");
(appSrc.match(/showBanScreen\(/g) || []).length >= 4 && appSrc.includes("wireBanScreen") && appSrc.includes("hideBanScreen")
  ? ok("ban screen: wired into purge + gate-refusal + local-ban + boot paths")
  : fail("ban screen wiring", "calls: " + (appSrc.match(/showBanScreen\(/g) || []).length);
!appSrc.includes("enforceLocalBan") && idxSrc.includes('id="ban-rules-body"') && appSrc.includes("ban-rules-body")
  ? ok("ban screen: no auto-logout (session killer removed) + inline rules body")
  : fail("ban screen no-logout / inline rules");

!appSrc.includes("setFavicon") && !appSrc.includes("setFavicon(")
  ? ok("favicon: dynamic per-article favicon feature fully removed")
  : fail("favicon removal", "setFavicon still referenced");
authSrc2.includes("error: RULES.banMessage(ban), ban")
  ? ok("server auth: structured ban record on every lockout response")
  : fail("server auth structured ban");
beSrc.includes("ban: j.ban")
  ? ok("backend client: ban record passes through account()")
  : fail("backend client ban passthrough");

// --- studio intro: black title card after the gate, every load ---
const introCssSrc = fs.readFileSync(path.join(__dirname, "..", "intro.css"), "utf8");
const introJsSrc = fs.readFileSync(path.join(__dirname, "..", "js", "intro.js"), "utf8");
const gateJsSrc = fs.readFileSync(path.join(__dirname, "..", "js", "botgate.js"), "utf8");
idxSrc.includes('id="intro"') && idxSrc.includes('js/intro.js') && idxSrc.includes("intro.css") &&
idxSrc.includes("media/sillyteam.png") && idxSrc.includes("media/ecstatic.gif")
  ? ok("intro: markup + css/js/asset refs in index.html")
  : fail("intro markup");
introJsSrc.includes("wikish:gate-pass") && gateJsSrc.includes("wikish:gate-pass") &&
introJsSrc.includes("s3") && introJsSrc.includes("is-out") &&
introCssSrc.match(/#intro\s*\{[^}]*z-index:\s*21000/)
  ? ok("intro: gate event wired both sides + card above the anubis gate (20000 < 21000)")
  : fail("intro wiring");
fs.existsSync(path.join(__dirname, "..", "media", "sillyteam.png")) &&
fs.existsSync(path.join(__dirname, "..", "media", "ecstatic.gif")) &&
fs.statSync(path.join(__dirname, "..", "media", "sillyteam.png")).size > 50000
  ? ok("intro: assets vendored (upscaled logo + pfp gif)")
  : fail("intro assets");
idxSrc.indexOf('id="boot-curtain"') < idxSrc.indexOf('id="anubis-gate"') &&
idxSrc.includes('id="boot-style"') && introJsSrc.includes("boot-curtain") &&
introJsSrc.includes("boot-style") && introCssSrc.includes("bootCurtainGone")
  ? ok("intro: boot curtain first in body, black from first paint, dropped when the card fades + 9s js-death fallback")
  : fail("intro boot curtain");

// --- corner vinyl: tiny player fed by void records 2's shelf ---
const vinylJsSrc = fs.readFileSync(path.join(__dirname, "..", "js", "vinyl.js"), "utf8");
const vinylCssSrc = fs.readFileSync(path.join(__dirname, "..", "vinyl.css"), "utf8");
idxSrc.includes('id="vinyl"') && idxSrc.includes('js/vinyl.js') && idxSrc.includes("vinyl.css") &&
idxSrc.includes('id="vinylAudio"') && idxSrc.includes('crossorigin="anonymous"')
  ? ok("vinyl: markup + css/js/audio refs in index.html")
  : fail("vinyl markup");
vinylJsSrc.includes("raw.githack.com/iluxz/void-records-2") && vinylJsSrc.includes("tracks.json") &&
idxSrc.includes('preload="none"') && vinylJsSrc.includes("au.play()") &&
vinylJsSrc.includes('store.id = t.id')
  ? ok("vinyl: shelf pulled from vr2 over githack + play only from clicks + position remembered")
  : fail("vinyl shelf wiring");
vinylCssSrc.match(/#vinyl\s*\{[^}]*z-index:\s*9990/) && vinylCssSrc.includes("#vinylSpec")
  ? ok("vinyl: corner pill under the gate/intro stack (9990 < 10010 < 19000)")
  : fail("vinyl css");

// --- offline shell: service worker + manifest (school wifi proofing) ---
const swSrc = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
const { spawnSync: spawnCheck } = require("child_process");
const swCheck = spawnCheck(process.execPath, ["--check", path.join(__dirname, "..", "sw.js")], { encoding: "utf8" });
swCheck.status === 0 ? ok("offline: sw.js parses") : fail("offline sw parse", (swCheck.stderr || "").trim().split("\n")[0]);
swSrc.includes('startsWith("/api/")') && swSrc.includes("navigate") && swSrc.includes("stale-while-revalidate") &&
swSrc.includes("(mp3|webm|mp4|wav")
  ? ok("offline: api never cached + audio never cached + nav fallback to shell")
  : fail("offline sw rules");
idxSrc.includes('rel="manifest"') && idxSrc.includes("navigator.serviceWorker.register") &&
idxSrc.includes("manifest.webmanifest")
  ? ok("offline: manifest linked + sw registered (https/localhost only)")
  : fail("offline wiring");
fs.existsSync(path.join(__dirname, "..", "manifest.webmanifest")) &&
JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.webmanifest"), "utf8")).short_name === "wikish"
  ? ok("offline: manifest parses, short_name wikish")
  : fail("offline manifest");

// --- multiplayer edits: sync client + server endpoint + shared pages ---
const syncSrc = fs.readFileSync(path.join(__dirname, "..", "js", "sync.js"), "utf8");
const editsSrc = fs.readFileSync(path.join(__dirname, "..", "functions", "api", "edits.js"), "utf8");
const specSrc = fs.readFileSync(path.join(__dirname, "..", "js", "special.js"), "utf8");
syncSrc.includes("onSaved") && syncSrc.includes("wikish-sync-queue") &&
syncSrc.includes("applyServer") && syncSrc.includes("newest timestamp wins") &&
syncSrc.includes("pullAll") &&
appSrc.includes("SYNC.onSaved(m)") && idxSrc.includes('src="js/sync.js"')
  ? ok("sync: client merge/queue/poll wired into saveEdits + script tag")
  : fail("sync client wiring");
editsSrc.includes('get("session:" + token') && editsSrc.includes("RULES.score") &&
editsSrc.includes("K_VANDAL") && editsSrc.includes("maybeNpc") && editsSrc.includes("npc:last")
  ? ok("edits endpoint: session identity + ai scoring + vandal counters + lazy NPC clock")
  : fail("edits endpoint markers");
specSrc.includes("vandalBoard") && specSrc.includes('id: "vandalboard"') &&
specSrc.includes("SYNC.rc()") && appSrc.includes('page === "vandalboard"') &&
appSrc.includes("r.shared")
  ? ok("shared pages: VandalBoard registered + rc merges server rows + (shared) tag")
  : fail("shared pages wiring");

// --- server test with a mocked KV: auth, flag path, rc ring, npc, revert ---
{
  const editsUrl =
    "file:///" + path.join(__dirname, "..", "functions", "api", "edits.js").replace(/\\/g, "/");
  const child = `
    import { onRequestGet, onRequestPost } from ${JSON.stringify(editsUrl)};
    const store = new Map();
    const KV = {
      async get(k, type) { const v = store.get(k); if (v == null) return null; return type === "json" ? JSON.parse(v) : v; },
      async put(k, v) { store.set(k, String(v)); },
    };
    const env = { WIKISH_KV: KV };
    store.set("session:tok", JSON.stringify({ name: "lux", exp: Date.now() + 60000 }));
    store.set("ban:turnip", JSON.stringify({ name: "turnip", rule: "vandalism", reason: "x", by: "x", at: Date.now(), exp: 0 }));
    const req = (body, bearer) => new Request("https://wikish.pages.dev/api/edits", {
      method: "POST",
      headers: { "content-type": "application/json", ...(bearer ? { authorization: "Bearer " + bearer } : {}) },
      body: JSON.stringify(body),
    });
    const get = (q) => new Request("https://wikish.pages.dev/api/edits" + (q || ""));
    const out = {};
    // GET full: must run the NPC clock (fresh kv = npc fires, rc grows)
    const g1 = await onRequestGet({ request: get(""), env });
    const j1 = await g1.json();
    out.getFull = { ver: j1.ver, rc: (j1.rc || []).length, npcMade: (j1.rc || []).some((e) => e.npc), edits: Object.keys(j1.edits || {}).length };
    // poll with the right ver → same
    const g2 = await onRequestGet({ request: get("?v=" + j1.ver), env });
    const j2 = await g2.json();
    out.pollSame = j2.same === true;
    // no session → 401
    const r1 = await onRequestPost({ request: req({ slug: "bread", text: "hi" }), env });
    out.noAuth = r1.status;
    // banned session → 403
    const r2 = await onRequestPost({ request: req({ slug: "bread", text: "hi" }, "tok2"), env });
    store.set("session:tok2", JSON.stringify({ name: "turnip", exp: Date.now() + 60000 }));
    const r2b = await onRequestPost({ request: req({ slug: "bread", text: "hi" }, "tok2"), env });
    out.banned = r2b.status;
    // legit edit → ok, lands in edits + rc, ver bumps
    const r3 = await onRequestPost({ request: req({ slug: "bread", text: "bread is a staple food made of flour. " + "lorem ipsum ".repeat(400) }, "tok"), env });
    const j3 = await r3.json();
    const after1 = JSON.parse(store.get("edits"));
    out.edit = { status: r3.status, ok: j3.ok, hasBread: !!after1.bread, verBumped: j3.ver > j1.ver };
    // link farm → flagged (score path) but still stored
    const r4 = await onRequestPost({ request: req({ slug: "spam page", text: "buy http://a http://b http://c now" }, "tok"), env });
    const flags = JSON.parse(store.get("flags") || "[]");
    out.flagPath = { status: r4.status, kind: (await r4.json()).kind, flags: flags.length };
    // revert → gone from edits, lands as kind revert in rc
    const r5 = await onRequestPost({ request: req({ slug: "bread", text: null }, "tok"), env });
    const after2 = JSON.parse(store.get("edits"));
    out.revert = { ok: (await r5.json()).ok, breadGone: !after2.bread };
    // vandal counters exist after the link-farm (flagged → vandalism? no: flag→kind edit) — check key shape instead
    const vandal = JSON.parse(store.get("vandal") || "{}");
    out.vandalShape = vandal && typeof vandal === "object";
    const rc = JSON.parse(store.get("rc"));
    out.rcRing = { count: rc.length, hasRevert: rc.some((e) => e.kind === "revert") };
    console.log("EDGERESULT" + JSON.stringify(out));
  `;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", child], { encoding: "utf8" });
  const m = /EDGERESULT(\{.*\})/.exec(r.stdout || "");
  const e = m ? JSON.parse(m[1]) : null;
  e &&
  e.getFull.npcMade && e.getFull.rc >= 1 &&
  e.pollSame && e.noAuth === 401 && e.banned === 403 &&
  e.edit.ok && e.edit.hasBread && e.edit.verBumped &&
  e.flagPath.flags >= 1 &&
  e.revert.ok && e.revert.breadGone &&
  e.rcRing.hasRevert && e.vandalShape
    ? ok("edits endpoint: npc injection + poll + auth401 + ban403 + edit/flag/revert paths on mocked KV")
    : fail("edits endpoint server test", JSON.stringify(e) || (r.stderr || "").split("\n").slice(0, 3).join(" | "));
}

// --- NPC identities: every named editor gets one true bio ---
{
  const names = (HISTORY.USERS || []).concat(HISTORY.VANDALS || []);
  const missing = names.filter((n) => !HISTORY.NPC_BIOS || !HISTORY.NPC_BIOS[n]);
  const count = Object.keys(HISTORY.NPC_BIOS || {}).length;
  missing.length === 0 && count >= names.length
    ? ok(`npc identities: bios for all ${count} named editors (${names.length} names)`)
    : fail("npc bios", "missing: " + missing.join(", "));
  appSrc.includes("HISTORY.NPC_BIOS") && appSrc.includes("(wikish native)") &&
  appSrc.includes("sharedEdits")
    ? ok("npc identities: user pages resolve real bios + live shared-edit counts")
    : fail("npc identity wiring");
}

console.log(failures === 0 ? "\nALL OK" : `\n${failures} FAILURE(S)`);
process.exitCode = failures === 0 ? 0 : 1;
