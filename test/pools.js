// print every array pool in corpus.js with its size, so we know what's thin
const fs = require("fs");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "js", "corpus.js"), "utf8");
eval(src + "\n;globalThis.CORPUS = CORPUS;");

function walk(obj, prefix) {
  for (const [k, v] of Object.entries(obj)) {
    const label = prefix ? prefix + "." + k : k;
    if (Array.isArray(v)) {
      if (v.length && typeof v[0] === "object" && !Array.isArray(v[0])) {
        console.log(`[${String(v.length).padStart(3)}] ${label} (object list)`);
        walk(v[0], label + "[]");
      } else {
        console.log(`[${String(v.length).padStart(3)}] ${label}`);
      }
    } else if (v && typeof v === "object") {
      walk(v, label);
    }
  }
}
walk(CORPUS, "");
