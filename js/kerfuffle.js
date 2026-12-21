// wikish kerfuffle mode — garbled words, rainbow everything, emoji artillery.
// activated ONLY through the admin panel (admin: please panic), max intensity,
// persisted in localStorage so it survives reloads until ended.
const KERF = (function () {
  const KEY = "wikish-kerfuffle";
  const LOOK = {
    a: "\u0251", b: "\u1e03", c: "\u03f2", d: "\u0501", e: "\u025b", f: "\u0192",
    g: "\u0261", h: "\u0127", i: "\u026a", j: "\u029d", k: "\u03ba", l: "\u217c",
    m: "\u0271", n: "\u0578", o: "\u03bf", p: "\u03c1", q: "q", r: "\u0433",
    s: "\u0455", t: "\u03c4", u: "\u03c5", v: "\u0475", w: "\u03c9", x: "\u0445",
    y: "\u03b3", z: "\u1e93",
  };
  const EMOJI = ["🌈", "✨", "🍞", "🥭", "🔥", "💀", "⭐", "🤡", "🌟", "🎉", "🪩", "🦝", "💬", "⚠️", "👾", "🛸", "🌀", "💥"];
  let fxTimer = null;
  let titleTimer = null;
  const garbled = new WeakSet();

  function active() {
    try {
      return localStorage.getItem(KEY) === "on";
    } catch (e) {
      return false;
    }
  }

  function garbleText(s) {
    let out = "";
    for (const ch of s) {
      const low = ch.toLowerCase();
      if (LOOK[low] && low !== "q" && /[a-z]/i.test(ch)) {
        out += Math.random() < 0.45 ? LOOK[low] : Math.random() < 0.5 ? ch.toUpperCase() : ch.toLowerCase();
      } else {
        out += ch;
      }
    }
    return out;
  }

  // walk text nodes under root, garble each once (inputs are never text
  // nodes, so the search box stays usable — you need it to escape)
  function garbleRoot(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p || p.tagName === "SCRIPT" || p.tagName === "STYLE" || p.closest(".no-garble"))
          return NodeFilter.FILTER_REJECT;
        return garbled.has(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      n.nodeValue = garbleText(n.nodeValue);
      garbled.add(n);
    }
  }

  function spawnEmoji(count, burst) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "kerf-emoji";
      s.textContent = EMOJI[Math.floor(Math.random() * EMOJI.length)];
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDuration = (burst ? 0.9 + Math.random() * 1.6 : 1.5 + Math.random() * 2) + "s";
      if (burst) s.style.top = Math.random() * 70 + "vh";
      s.addEventListener("animationend", () => s.remove());
      document.body.appendChild(s);
    }
  }

  function startFx() {
    if (fxTimer) return;
    document.body.classList.add("kerfuffle");
    spawnEmoji(40, true); // activation detonation
    fxTimer = setInterval(() => spawnEmoji(7, false), 700);
    const base = document.title;
    titleTimer = setInterval(() => {
      document.title = garbleText(base || "Wikish");
    }, 700);
  }

  function stopFx() {
    if (fxTimer) clearInterval(fxTimer);
    if (titleTimer) clearInterval(titleTimer);
    fxTimer = titleTimer = null;
    document.body.classList.remove("kerfuffle");
    document.querySelectorAll(".kerf-emoji").forEach((e) => e.remove());
  }

  function enable() {
    try {
      localStorage.setItem(KEY, "on");
    } catch (e) {}
    startFx();
    decorate();
  }

  function disable() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
    stopFx();
  }

  // garble whatever is on screen right now (call after every render)
  function decorate() {
    if (!active()) return;
    document.body.classList.add("kerfuffle");
    if (!fxTimer) startFx();
    for (const id of ["page", "topbar", "tabs"]) {
      const el = document.getElementById(id);
      if (el) garbleRoot(el);
    }
  }

  // restore on load if it was left on
  function boot() {
    if (active()) startFx();
  }

  return { active, enable, disable, decorate, boot, garbleText, burst: (n) => spawnEmoji(n || 8, true) };
})();
