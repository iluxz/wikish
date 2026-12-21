// wikish achievements — real badges for real (localStorage) behavior.
// unlocks fire a toast and show up on YOUR user page; other people's
// user pages keep their generated fake badges, because nobody can prove
// they didn't earn those either.
const ACH = (function () {
  const KEY = "wikish-ach";

  const DEFS = [
    { id: "first-edit", icon: "✏️", name: "edit", desc: "saved your first local edit" },
    { id: "talk-post", icon: "💬", name: "commenter", desc: "posted on a talk page" },
    { id: "preset-hunter", icon: "🎯", name: "preset hunter", desc: "read every preset article" },
    { id: "well-read", icon: "📚", name: "well read", desc: "generated 25 articles" },
    { id: "night-owl", icon: "🦉", name: "night owl", desc: "showed up between 2 and 4am" },
    { id: "regular", icon: "📅", name: "regular", desc: "visited on 7 different days" },
    { id: "vandal-slayer", icon: "🛡", name: "vandal slayer", desc: "won an edit war" },
    { id: "founder-watcher", icon: "👁", name: "watcher", desc: "watched a page change" },
  ];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { unlocked: {}, days: [], presets: [], views: 0, watches: 0 };
      const s = JSON.parse(raw);
      return Object.assign({ unlocked: {}, days: [], presets: [], views: 0, watches: 0 }, s || {});
    } catch (e) {
      return { unlocked: {}, days: [], presets: [], views: 0, watches: 0 };
    }
  }

  function save(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function toast(msg) {
    const a = typeof window !== "undefined" ? window.WikishApp : null;
    if (a && a.toast) a.toast(msg);
  }

  function unlock(id) {
    const def = DEFS.find((d) => d.id === id);
    if (!def) return false;
    const s = load();
    if (s.unlocked[id]) return false;
    s.unlocked[id] = new Date().toISOString();
    save(s);
    toast("achievement unlocked: " + def.icon + " " + def.name + " — " + def.desc);
    return true;
  }

  function has(id) {
    return !!load().unlocked[id];
  }

  // called from render(): counts generated articles, collects preset
  // sightings — all 10+ presets seen = preset hunter
  function trackView(word, isPreset, presetTotal) {
    const s = load();
    s.views = (s.views || 0) + 1;
    if (isPreset) {
      const w = String(word).toLowerCase().trim();
      if (s.presets.indexOf(w) < 0) s.presets.push(w);
      const need = presetTotal || 10;
      if (s.presets.length >= need) {
        save(s);
        unlock("preset-hunter");
        return;
      }
    }
    save(s);
    if (s.views >= 25) unlock("well-read");
  }

  // called once on init: distinct visit days + the2am-4am test
  function trackDay() {
    const s = load();
    const today = new Date().toISOString().slice(0, 10);
    if (s.days.indexOf(today) < 0) {
      s.days.push(today);
      if (s.days.length >= 7) unlock("regular");
    }
    save(s);
    const h = new Date().getHours();
    if (h >= 2 && h < 4) unlock("night-owl");
  }

  function bumpWatch() {
    const s = load();
    s.watches = (s.watches || 0) + 1;
    save(s);
    if (s.watches >= 5) unlock("founder-watcher");
  }

  // unlocked badge chips for YOUR user page (everyone else gets the
  // generated ones — see showUser in app.js)
  function badges() {
    const s = load();
    return DEFS.filter((d) => s.unlocked[d.id]).map((d) => d.icon + " " + d.name);
  }

  function progress() {
    const s = load();
    return {
      views: s.views || 0,
      presets: (s.presets || []).length,
      days: (s.days || []).length,
      unlocked: Object.keys(s.unlocked || {}).length,
      total: DEFS.length,
    };
  }

  return { DEFS, load, unlock, has, trackView, trackDay, bumpWatch, badges, progress };
})();
