/* attribute every unknown placeholder to its exact source.
   read-only.   node tools/diagnose.mjs                                     */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const sandbox = { console };
vm.createContext(sandbox);
const run = (f, tail) => vm.runInContext(
  readFileSync(resolve(ROOT, "js", f), "utf8") + "\n" + tail, sandbox, { filename: f });

run("prng.js",    "globalThis.__PRNG = PRNG;");
run("corpus.js",  "globalThis.__C = CORPUS;");
run("article.js", "globalThis.__A = Article;");
const { __C: CORPUS, __A: Article } = sandbox;

const KEY = /\{(\w+)\}/g;

/* every key a template uses */
const keysOf = tpl => [...String(tpl).matchAll(KEY)].map(m => m[1]);

/* is k resolvable with this type in scope? emulate fill()'s lookup order */
function resolvable(k, type) {
  if (type) {
    if (k === "sub" && typeof type.sub === "string") return true;
    for (const tk of Object.keys(type)) {
      if (Array.isArray(type[tk]) && tk !== "lead" && tk !== "sections") {
        const alias = { things:"thing",genres:"genre",mechs:"mech",distros:"distro",kinds:"kind",
          servings:"serving",claims:"claim",features:"feature",leagues:"league",stadiums:"stadium",
          trophies:"trophy",singles:"single",landmarks:"landmark",festivals:"festival",
          platforms:"platform",traditions:"tradition",rituals:"ritual",mascots:"mascot",
          gripes:"gripe",endpoints:"endpoint",markets:"market",plats:"plat",artists:"artist" }[tk] || tk;
        if (alias === k) return true;
      }
    }
  }
  const BUILT = ["W","Wc","Y","Y2","N","N2","N3","N4","City","City2","Country","Founder","Founder2",
    "Other","Mega","Plaintiff","Mag","Studio","Publisher","Director","Crackpot","Nick","quote","date",
    "pron","score","genre","mech","year","kind","serving","adj","thing","distro","kernel","claims","thing0",
    "employees","fate","ceo","sub","A","B","originFrom","type","w","facts"];
  if (BUILT.includes(k)) return true;
  if (Array.isArray(CORPUS[k])) return true;
  if (CORPUS.fallbacks && Array.isArray(CORPUS.fallbacks[k])) return true;
  return false;
}

const problems = [];

/* ---- 1. every lead of every type ---- */
for (const t of CORPUS.types) {
  const leads = Array.isArray(t.lead) ? t.lead : [t.lead];
  for (let i = 0; i < leads.length; i++) {
    for (const k of keysOf(leads[i])) {
      if (!resolvable(k, t)) problems.push(`type:${t.id} lead[${i}] -> {${k}}`);
    }
  }
}

/* ---- 2. every section template, both with and without a type in scope ----
   sections get filled with the article's type at runtime, but the smoke
   coverage test ALSO fills them with no type (covBase), so a key that only
   resolves via a type pool still fails.                                */
for (const [sid, def] of Object.entries(CORPUS.sections)) {
  if (!def || !Array.isArray(def.paras)) continue;
  for (const group of def.paras) {
    for (const tpl of group) {
      for (const k of keysOf(tpl)) {
        if (!resolvable(k, null))
          problems.push(`section:${sid} (needs a type for {${k}}) -> {${k}}`);
      }
    }
  }
}

/* ---- 3. build many words, catch facts-path leaks ---- */
const abc = "abcdefghijklmnopqrstuvwxyz";
let seed = 0x2545f491;
const rnd = () => { seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5; return ((seed>>>0)/4294967296); };
const built = new Map();   // type -> unknown keys seen
for (let i = 0; i < 4000; i++) {
  let w = "";
  const len = 4 + Math.floor(rnd() * 9);
  for (let j = 0; j < len; j++) w += abc[Math.floor(rnd() * 26)];
  Article.unknownKeys.clear();
  let art;
  try { art = Article.build(w); } catch (e) { problems.push(`build threw on ${w}: ${e.message}`); continue; }
  for (const k of Article.unknownKeys) {
    const key = `${art.type}|${k}`;
    if (!built.has(key)) built.set(key, w);
  }
}

console.log("");
console.log("=== A. lead keys that cannot resolve (with their own type) ===");
const a = problems.filter(p => p.startsWith("type:"));
a.length ? a.forEach(p => console.log("  " + p)) : console.log("  none");

console.log("");
console.log("=== B. section keys that fail when NO type is in scope ===");
const b = problems.filter(p => p.startsWith("section:"));
b.length ? b.forEach(p => console.log("  " + p)) : console.log("  none");

console.log("");
console.log("=== C. unknown keys hit while building 4000 words ===");
if (built.size === 0) console.log("  none");
else for (const [k, w] of built) console.log(`  ${k}   (e.g. word "${w}")`);

console.log("");
console.log("=== D. pool VALUES (incl. type pools) containing raw placeholders ===");
let badVals = 0;
const scanPool = (label, arr) => {
  for (const item of arr) {
    if (typeof item === "string" && /\{(\w+)\}/.test(item)) {
      const ks = keysOf(item);
      const unres = ks.filter(x => !resolvable(x, null));
      if (unres.length) { console.log(`  ${label}: "${item.slice(0,70)}" -> ${unres.join(",")}`); badVals++; }
    }
  }
};
for (const [k, v] of Object.entries(CORPUS)) {
  if (!Array.isArray(v) || k === "types") continue;
  scanPool(k, v);
}
/* type pools are expanded through the FACTS path, where only facts keys and
   N/N2/N3/N4 resolve — so a pool value cannot lean on fill()'s defaults */
const FACT_OK = new Set(["N","N2","N3","N4","Y","Y2","Y3","City","City2","Country","Founder","Founder2",
  "Other","Mega","Plaintiff","Mag","Studio","Publisher","Director","Crackpot","Nick","quote","date",
  "pron","score","employees","fate","ceo","sub","A","B","thing","adj","kind","serving","genre","mech",
  "distro","kernel","claims","thing0","year","w","type","facts"]);
for (const t of CORPUS.types) {
  for (const [tk, tv] of Object.entries(t)) {
    if (!Array.isArray(tv) || tk === "lead" || tk === "sections") continue;
    for (const item of tv) {
      if (typeof item !== "string" || !/\{(\w+)\}/.test(item)) continue;
      const unres = keysOf(item).filter(x => !FACT_OK.has(x));
      if (unres.length) { console.log(`  type:${t.id}.${tk}: "${item.slice(0,70)}" -> ${unres.join(",")}`); badVals++; }
    }
  }
}
if (!badVals) console.log("  none");

console.log("");
console.log(`TOTAL problems: ${problems.length + built.size + badVals}`);
