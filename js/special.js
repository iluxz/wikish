// wikish special pages — recent changes, wanted/lonely pages, what-links-here.
// feeds are date-seeded (everyone sees the same chaos per day), the backlink
// scanner chunks over a sample of the corpus so the UI never freezes.
const SPECIAL = (function () {
  const A = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile"];
  const B = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive", "machine", "number"];

  function norm(w) {
    return String(w == null ? "" : w).trim().toLowerCase();
  }

  const PAGES = [
    { id: "recentchanges", label: "RecentChanges", desc: "every edit, newest first" },
    { id: "vandalboard", label: "VandalBoard", desc: "the most vandalized articles, ranked" },
    { id: "wantedpages", label: "WantedPages", desc: "linked often, written never" },
    { id: "lonelypages", label: "LonelyPages", desc: "articles nobody links to" },
    { id: "whatlinkshere", label: "WhatLinksHere", desc: "backlinks for the current page" },
    { id: "random", label: "RandomPage", desc: "a coin flip with 8.5 billion sides" },
    { id: "contributions", label: "Contributions", desc: "every edit one user has made" },
    { id: "sandbox", label: "Sandbox", desc: "test edits that count for nothing" },
  ];

  function fmtAgo(m) {
    if (m < 1) return "just now";
    if (m < 60) return m + " min ago";
    const h = Math.floor(m / 60);
    if (h < 24) return h + " h ago";
    const d = Math.floor(h / 24);
    if (d < 365) return d + " d ago";
    return Math.floor(d / 365) + " y ago";
  }

  // shared edit-summary pools (recent changes + contributions both draw here)
  const SUMS = [
    "added bread (again)",
    "reverted to last known good bread",
    "fixed a typo (the typo WAS the content)",
    "intro copyedit, mostly vibes",
    "undid vandalism",
    "cited the same magazine four times for one claim",
    "removed the fan club section",
    "bot edit: standardized bread capitalization",
    "expanded the controversy section (it expanded itself)",
    "replaced spaces with existential dread",
    "removed personal fanfiction about the founder",
    "fixed a link (it was broken, like us)",
  ];
  const VSUMS = [
    "rvv rvv rvv",
    "LOL",
    "removed the boring parts (everything)",
    "bread is a slur",
    "THIS PAGE IS WRONG",
    'replaced the intro with "no"',
  ];

  // ---------- recent changes: your real local edits + deterministic site chaos ----------
  function recentChanges() {
    const d = new Date();
    const key = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    const rng = PRNG.makeRng("rc:" + key);
    const USERS = (typeof HISTORY !== "undefined" && HISTORY.USERS) || ["BreadEnjoyer87"];
    const VANDALS = (typeof HISTORY !== "undefined" && HISTORY.VANDALS) || ["Xx_BreadBoy_xX"];
    const out = [];
    const n = rng.int(12, 20);
    for (let i = 0; i < n; i++) {
      const vandal = rng.chance(0.22);
      out.push({
        title: rng.pick(A) + " " + rng.pick(B),
        user: vandal ? rng.pick(VANDALS) : rng.pick(USERS),
        summary: vandal ? rng.pick(VSUMS) : rng.pick(SUMS),
        delta: vandal ? -rng.int(500, 9000) : rng.int(-200, 3200),
        minor: !vandal && rng.chance(0.4),
        vandal,
        local: false,
        minsAgo: rng.int(3, 720),
      });
    }
    // your device's real activity floats to the top (minsAgo: -1 sorts first)
    try {
      if (typeof localStorage !== "undefined") {
        const map = JSON.parse(localStorage.getItem("wikish-edits") || "{}");
        for (const k of Object.keys(map)) {
          out.push({
            title: k,
            user: map[k].by || "you",
            summary: "your local edit (this device only)",
            delta: (map[k].text || "").length - 4000,
            minor: false,
            vandal: false,
            local: true,
            minsAgo: -1,
            ts: map[k].ts || "",
          });
        }
      }
    } catch (e) {}
    // the shared server activity: real edits from every device, NPC included
    try {
      if (typeof SYNC !== "undefined" && SYNC.isReady()) {
        SYNC.rc().forEach(function (e) {
          out.push({
            title: e.slug,
            user: e.by,
            summary: e.summary + (e.npc ? " (npc)" : ""),
            delta: e.delta,
            minor: !!e.minor,
            vandal: e.kind === "vandalism",
            local: false,
            shared: true,
            minsAgo: Math.max(0, Math.floor((Date.now() - e.ts) / 60000)),
          });
        });
        // a local edit that reached the server already has a shared row above
        const keep = [];
        for (const r of out) {
          if (r.local && r.title && SYNC.shared(r.title)) continue;
          keep.push(r);
        }
        out.length = 0;
        for (const r of keep) out.push(r);
      }
    } catch (e) {}
    out.sort((x, y) => x.minsAgo - y.minsAgo);
    return out;
  }

  // ---------- wanted pages: linked constantly, written never ----------
  function wantedPages() {
    const rng = PRNG.makeRng("wanted:" + new Date().toDateString());
    const pool = typeof CORPUS !== "undefined" && Array.isArray(CORPUS.seealso) && CORPUS.seealso.length
      ? CORPUS.seealso
      : ["bread corporation"];
    return rng.sample(pool, 12).map((t) => ({ title: t, links: rng.int(3, 60) }));
  }

  // ---------- lonely pages: orphans, honestly labeled ----------
  function lonelyPages() {
    const rng = PRNG.makeRng("lonely:" + new Date().toDateString());
    const pool = typeof CORPUS !== "undefined" && Array.isArray(CORPUS.seealso) && CORPUS.seealso.length
      ? CORPUS.seealso
      : ["bread corporation"];
    return rng.sample(pool, 10).map((t) => ({
      title: t,
      since: rng.int(2016, 2026),
      reason: rng.pick([
        "orphan — nothing links here",
        "orphan — linked only from a redirect that was deleted",
        "orphan — the article linking to it was nominated for deletion",
        "orphan — even the talk page left",
        "orphan — the only link came from the bread foundation, who deny everything",
      ]),
    }));
  }

  // ---------- what links here: the backlink scanner ----------
  // candidate titles: title-pool combos + seealso first words. the scanner
  // builds each candidate and looks for an href pointing at the target —
  // same encoding the article engine emits, compared case-insensitively.
  function candidates() {
    const list = [];
    for (const a of A) for (const b of B) list.push(a + " " + b);
    if (typeof CORPUS !== "undefined" && Array.isArray(CORPUS.seealso)) {
      for (const t of CORPUS.seealso) {
        const fw = String(t).split(" ")[0];
        if (fw && list.indexOf(fw) < 0) list.push(fw);
      }
    }
    return list;
  }

  // sync core (testable): scan a given candidate list, return linkers
  function scanLinks(word, cands) {
    const target = norm(word);
    const pat = ('href="?q=' + encodeURIComponent(target) + '"').toLowerCase();
    const hits = [];
    for (const c of cands) {
      const a = Article.build(c);
      if (a.word === target) continue;
      let linked = a.lead.toLowerCase().indexOf(pat) >= 0;
      if (!linked) {
        for (const s of a.sections) {
          if (s.html.join(" ").toLowerCase().indexOf(pat) >= 0) {
            linked = true;
            break;
          }
        }
      }
      if (linked) hits.push({ title: a.title, word: a.word });
    }
    return hits;
  }

  // async wrapper: chunked so the progress counter can actually paint
  function whatLinksHere(word, onProgress, done) {
    const target = norm(word);
    const rng = PRNG.makeRng("wlh:" + target);
    const all = candidates();
    const sample = rng.sample(all, Math.min(all.length, 300));
    const hits = [];
    let i = 0;
    function chunk() {
      const end = Math.min(i + 40, sample.length);
      const part = scanLinks(target, sample.slice(i, end));
      for (const h of part) hits.push(h);
      i = end;
      if (onProgress) onProgress(i, sample.length);
      if (i < sample.length) setTimeout(chunk, 0);
      else if (done) done(hits, sample.length);
    }
    chunk();
    return sample.length;
  }

  // ---------- contributions: this device's real edits by that user,
  // then a deterministic record of everything else they "did" ----------
  function contributions(user) {
    const name = String(user == null ? "" : user).trim() || "anonymous coward";
    const rng = PRNG.makeRng("contrib:" + name.toLowerCase());
    const out = [];
    // real local edits (this device only, honestly labeled)
    try {
      if (typeof localStorage !== "undefined") {
        const map = JSON.parse(localStorage.getItem("wikish-edits") || "{}");
        for (const k of Object.keys(map)) {
          if ((map[k].by || "") === name) {
            out.push({
              title: k,
              user: name,
              summary: "your local edit (this device only)",
              delta: (map[k].text || "").length - 4000,
              minor: false,
              vandal: false,
              local: true,
              minsAgo: -1,
              ts: map[k].ts || "",
            });
          }
        }
      }
    } catch (e) {}
    // shared server edits by this user — real multiplayer activity
    try {
      if (typeof SYNC !== "undefined" && SYNC.isReady()) {
        SYNC.rc().forEach(function (e) {
          if (String(e.by) !== name) return;
          out.push({
            title: e.slug,
            user: e.by,
            summary: e.summary + (e.npc ? " (npc)" : ""),
            delta: e.delta,
            minor: !!e.minor,
            vandal: e.kind === "vandalism",
            local: false,
            shared: true,
            minsAgo: Math.max(0, Math.floor((Date.now() - e.ts) / 60000)),
          });
        });
      }
    } catch (e) {}
    // the seeded record: same contributions for everyone, forever
    const n = rng.int(9, 16);
    const titles = rng.sample(candidates(), n);
    for (const t of titles) {
      const vandal = rng.chance(0.15);
      out.push({
        title: t,
        user: name,
        summary: vandal ? rng.pick(VSUMS) : rng.pick(SUMS),
        delta: vandal ? -rng.int(400, 7000) : rng.int(-150, 3000),
        minor: !vandal && rng.chance(0.35),
        vandal,
        local: false,
        minsAgo: rng.int(4, 260000), // up to ~6 months
      });
    }
    out.sort((x, y) => x.minsAgo - y.minsAgo);
    return out;
  }

  // ---------- category members: a seeded sample of articles in a category ----------
  function categoryMembers(cat) {
    const key = String(cat == null ? "" : cat).trim().toLowerCase();
    const rng = PRNG.makeRng("cat:" + key);
    const pool = candidates();
    const n = rng.int(8, 20);
    return rng.sample(pool, n).map((t) => {
      const a = Article.build(t);
      const plain = a.lead.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
      const cut = plain.split(". ")[0];
      const first = cut ? (cut.endsWith(".") ? cut : cut + ".") : plain;
      return {
        title: a.title,
        word: a.word,
        snippet: first.length > 180 ? first.slice(0, 177) + "…" : first,
        pages: rng.int(1, 4200),
      };
    });
  }

  // ---------- vandalboard: permanent server-side counters ----------
  function vandalBoard() {
    const v = typeof SYNC !== "undefined" && SYNC.vandal ? SYNC.vandal() : {};
    return Object.keys(v)
      .map((t) => ({ title: t, count: v[t] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }

  return { PAGES, fmtAgo, recentChanges, wantedPages, lonelyPages, scanLinks, whatLinksHere, contributions, categoryMembers, vandalBoard };
})();
