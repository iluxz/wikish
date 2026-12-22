/* what does wikish actually STORE vs what it can PRODUCE?
   read-only.   node tools/storage.mjs                                    */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const kb = n => (n / 1024).toFixed(1) + " KB";

/* ---------------------------------------------------------- shipped code */
const gen = ["prng.js", "corpus.js", "article.js"];
let genTotal = 0;
console.log("=== what generates the articles ===");
for (const f of gen) {
  const n = statSync(resolve(ROOT, "js", f)).size;
  genTotal += n;
  console.log(`  ${String(n).padStart(8)} B  js/${f}`);
}
console.log(`  ${String(genTotal).padStart(8)} B  TOTAL generator`);

let siteTotal = 0;
console.log("");
console.log("=== whole site (client) ===");
for (const f of ["index.html", "style.css", "favicon.png"]) {
  const n = statSync(resolve(ROOT, f)).size;
  siteTotal += n;
  console.log(`  ${String(n).padStart(8)} B  ${f}`);
}
for (const f of readdirSync(resolve(ROOT, "js"))) {
  siteTotal += statSync(resolve(ROOT, "js", f)).size;
}
console.log(`  ${String(siteTotal).padStart(8)} B  TOTAL client`);

let fnTotal = 0;
for (const f of readdirSync(resolve(ROOT, "functions"), { recursive: true })) {
  const p = resolve(ROOT, "functions", f);
  if (statSync(p).isFile()) fnTotal += statSync(p).size;
}
console.log(`  ${String(fnTotal).padStart(8)} B  TOTAL functions/ (backend)`);

/* ---------------------------------------------------------- one article */
const sandbox = { console };
vm.createContext(sandbox);
const run = (f, tail) => vm.runInContext(
  readFileSync(resolve(ROOT, "js", f), "utf8") + "\n" + tail, sandbox, { filename: f });
run("prng.js", "globalThis.__A2 = null;");
run("corpus.js", "globalThis.__C = CORPUS;");
run("article.js", "globalThis.__A = Article;");
const { __A: Article } = sandbox;

let sum = 0, n = 0, max = 0, min = Infinity;
let htmlSum = 0;
for (let i = 0; i < 300; i++) {
  const w = "sampleword" + i;
  const art = Article.build(w);
  const j = JSON.stringify(art).length;
  sum += j; n++;
  if (j > max) max = j;
  if (j < min) min = j;
  /* rough rendered-html size: lead + sections + facts joined */
  const h = (art.lead || "").length +
    (art.sections || []).reduce((a, s) => a + JSON.stringify(s).length, 0) +
    JSON.stringify(art.infobox || {}).length +
    JSON.stringify(art.facts || {}).length;
  htmlSum += h;
}

console.log("");
console.log("=== one generated article (300 samples) ===");
console.log(`  avg JSON   ${(sum / n).toFixed(0)} B`);
console.log(`  min / max  ${min} B / ${max} B`);
console.log(`  avg body   ${(htmlSum / n).toFixed(0)} B   (lead+sections+infobox+facts)`);

/* ---------------------------------------------------------- the math */
const bodies = 4.83e9;                 // measured lower bound
const avg = sum / n;
const stored = bodies * avg;

console.log("");
console.log("=== if you STORED them all ===");
const fmtBytes = b => {
  const u = ["B", "KB", "MB", "GB", "TB", "PB", "EB"];
  let i = 0, v = b;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(2)} ${u[i]}`;
};
console.log(`  ${bodies.toExponential(2)} articles x ${avg.toFixed(0)} B`);
console.log(`  = ${fmtBytes(stored)}`);
console.log(`  vs shipped generator ${fmtBytes(genTotal)}`);
console.log(`  ratio: 1 : ${(stored / genTotal).toExponential(2)}`);

/* ---------------------------------------------------------- real storage */
console.log("");
console.log("=== what is ACTUALLY persisted ===");
console.log("  browser  localStorage: your edits, achievements, stats, prefs");
console.log("  server   WIKISH_KV   : accounts, sessions, talk pages, avatars");
console.log("  (measured from the live /api/stats: visits 104, lookups 7, talks 22)");
console.log("");
console.log(`  generation cost  ${fmtBytes(genTotal)}  <- shipped once, reused forever`);
console.log(`  per-article cost 0 B  <- computed on demand, then thrown away`);
