// wikish rules — the terms of service, the ban ladder, the admin seed and
// the background "wikish ai". one file, loaded two ways:
//   browser: <script src="js/wikishrules.js">  → sets globalThis.RULES
//   worker:  import "../../js/wikishrules.js" → same globalThis.RULES
// no import/export statements here, so it is valid as both a classic
// script and an esm module. localStorage only ever touched inside
// functions (the cloudflare worker never calls those).
globalThis.RULES = (function () {
  "use strict";

  const DAY = 86400000;

  // the ladder: 1 day → 3 days → 1 week → termination
  const DURATIONS = { "1day": DAY, "3days": 3 * DAY, "week": 7 * DAY, permanent: 0 };
  const DURATION_LABELS = { "1day": "1 day", "3days": "3 days", week: "1 week", permanent: "permanent" };

  // the three rules (also rendered verbatim on the rules page)
  const RULE_LIST = [
    {
      id: "nsfw",
      title: "no nsfw profile pictures or content",
      body: "the skin detector on uploads is crude but earnest. if it says no, it's no. text counts too — nobody asked for that in talk.",
    },
    {
      id: "harassment",
      title: "no harassment in edits or comments",
      body: "edit wars are a feature. personal attacks are not. the ai reads comments; it does not have a sense of humor about death wishes.",
    },
    {
      id: "vandalism",
      title: "no vandalism — but edits are still edits",
      body: "reverting each other into oblivion is the sport. garbage edits, link spam and all-caps manifestos get queued for human review, and humans here are scarce.",
    },
  ];

  // the ai: BAN lists auto-ban (3 days, by "wikish ai"), FLAG lists go to
  // the review queue in the admin panel. keep it small and defensible —
  // this runs on every comment and edit.
  const BAN = {
    harassment: ["kill yourself", "kys", "go die", "i hope you die", "you should die", "drink bleach"],
    nsfw: ["child porn", "kiddy porn", "pornhub.com", "onlyfans.com", "xvideos.com", "nude pics of"],
    vandalism: ["free robux", "click here now", "buy followers", "crypto airdrop"],
  };
  const FLAG = {
    harassment: ["idiot", "moron", "worthless", "pathetic loser", "i hate you"],
    nsfw: ["nsfw", "nude", "naked", "porn", "hentai", "onlyfans"],
    vandalism: ["visit my channel", "subscribe to me", "check out my website"],
  };

  // who the panel belongs to. seed accounts get the admin flag on their
  // next login/me() and can grant it to others from the panel itself.
  // checked against the real /api/users list (2026-12-30): lux, turnip,
  // opencode, ChatGPT, decryptTest, filter_tester. StylePreview = local
  // test account. never add names that don't exist — a stranger could
  // register them and inherit the flag.
  const ADMIN_SEED = ["lux", "StylePreview", "turnip"];

  // ---------- scoring (the "ai") ----------
  function score(text, kind) {
    const t = String(text || "").toLowerCase();
    if (!t.trim()) return { level: "clean", rule: null, hit: null };
    const rules = ["harassment", "nsfw", "vandalism"];
    for (const r of rules) {
      for (const w of BAN[r]) {
        if (t.indexOf(w) >= 0) return { level: "ban", rule: r, hit: w };
      }
    }
    for (const r of rules) {
      for (const w of FLAG[r]) {
        if (t.indexOf(w) >= 0) return { level: "flag", rule: r, hit: w };
      }
    }
    // heuristics: caps-lock manifestos and link farms (talk only — article
    // titles legitimately shout sometimes)
    const letters = String(text || "").replace(/[^a-z]/gi, "");
    if (kind === "talk" && letters.length >= 24) {
      const upper = letters.replace(/[^A-Z]/g, "").length;
      if (upper / letters.length >= 0.75) {
        return { level: "flag", rule: "vandalism", hit: "all-caps manifesto" };
      }
    }
    const links = (String(text || "").match(/https?:\/\//g) || []).length;
    if (links >= 3) return { level: "flag", rule: "vandalism", hit: "link farm" };
    return { level: "clean", rule: null, hit: null };
  }

  // ---------- ban records ----------
  // record: { name, rule, reason, by, at, exp } — exp 0 = permanent
  const BAN_KEY = "wikish-bans";
  const FLAG_KEY = "wikish-flags";
  const ADMIN_KEY = "wikish-admins";

  // localStorage when there is one (browser), an in-memory shim when there
  // isn't (node smoke tests, a worker) — the store API stays the same
  const mem = {};
  const store =
    typeof localStorage !== "undefined"
      ? localStorage
      : {
          getItem: (k) => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
          setItem: (k, v) => {
            mem[k] = String(v);
          },
          removeItem: (k) => {
            delete mem[k];
          },
        };

  function read(key) {
    try {
      const v = JSON.parse(store.getItem(key) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function write(key, v) {
    try {
      store.setItem(key, JSON.stringify(v));
    } catch (e) {}
  }

  function isExpired(rec) {
    return rec && rec.exp > 0 && rec.exp < Date.now();
  }

  function localBans() {
    return read(BAN_KEY).filter((b) => !isExpired(b));
  }
  function localBan(name) {
    const lower = String(name || "").toLowerCase();
    return localBans().find((b) => String(b.name).toLowerCase() === lower) || null;
  }
  function addLocalBan(rec) {
    const list = read(BAN_KEY).filter((b) => String(b.name).toLowerCase() !== String(rec.name).toLowerCase() && !isExpired(b));
    list.push(rec);
    write(BAN_KEY, list);
    return rec;
  }
  function liftLocalBan(name) {
    const lower = String(name || "").toLowerCase();
    write(BAN_KEY, read(BAN_KEY).filter((b) => String(b.name).toLowerCase() !== lower));
  }

  function localFlags() {
    return read(FLAG_KEY);
  }
  function addLocalFlag(rec) {
    const list = read(FLAG_KEY);
    rec.id = rec.id || "L" + Date.now() + Math.floor(Math.random() * 1000);
    list.unshift(rec);
    while (list.length > 50) list.pop();
    write(FLAG_KEY, list);
    return rec;
  }
  function resolveLocalFlag(id) {
    write(FLAG_KEY, read(FLAG_KEY).filter((f) => f.id !== id));
  }

  // admins = seed accounts + anyone granted locally (offline mode)
  function isAdminLocal(name) {
    const lower = String(name || "").toLowerCase();
    if (ADMIN_SEED.some((s) => s.toLowerCase() === lower)) return true;
    return read(ADMIN_KEY).some((s) => String(s).toLowerCase() === lower);
  }
  function localAdmins() {
    return read(ADMIN_KEY);
  }
  function addLocalAdmin(name) {
    const list = read(ADMIN_KEY);
    const lower = String(name || "").toLowerCase();
    if (!list.some((s) => String(s).toLowerCase() === lower)) {
      list.push(name);
      write(ADMIN_KEY, list);
    }
  }
  function removeLocalAdmin(name) {
    const lower = String(name || "").toLowerCase();
    write(ADMIN_KEY, read(ADMIN_KEY).filter((s) => String(s).toLowerCase() !== lower));
  }

  function banMessage(rec) {
    if (!rec) return "banned.";
    const when = rec.exp > 0 ? "until " + new Date(rec.exp).toISOString().slice(0, 10) : "permanently";
    return "banned " + when + " — " + (rec.reason || "terms of service") + " (by " + (rec.by || "nobody") + ")";
  }

  // ---------- the rules page content ----------
  const page = {
    intro:
      "wikish is a free encyclopedia anyone can edit. that was always going to attract a legal department eventually. these are the rules; the ban ladder below is how they're enforced.",
    enforcement: [
      "bans are issued by the site owner's accounts and by the wikish ai — a small local heuristic that reads every comment and edit for the three rules above. it auto-bans the worst (3 days, attributed to \"wikish ai\") and queues the sketchy stuff for human review in the admin panel.",
      "the ai runs in your browser and on the cloudflare worker. no api keys, no model calls, no data leaves for training — it's a word list with confidence issues.",
      "admin access is not a passphrase anymore. it's bound to accounts: the owner's accounts are seeded, everyone else gets granted (or revoked) from the panel itself.",
    ],
    appeals:
      "appeals: file a ticket with the bread foundation. the bread foundation has not responded to a ticket since 1984. your ban is probably permanent anyway.",
    lockdown:
      "banned accounts are fully locked out: no login, no comments, no edits, no profile pictures. expired bans lift themselves; permanent ones don't.",
  };

  return {
    DAY,
    DURATIONS,
    DURATION_LABELS,
    RULE_LIST,
    BAN,
    FLAG,
    ADMIN_SEED,
    score,
    localBans,
    localBan,
    addLocalBan,
    liftLocalBan,
    localFlags,
    addLocalFlag,
    resolveLocalFlag,
    isAdminLocal,
    localAdmins,
    addLocalAdmin,
    removeLocalAdmin,
    banMessage,
    page,
  };
})();
