/* how big is corpus.js, exactly?  read-only.   node tools/corpus-size.mjs */
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const P = resolve(ROOT, "js", "corpus.js");
const raw = readFileSync(P, "utf8");
const st = statSync(P);

const lines = raw.split("\n");
const nonEmpty = lines.filter(l => l.trim().length).length;

/* byte split: the `types` array vs everything else */
const tStart = raw.indexOf("types: [");
const tEnd = raw.indexOf("\n  founders: [");
const typesBytes = (tStart >= 0 && tEnd > tStart) ? tEnd - tStart : 0;
const poolsBytes = st.size - typesBytes;

/* evaluate to count precisely */
const sb = { console };
vm.createContext(sb);
vm.runInContext(raw + "\n;globalThis.__C = CORPUS;", sb, { filename: "corpus.js" });
const C = sb.__C;

const pools = {};
for (const [k, v] of Object.entries(C)) if (Array.isArray(v) && k !== "types") pools[k] = v.length;
const entries = Object.values(pools).reduce((a, b) => a + b, 0);
const types = C.types || [];

/* how many strings live inside the type objects (section prose etc) */
let typeStrings = 0, typeChars = 0;
const walk = (o) => {
  if (typeof o === "string") { typeStrings++; typeChars += o.length; return; }
  if (Array.isArray(o)) { o.forEach(walk); return; }
  if (o && typeof o === "object") { Object.values(o).forEach(walk); return; }
};
types.forEach(walk);

let poolChars = 0, poolStrings = 0;
for (const [k, v] of Object.entries(C)) {
  if (!Array.isArray(v) || k === "types") continue;
  for (const s of v) {
    if (typeof s === "string") { poolChars += s.length; poolStrings++; }
    else if (Array.isArray(s)) { for (const x of s) if (typeof x === "string") { poolChars += x.length; poolStrings++; } }
    else if (s && typeof s === "object") { walk(s); poolStrings++; }
  }
}

const kb = n => (n / 1024).toFixed(1) + " KB";
const top = Object.entries(pools).sort((a, b) => b[1] - a[1]).slice(0, 8);
const bot = Object.entries(pools).sort((a, b) => a[1] - b[1]).slice(0, 6);

console.log("");
console.log("=== file ===");
console.log(`  bytes        ${st.size.toLocaleString()}   (${kb(st.size)})`);
console.log(`  lines        ${lines.length.toLocaleString()}  (${nonEmpty.toLocaleString()} non-empty)`);
console.log(`  mtime        ${st.mtime.toISOString().slice(0, 16).replace("T", " ")}`);
console.log("");
console.log("=== where the bytes go ===");
console.log(`  types array  ${typesBytes.toLocaleString()} B   (${(100 * typesBytes / st.size).toFixed(1)}%)`);
console.log(`  pools        ${poolsBytes.toLocaleString()} B   (${(100 * poolsBytes / st.size).toFixed(1)}%)`);
console.log("");
console.log("=== content ===");
console.log(`  pools        ${Object.keys(pools).length}`);
console.log(`  pool entries ${entries.toLocaleString()}`);
console.log(`  types        ${types.length}`);
console.log(`  strings inside types  ${typeStrings.toLocaleString()}  (${(typeChars / 1024).toFixed(1)} KB of prose)`);
console.log(`  strings inside pools  ${entries.toLocaleString()}  (${(poolChars / 1024).toFixed(1)} KB)`);
console.log(`  avg pool size ${(entries / Object.keys(pools).length).toFixed(1)}`);
console.log("");
console.log("=== biggest pools ===");
for (const [k, n] of top) console.log(`  ${String(n).padStart(4)}  ${k}`);
console.log("=== smallest pools ===");
for (const [k, n] of bot) console.log(`  ${String(n).padStart(4)}  ${k}`);
console.log("");
console.log(`=== per generated article ===`);
console.log(`  corpus cost per article: ${kb(st.size)} shipped, 0 B at runtime (it is loaded once)`);
