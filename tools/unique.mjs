/* how many UNIQUE articles does wikish really produce?

   what we know:
     - deterministic: same word -> byte-identical article (verified)
     - seed = xmur3(word) -> uint32, so max 2^32 seeds
     - BUT fakePron(w, rng) draws once per syllable, so two words sharing a
       seed still diverge if their vowel/consonant shapes differ
     - therefore body = f(word), and the word is unbounded

   so we measure empirically: mint N words, fingerprint each article on the
   WORD-INDEPENDENT parts only (type + facts + infobox), count distinct,
   and if collisions appear, estimate the space by birthday paradox.

   fingerprint excludes: word, title, pron, and any string containing the
   raw word (those are just the word echoed back).

   read-only.   node tools/unique.mjs [N]                                    */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const N = Number(process.argv[2]) || 1_000_000;

const sandbox = { console };
vm.createContext(sandbox);
const run = (f, tail) => vm.runInContext(
  readFileSync(resolve(ROOT, "js", f), "utf8") + "\n" + tail, sandbox, { filename: f });

run("prng.js",    "globalThis.__PRNG = PRNG;");
run("corpus.js",  "globalThis.__C = CORPUS;");
run("article.js", "globalThis.__A = Article;");
const { __PRNG: PRNG, __C: CORPUS, __A: Article } = sandbox;

const sha = s => createHash("sha1").update(s).digest("hex").slice(0, 20);

/* ---------------------------------------------------------- fingerprint
   everything that is a pure rng draw and cannot contain the typed word */
function fingerprint(art) {
  return JSON.stringify({
    type: art.type,
    facts: art.facts,                       // drawn once, before any prose
    ibKeys: Object.keys(art.infobox || {}),
    ibRows: Object.entries(art.infobox || {})
      .filter(([k, v]) => typeof v !== "string" || v.length < 400)
      .map(([k, v]) => [k, v]),
    heads: (art.sections || []).map(s => s.h || s.title || s.head || "")
  });
}
/* full body with the raw word scrubbed, as a cross-check */
function scrubbed(art) {
  let s = JSON.stringify(art);
  const w = String(art.word || "");
  const variants = [w, w.toLowerCase(), w.toUpperCase(),
    w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()];
  for (const v of variants) if (v) s = s.split(v).join("~");
  return s;
}

/* ---------------------------------------------------------- sampler */
let a = 0x9e3779b9;
const rnd = () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const abc = "abcdefghijklmnopqrstuvwxyz";
const randWord = () => {
  const len = 3 + Math.floor(rnd() * 12);
  let s = "";
  for (let i = 0; i < len; i++) s += abc[Math.floor(rnd() * 26)];
  return s;
};

console.log("");
console.log(`samples            ${N.toLocaleString()}`);
console.log(`types in corpus    ${CORPUS.types.length}`);
console.log(`uint32 ceiling     ${(2 ** 32).toLocaleString()}`);
console.log("");

const fpSeen = new Map();     // fingerprint -> first word
const scSeen = new Map();     // scrubbed body -> first word
const seeds = new Map();
const typeCount = new Map();
const words = new Set();

const fpCollide = [];         // {fp, w1, w2}
const scCollide = [];

const t0 = Date.now();
let built = 0, failed = 0;
const PROGRESS = Math.max(1, Math.floor(N / 20));

for (let i = 0; i < N; i++) {
  const w = randWord();
  if (words.has(w)) continue;
  words.add(w);

  let art;
  try { art = Article.build(w); } catch { failed++; continue; }
  built++;

  if (built % PROGRESS === 0) {
    const el = (Date.now() - t0) / 1000;
    const rate = built / el;
    const eta = (N - built) / rate;
    process.stdout.write(
      `  ${built.toLocaleString()}/${N.toLocaleString()}  ${rate.toFixed(0)}/s  elapsed ${el.toFixed(0)}s  eta ${(eta / 60).toFixed(1)}min  fp=${fpSeen.size}  sc=${scSeen.size}\n`);
  }

  const fp = fingerprint(art);
  const h1 = sha(fp);
  const prev1 = fpSeen.get(h1);
  if (prev1 === undefined) fpSeen.set(h1, w);
  else if (fpCollide.length < 50) fpCollide.push({ w1: prev1, w2: w });

  const h2 = sha(scrubbed(art));
  const prev2 = scSeen.get(h2);
  if (prev2 === undefined) scSeen.set(h2, w);
  else if (scCollide.length < 50) scCollide.push({ w1: prev2, w2: w });

  const s = PRNG.makeRng(w).seed;
  if (!seeds.has(s)) seeds.set(s, w);

  typeCount.set(art.type, (typeCount.get(art.type) || 0) + 1);
}
const ms = Date.now() - t0;

