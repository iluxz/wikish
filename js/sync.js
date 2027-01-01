// wikish sync — multiplayer edits. localStorage stays the source of truth for
// rendering (every existing feature — article view, recent changes,
// contributions — keeps working unchanged); the server holds the shared copy
// and this module shuttles between them:
//
//   boot       → fetch the full shared map, merge into wikish-edits, store ver
//   poll       → ?v=ver every 45s + on tab focus, apply only when it moved
//   onSaved    → called by app.js's saveEdits() — diffs against the last known
//                snapshot and pushes changes (text or revert:null)
//   offline    → pushes queue in localStorage and flush on 'online'
//
// merge rule: newest timestamp wins per slug. local saves get real epochs in
// their own map because app.js stores human-readable date strings (locale
// dependent — never compare those). a local revert deletes the local copy but
// keeps its epoch, so a stale server copy arriving later does NOT resurrect it.
const SYNC = (function () {
  const EDIT_KEY = "wikish-edits";
  const EPOCH_KEY = "wikish-sync-epochs";
  const QUEUE_KEY = "wikish-sync-queue";
  const VER_KEY = "wikish-sync-ver";
  const TOKEN_KEY = "wikish-cloud-token";
  const POLL_MS = 45000;
  // same host rules as backend.js: same-origin when we ARE the backend,
  // absolute when the files live anywhere else
  const API =
    /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ||
    location.hostname === "wikish.pages.dev" ||
    location.hostname.endsWith(".wikish.pages.dev")
      ? "api"
      : "https://wikish.pages.dev/api";

  let ver = Number(localStorage.getItem(VER_KEY) || 0);
  let snapshot = null; // last known map, for diffing saves
  let rcCache = [];
  let vandalCache = {};
  let sharedSlugs = new Set();
  let polling = false;

  function ls(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function loadEdits() {
    return ls(EDIT_KEY, {});
  }
  function storeEdits(m) {
    save(EDIT_KEY, m);
  }

  function token() {
    try {
      return localStorage.getItem(TOKEN_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function rememberVer(v) {
    ver = Number(v) || 0;
    try {
      localStorage.setItem(VER_KEY, String(ver));
    } catch (e) {}
  }

  // ---------------------------------------------------------- merge
  function applyServer(j) {
    if (!j) return;
    const server = j.edits || {};
    const epochs = ls(EPOCH_KEY, {});
    const local = loadEdits();
    let changed = false;

    Object.keys(server).forEach((slug) => {
      const s = server[slug];
      if (!s || !s.text) return;
      const localEpoch = epochs[slug] || 0;
      if (!local[slug]) {
        // never touched here — but a local REVERT (no entry, epoch set) outranks it
        if (localEpoch > s.ts) return;
        local[slug] = { text: s.text, by: s.by, ts: new Date(s.ts).toLocaleString() };
        epochs[slug] = s.ts;
        changed = true;
      } else if (s.ts > localEpoch) {
        // server is newer — adopt it (edit war: latest write wins)
        local[slug] = { text: s.text, by: s.by, ts: new Date(s.ts).toLocaleString() };
        epochs[slug] = s.ts;
        changed = true;
      }
      sharedSlugs.add(slug);
    });

    // anything we hold that the server doesn't is local-only (or queued)
    Object.keys(local).forEach((slug) => {
      if (!server[slug]) sharedSlugs.delete(slug);
    });

    if (changed) storeEdits(local);
    save(EPOCH_KEY, epochs);
    snapshot = JSON.parse(JSON.stringify(local));
    rcCache = j.rc || [];
    vandalCache = j.vandal || {};
    if (j.ver != null) rememberVer(j.ver);
  }

  // ----------------------------------------------------------- push
  async function push(item) {
    try {
      const r = await fetch(API + "/edits", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + token() },
        body: JSON.stringify(item),
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j && j.ok) {
        rememberVer(j.ver);
        if (item.text != null) sharedSlugs.add(item.slug);
        else sharedSlugs.delete(item.slug);
        return true;
      }
      // a ban/session problem is final — drop it from the queue, the toast
      // already told the user (the server response is the authority)
      if (r.status === 401 || r.status === 403) return true;
      return false;
    } catch (e) {
      return false; // offline — queue it
    }
  }

  function enqueue(item) {
    const q = ls(QUEUE_KEY, []);
    // one pending entry per slug — newest wins
    const out = q.filter((x) => x.slug !== item.slug);
    out.push(item);
    save(QUEUE_KEY, out);
  }

  async function flush() {
    const q = ls(QUEUE_KEY, []);
    if (!q.length) return;
    const left = [];
    for (const item of q) {
      const ok = await push(item);
      if (!ok) left.push(item); // still failing = still offline
    }
    save(QUEUE_KEY, left);
    if (!left.length) {
      // full pull, NOT a ?v= poll: push already stored the new ver, so a poll
      // would answer "same" and the client would never see its own write's
      // rc row / vandal counter come back down
      pullAll();
    }
  }

  // ---------------------------------------------------------- poll
  async function poll() {
    if (polling) return;
    polling = true;
    try {
      const r = await fetch(API + "/edits?v=" + ver, { headers: { accept: "application/json" } });
      if (r.ok) {
        const j = await r.json();
        if (j && !j.same) applyServer(j);
      }
    } catch (e) {
      /* offline: the shell keeps working */
    }
    polling = false;
  }

  async function pullAll() {
    try {
      const r = await fetch(API + "/edits", { headers: { accept: "application/json" } });
      if (r.ok) applyServer(await r.json());
      return true;
    } catch (e) {
      return false;
    }
  }

  // --------------------------------------------------- app.js hook
  // called from saveEdits() — diffs the new map against the snapshot to see
  // WHAT changed (a save or a revert), then pushes each change
  function onSaved(map) {
    if (!snapshot) snapshot = {};
    const epochs = ls(EPOCH_KEY, {});
    const now = Date.now();
    const pushes = [];

    Object.keys(map).forEach((slug) => {
      const before = snapshot[slug];
      if (!before || before.text !== map[slug].text) {
        epochs[slug] = now;
        pushes.push({ slug, text: map[slug].text });
      }
    });
    Object.keys(snapshot).forEach((slug) => {
      if (!(slug in map)) {
        epochs[slug] = now; // revert: keep the epoch so stale server copies stay dead
        pushes.push({ slug, text: null });
      }
    });

    save(EPOCH_KEY, epochs);
    snapshot = JSON.parse(JSON.stringify(map));
    if (!pushes.length) return;

    pushes.forEach((p) => enqueue(p)); // queued first — survives a dead network
    flush();
  }

  // ------------------------------------------------------ accessors
  function rc() {
    return rcCache;
  }
  function vandal() {
    return vandalCache;
  }
  function shared(slug) {
    return sharedSlugs.has(String(slug));
  }
  function isReady() {
    return !!snapshot;
  }

  // ---------------------------------------------------------- boot
  async function boot() {
    snapshot = loadEdits();
    const ok = await pullAll(); // full fetch merges + sets ver
    if (!ok) await flush(); // came back offline? try the queue anyway
    setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") poll();
    });
    window.addEventListener("online", () => {
      flush();
      poll();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  return { boot, poll, onSaved, rc, vandal, shared, isReady, _apply: applyServer, _push: push };
})();
