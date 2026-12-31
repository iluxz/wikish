// wikish backend client — dual-mode: cloudflare pages (real server) or
// github pages (static, everything falls back to localStorage). the site
// probes /api/health on load; no backend anywhere = current behavior,
// zero regression, files stay files.
const Backend = (function () {
  let online = false;
  let ready = null;
  const TOKEN_KEY = "wikish-cloud-token";
  const TALK_KEY = "wikish-talk-local:";
  // same-origin ONLY when we are the backend host (wikish.pages.dev or a
  // local wrangler dev server). every other home — github.io, raw.githack,
  // a school share, even a local file:// open — talks straight to the
  // cloudflare backend, so multiplayer follows the files anywhere.
  const API_BASE =
    /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ||
    location.hostname === "wikish.pages.dev" ||
    location.hostname.endsWith(".wikish.pages.dev")
      ? "api"
      : "https://wikish.pages.dev/api";

  function init() {
    ready = fetch(API_BASE + "/health", { headers: { accept: "application/json" } })
      .then((r) => (r.ok ? r.json().then((j) => !!(j && j.ok)).catch(() => false) : false))
      .then((ok) => {
        online = ok;
        return ok;
      })
      .catch(() => {
        online = false;
        return false;
      });
    return ready;
  }

  function whenReady() {
    return ready || Promise.resolve(false);
  }

  // ---------- talk: local always, server when available (merged, deduped) ----------
  function localTalk(word) {
    try {
      return JSON.parse(localStorage.getItem(TALK_KEY + String(word).toLowerCase().trim()) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveLocalTalk(word, msgs) {
    try {
      localStorage.setItem(TALK_KEY + String(word).toLowerCase().trim(), JSON.stringify(msgs));
    } catch (e) {}
  }

  async function getTalk(word) {
    await whenReady();
    let server = [];
    if (online) {
      try {
        const r = await fetch(API_BASE + "/talk?w=" + encodeURIComponent(word));
        if (r.ok) server = ((await r.json()).messages) || [];
      } catch (e) {}
    }
    const seen = new Set(server.map((m) => m.ts + "|" + m.text));
    const local = localTalk(word).filter((m) => !seen.has(m.ts + "|" + m.text));
    return { messages: server.concat(local), serverCount: server.length };
  }

  async function postTalk(word, user, text) {
    const msg = { user, text, ts: Date.now() };
    await whenReady();
    if (online) {
      try {
        let token = "";
        try {
          token = localStorage.getItem(TOKEN_KEY) || "";
        } catch (e) {}
        // ts travels with the message: the server stores OUR timestamp, so
        // the merge-dedup (ts|text) sees one message, not two. the server
        // takes the NAME from the session — claims are ignored.
        const r = await fetch(API_BASE + "/talk", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: "Bearer " + token,
          },
          body: JSON.stringify({ w: word, user, text, ts: msg.ts }),
        });
        if (r.status === 401) return { error: "session" };
        if (r.status === 403) {
          const j = await r.json().catch(() => ({}));
          return { error: "banned", msg: j.error || "banned" };
        }
        if (r.ok) {
          const local = localTalk(word);
          local.push(msg);
          saveLocalTalk(word, local);
          return { ok: true };
        }
      } catch (e) {}
    }
    // offline or server hiccup: local-only, caller tells the honest truth
    const local = localTalk(word);
    local.push(msg);
    saveLocalTalk(word, local);
    return { ok: true, local: true };
  }

  // ---------- stats: local counters stay, cloud counters when online ----------
  async function bumpServer(counter) {
    await whenReady();
    if (!online) return null;
    try {
      const r = await fetch(API_BASE + "/stats?inc=" + encodeURIComponent(counter));
      if (r.ok) return (await r.json())[counter];
    } catch (e) {}
    return null;
  }

  async function getGlobalStats() {
    await whenReady();
    if (!online) return null;
    try {
      const r = await fetch(API_BASE + "/stats");
      if (r.ok) return await r.json();
    } catch (e) {}
    return null;
  }

  // ---------- auth: register / login against the server (best effort) ----------
  // returns { ok, since, token, created } on success,
  // { ok:false, msg } on a server refusal (taken / no account / wrong pw),
  // null when offline (caller falls back to local-only behavior)
  async function account(action, name, password) {
    await whenReady();
    if (!online) return null;
    try {
      const r = await fetch(API_BASE + "/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, name, password }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        try {
          if (j.token) localStorage.setItem(TOKEN_KEY, j.token);
        } catch (e) {}
        return { ok: true, since: j.since, token: j.token, created: !!j.created, admin: !!j.admin, banned: false };
      }
      if (j.error) return { ok: false, msg: j.error, banned: !!j.banned, ban: j.ban || null };
      return null;
    } catch (e) {
      return null;
    }
  }

  // ask the server if this session still exists. after a beta purge the
  // server says no → the local session dies too, everyone meets the gate
  // again and makes a fresh account. null = network unknown, hands off.
  async function me() {
    await whenReady();
    if (!online) return null;
    let token = "";
    try {
      token = localStorage.getItem(TOKEN_KEY) || "";
    } catch (e) {}
    if (!token) return { ok: false };
    try {
      const r = await fetch(API_BASE + "/auth?token=" + encodeURIComponent(token));
      if (r.ok) return await r.json();
      return { ok: false };
    } catch (e) {
      return null;
    }
  }

  // ---------- avatars: pfps live server-side so every host sees the same face ----------
  async function getAvatar(name) {
    await whenReady();
    if (!online) return null;
    try {
      const r = await fetch(API_BASE + "/avatar?n=" + encodeURIComponent(name));
      if (r.ok) return await r.json();
    } catch (e) {}
    return null;
  }

  async function setAvatar(rec) {
    await whenReady();
    if (!online) return { error: "offline" };
    let token = "";
    try {
      token = localStorage.getItem(TOKEN_KEY) || "";
    } catch (e) {}
    try {
      const r = await fetch(API_BASE + "/avatar", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + token,
        },
        body: JSON.stringify(rec),
      });
      if (r.status === 401) return { error: "session" };
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) return { ok: true };
      return { error: j.error || "server said no" };
    } catch (e) {
      return { error: "network" };
    }
  }

  // ---------- user directory: find each other ----------
  async function getUsers() {
    await whenReady();
    if (!online) return null;
    try {
      const r = await fetch(API_BASE + "/users");
      if (r.ok) return await r.json();
    } catch (e) {}
    return null;
  }

  // ---------- admin: the legal department (server side of the ban book) ----------
  // never returns null: offline, network failure and non-json replies (the
  // tetris gate used to hand /api/admin a 200 HTML page, which parsed as
  // "{}" and looked like success) all come back as { error } so every
  // caller's `r && r.error` check tells the truth.
  async function adminGet(what) {
    await whenReady();
    if (!online) return { error: "no backend answering" };
    let token = "";
    try {
      token = localStorage.getItem(TOKEN_KEY) || "";
    } catch (e) {}
    if (!token) return { error: "session" };
    try {
      const r = await fetch(API_BASE + "/admin?what=" + encodeURIComponent(what), {
        headers: { authorization: "Bearer " + token },
      });
      const ct = r.headers.get("content-type") || "";
      if (!ct.includes("json")) return { error: "server replied with non-json (" + (ct || "no content-type") + ")" };
      const j = await r.json().catch(() => ({}));
      if (r.ok) return j;
      return { error: j.error || ("http " + r.status) };
    } catch (e) {
      return { error: "network unreachable" };
    }
  }

  async function adminPost(payload) {
    await whenReady();
    if (!online) return { error: "no backend answering" };
    let token = "";
    try {
      token = localStorage.getItem(TOKEN_KEY) || "";
    } catch (e) {}
    if (!token) return { error: "session" };
    try {
      const r = await fetch(API_BASE + "/admin", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + token },
        body: JSON.stringify(payload),
      });
      const ct = r.headers.get("content-type") || "";
      if (!ct.includes("json")) return { error: "server replied with non-json (" + (ct || "no content-type") + ") — gate?" };
      const j = await r.json().catch(() => ({}));
      if (r.ok) return j;
      return { error: j.error || ("http " + r.status) };
    } catch (e) {
      return { error: "network unreachable" };
    }
  }

  return {
    init,
    whenReady,
    getTalk,
    postTalk,
    bumpServer,
    getGlobalStats,
    account,
    me,
    getAvatar,
    setAvatar,
    getUsers,
    adminGet,
    adminPost,
    get online() {
      return online;
    },
  };
})();
