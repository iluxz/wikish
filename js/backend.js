// wikish backend client — dual-mode: cloudflare pages (real server) or
// github pages (static, everything falls back to localStorage). the site
// probes /api/health on load; no backend anywhere = current behavior,
// zero regression, files stay files.
const Backend = (function () {
  let online = false;
  let ready = null;
  const TOKEN_KEY = "wikish-cloud-token";
  const TALK_KEY = "wikish-talk-local:";
  // on github pages (no server of its own) the frontend talks to the
  // cloudflare backend instead — one shared KV, multiplayer everywhere.
  // anywhere else (cloudflare pages itself, localhost) = same-origin.
  const API_BASE = /github\.io$/.test(location.hostname)
    ? "https://wikish.pages.dev/api"
    : "api";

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
    const local = localTalk(word);
    local.push(msg);
    saveLocalTalk(word, local);
    await whenReady();
    if (online) {
      try {
        await fetch(API_BASE + "/talk", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ w: word, user, text }),
        });
      } catch (e) {}
    }
    return msg;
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

  // ---------- auth: cross-device login against the server (best effort) ----------
  // returns { since, token } on success, { error } on password mismatch,
  // null when offline/failed (caller keeps the local session as-is)
  async function syncLogin(name, password) {
    await whenReady();
    if (!online) return null;
    try {
      const r = await fetch(API_BASE + "/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "login", name, password }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        try {
          if (j.token) localStorage.setItem(TOKEN_KEY, j.token);
        } catch (e) {}
        return { since: j.since, token: j.token, created: !!j.created };
      }
      if (!r.ok && j.error) return { error: true, msg: j.error };
      return null;
    } catch (e) {
      return null;
    }
  }

  return {
    init,
    whenReady,
    getTalk,
    postTalk,
    bumpServer,
    getGlobalStats,
    syncLogin,
    get online() {
      return online;
    },
  };
})();