console.log(`built             ${built.toLocaleString()}  (${failed} failed, ${ms} ms, ${(built / ms * 1000).toFixed(0)}/s)`);
console.log(`distinct words    ${words.size.toLocaleString()}`);
console.log(`distinct seeds    ${seeds.size.toLocaleString()}   (uint32 space ${(2 ** 32).toLocaleString()})`);
console.log("");
console.log(`distinct FINGERPRINTS (type+facts+infobox)  ${fpSeen.size.toLocaleString()}`);
console.log(`distinct SCRUBBED BODIES                    ${scSeen.size.toLocaleString()}`);
console.log(`fingerprint collisions                     ${fpCollide.length}${fpCollide.length >= 50 ? "+" : ""}`);
console.log(`scrubbed-body collisions                    ${scCollide.length}${scCollide.length >= 50 ? "+" : ""}`);
console.log("");

/* ---------------------------------------------------------- estimate */
function birthday(n, k) {
  if (k <= 0) return Infinity;                 // no collisions -> lower bound
  return (n * (n - 1)) / (2 * k);
}
const kFp = fpCollide.length, kSc = scCollide.length;
console.log("=== birthday estimate of the true space ===");
if (kFp === 0) {
  console.log(`  fingerprint: 0 collisions in ${fpSeen.size} -> space > ~${((fpSeen.size * fpSeen.size) / 2).toExponential(2)} (95% conf)`);
} else {
  console.log(`  fingerprint: ${kFp} collisions -> ~${birthday(fpSeen.size, kFp).toExponential(3)} distinct`);
}
if (kSc === 0) {
  console.log(`  scrubbed:    0 collisions in ${scSeen.size} -> space > ~${((scSeen.size * scSeen.size) / 2).toExponential(2)} (95% conf)`);
} else {
  console.log(`  scrubbed:    ${kSc} collisions -> ~${birthday(scSeen.size, kSc).toExponential(3)} distinct`);
}
console.log("");

if (fpCollide.length) {
  console.log("=== example fingerprint collisions (structurally identical) ===");
  for (const c of fpCollide.slice(0, 5)) {
    const A = Article.build(c.w1), B = Article.build(c.w2);
    console.log(`  "${c.w1}" vs "${c.w2}"  type=${A.type}/${B.type}`);
    console.log(`     year ${A.facts?.Y} vs ${B.facts?.Y}   city ${A.facts?.City} vs ${B.facts?.City}`);
    console.log(`     same fingerprint = SAME article apart from the typed word`);
  }
}
if (scCollide.length) {
  console.log("");
  console.log("=== example scrubbed-body collisions (byte-identical modulo word) ===");
  for (const c of scCollide.slice(0, 5)) {
    console.log(`  "${c.w1}" vs "${c.w2}"`);
  }
}

/* ---------------------------------------------------------- types */
console.log("");
console.log("=== type spread ===");
for (const [t, n] of [...typeCount].sort((x, y) => y[1] - x[1])) {
  console.log(`  ${String(n).padStart(7)}  ${t}`);
}
console.log(`  types seen: ${typeCount.size} / ${CORPUS.types.length}`);

console.log("");
console.log("=== VERDICT ===");
console.log(`unique bodies (word-independent structure) ~= ${kFp ? birthday(fpSeen.size, kFp).toExponential(2) : ">" + ((fpSeen.size ** 2) / 2).toExponential(2)}`);
console.log(`unique pages  = unbounded (you type the title)`);
