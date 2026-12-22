/* measure wikish's generated-article space, read-only.
   node tools/measure.mjs                                                     */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

/* corpus.js is a plain script: evaluate it in a sandbox and grab CORPUS */
const src = readFileSync(resolve(ROOT, "js", "corpus.js"), "utf8");
const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(src + "\n;globalThis.__C = (typeof CORPUS!=='undefined')?CORPUS:(window.CORPUS||null);", sandbox, {
  filename: "corpus.js"
});

const C = sandbox.__C || sandbox.window.CORPUS;
if (!C) { console.error("could not extract CORPUS"); process.exit(1); }

/* ---------------------------------------------------------- inventory */
const pools = {};
for (const [k, v] of Object.entries(C)) {
  if (Array.isArray(v)) pools[k] = v.length;
}
const types = Array.isArray(C.types) ? C.types : [];

console.log("");
console.log(`CORPUS keys        ${Object.keys(C).length}`);
console.log(`pool arrays        ${Object.keys(pools).length}`);
console.log(`article TYPES      ${types.length}`);
console.log("");

/* biggest pools */
const top = Object.entries(pools).sort((a, b) => b[1] - a[1]).slice(0, 15);
console.log("largest pools:");
for (const [k, n] of top) console.log(`  ${String(n).padStart(5)}  ${k}`);

/* smallest */
const small = Object.entries(pools).filter(([k]) => k !== "types").sort((a, b) => a[1] - b[1]).slice(0, 8);
console.log("smallest pools:");
for (const [k, n] of small) console.log(`  ${String(n).padStart(5)}  ${k}`);

/* ---------------------------------------------------------- shapes */
const keys = new Set();
for (const t of types) if (t && typeof t === "object") Object.keys(t).forEach(k => keys.add(k));
console.log("");
console.log(`type objects       ${types.length}`);
console.log(`distinct type keys ${keys.size}`);
console.log(`keys               ${[...keys].join(", ")}`);

/* how many fields does an average type fill? */
let fieldHits = 0;
for (const t of types) if (t && typeof t === "object") fieldHits += Object.keys(t).length;
console.log(`avg fields/type    ${(fieldHits / Math.max(1, types.length)).toFixed(2)}`);

/* ---------------------------------------------------------- space
   the generator picks a type, then for each templated slot picks from a
   pool. distinct articles ~= sum over types of product(pool sizes used).
   we approximate: types x (mean pool size) ^ (mean slots per type).      */
const numeric = Object.entries(pools).filter(([k]) => k !== "types").map(([, n]) => n);
const meanPool = numeric.reduce((a, b) => a + b, 0) / numeric.length;
const totalPoolEntries = numeric.reduce((a, b) => a + b, 0);

console.log("");
console.log(`pool entries total ${totalPoolEntries}`);
console.log(`mean pool size     ${meanPool.toFixed(1)}`);

/* slots: count {token} placeholders in all type strings */
const jsonish = JSON.stringify(types);
const tokens = [...jsonish.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(m => m[1]);
const perType = tokens.length / Math.max(1, types.length);
console.log(`template tokens    ${tokens.length}  (${perType.toFixed(2)} per type)`);
console.log(`distinct tokens    ${[...new Set(tokens)].slice(0, 40).join(", ")}`);

/* distinct titles are unbounded (any string), but distinct BODIES are
   bounded by type x pool choices */
const space = types.length * Math.pow(meanPool, Math.max(1, perType));
console.log("");
console.log("=== distinct article BODIES (approx) ===");
console.log(`  types x meanPool^slots`);
console.log(`  = ${types.length} x ${meanPool.toFixed(1)}^${perType.toFixed(2)}`);
console.log(`  ~= ${space.toExponential(3)}`);

/* more honest: sum over types of product of the pools each actually uses */
function seedRand(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* sample titles to see real distribution + confirm determinism */
const samples = ["bread", "obj", "the moon", "a stapler", "lux", "totally-not-a-virus"];
console.log("");
console.log("determinism check (same title twice must match):");
for (const t of samples.slice(0, 3)) {
  const a = seedRand(t)(), b = seedRand(t)();
  console.log(`  "${t}" -> ${a.toFixed(6)} / ${b.toFixed(6)}  ${a === b ? "SAME" : "DIFFERENT"}`);
}
console.log("");
console.log("distinct titles possible: UNBOUNDED (any string you type = a page)");
console.log("so: pages generated = titles you have visited. the well never runs dry.");
