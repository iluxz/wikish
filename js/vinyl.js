// wikish corner vinyl — a tiny player + spectrum in the bottom-right corner.
// the shelf comes from void records 2's own catalog over raw.githack (which
// sends access-control-allow-origin: * and accept-ranges, so the analyser and
// seeking both work — same reason vr2 itself hosts there).
//
// rules: never autoplays (audio only starts from a click), survives SPA
// navigation (wikish routes with replaceState, no page reloads), remembers
// volume + last record in localStorage.
(function () {
  "use strict";

  var SHELF = "https://raw.githack.com/iluxz/void-records-2/vr2/data/tracks.json";
  var MEDIA = "https://raw.githack.com/iluxz/void-records-2/vr2/tracks/";
  var STORE = "wikish-vinyl:v1";
  var MAX_ROWS = 80;

  var root = document.getElementById("vinyl");
  if (!root) return;

  var au = document.getElementById("vinylAudio");
  var pill = document.getElementById("vinylPill");
  var spec = document.getElementById("vinylSpec");
  var titleEl = document.getElementById("vinylTitle");
  var toggleBtn = document.getElementById("vinylToggle");
  var panel = document.getElementById("vinylPanel");
  var closeBtn = document.getElementById("vinylClose");
  var search = document.getElementById("vinylSearch");
  var list = document.getElementById("vinylList");
  var prevBtn = document.getElementById("vinylPrev");
  var playBtn = document.getElementById("vinylPlay");
  var nextBtn = document.getElementById("vinylNext");
  var timeEl = document.getElementById("vinylTime");
  var volEl = document.getElementById("vinylVol");

  var tracks = [];
  var index = -1;
  var pendingSeek = 0;
  var graph = null; // { ctx, analyser, data }
  var raf = 0;
  var saving = 0;

  // ------------------------------------------------------------- state
  var store = (function () {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || {};
    } catch (e) {
      return {};
    }
  })();

  function save() {
    clearTimeout(saving);
    saving = setTimeout(function () {
      try {
        localStorage.setItem(STORE, JSON.stringify(store));
      } catch (e) { /* quota: the void forgives */ }
    }, 400);
  }

  // --------------------------------------------------------------- shelf
  function fetchShelf() {
    titleEl.textContent = "loading the shelf…";
    fetch(SHELF)
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .then(function (data) {
        // vr2 ships { version, count, tracks: [...] } — accept that or a bare array
        var arr = Array.isArray(data) ? data : (data && Array.isArray(data.tracks) ? data.tracks : []);
        tracks = arr;
        root.hidden = false;
        // restore the last record (loaded, NOT played — no autoplay)
        if (store.id) {
          var i = findId(store.id);
          if (i >= 0) {
            index = i;
            au.src = MEDIA + tracks[i].f;
            pendingSeek = store.pos || 0;
            titleEl.textContent = tracks[i].n;
          }
        }
        if (!titleEl.textContent || titleEl.textContent === "loading the shelf…") {
          titleEl.textContent = tracks.length + " records · click to browse";
        }
        render();
      })
      .catch(function () {
        root.hidden = false;
        titleEl.textContent = "shelf offline — click to retry";
        root.dataset.broken = "1";
      });
  }

  function findId(id) {
    for (var i = 0; i < tracks.length; i++) if (tracks[i].id === id) return i;
    return -1;
  }

  // --------------------------------------------------------------- list
  function matches(t, q) {
    if (!q) return true;
    var hay = (t.n + " " + t.id + " " + (t.a || []).join(" ") + " " + (t.p || "")).toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }

  function render() {
    if (!list) return;
    var q = (search.value || "").trim().toLowerCase();
    var out = [];
    for (var i = 0; i < tracks.length && out.length < MAX_ROWS; i++) {
      if (matches(tracks[i], q)) out.push(i);
    }
    if (!tracks.length) {
      list.innerHTML = '<div class="vinyl-empty">no shelf yet.</div>';
      return;
    }
    if (!out.length) {
      list.innerHTML = '<div class="vinyl-empty">nothing matches.</div>';
      return;
    }
    list.innerHTML = out
      .map(function (i) {
        var t = tracks[i];
        var meta = t.p ? "<small>" + escapeHtml(t.p) + "</small>" : "";
        return (
          '<button class="vinyl-row' + (i === index ? " isOn" : "") + '" data-i="' + i + '">' +
          escapeHtml(t.n) + meta + "</button>"
        );
      })
      .join("");
    if (q || tracks.length > out.length) {
      list.insertAdjacentHTML(
        "beforeend",
        '<div class="vinyl-empty">' + (out.length === MAX_ROWS ? "top " + MAX_ROWS + " matches — keep typing" : out.length + " match" + (out.length === 1 ? "" : "es")) + "</div>"
      );
    }
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // ------------------------------------------------------------ playback
  function ensureGraph() {
    if (graph) {
      if (graph.ctx.state === "suspended") graph.ctx.resume();
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = new AC();
      var src = ctx.createMediaElementSource(au);
      var an = ctx.createAnalyser();
      an.fftSize = 64;
      an.smoothingTimeConstant = 0.8;
      src.connect(an);
      an.connect(ctx.destination);
      graph = { ctx: ctx, analyser: an, data: new Uint8Array(an.frequencyBinCount) };
    } catch (e) {
      graph = null; // no graph: audio still plays, bars stay flat
    }
  }

  function select(i, autoplay) {
    if (i < 0 || i >= tracks.length) return;
    index = i;
    var t = tracks[i];
    au.src = MEDIA + t.f;
    pendingSeek = 0;
    titleEl.textContent = t.n;
    store.id = t.id;
    store.pos = 0;
    save();
    render();
    if (autoplay) start();
  }

  function start() {
    if (index < 0) {
      // nothing chosen yet: random record, because of course
      select(Math.floor(Math.random() * tracks.length), false);
    }
    ensureGraph();
    au.play().then(function () {
      titleEl.textContent = tracks[index].n;
    }).catch(function () {
      titleEl.textContent = "can't play that one";
      setTimeout(function () {
        if (tracks[index]) titleEl.textContent = tracks[index].n;
      }, 2200);
    });
  }

  function step(dir) {
    if (!tracks.length) return;
    var n = index < 0 ? 0 : index + dir;
    if (n >= tracks.length) n = 0;
    if (n < 0) n = tracks.length - 1;
    select(n, true);
  }

  function toggle() {
    if (root.dataset.broken === "1") {
      delete root.dataset.broken;
      fetchShelf();
      return;
    }
    if (!tracks.length) return;
    if (au.paused) start();
    else au.pause();
  }

  // ------------------------------------------------------------ spectrum
  var sctx = spec.getContext("2d");

  // accent colors come from wikish's live tokens, so the bars follow the
  // theme (--brand green in light, mint in dark) instead of hardcoding
  var colLive = "#147a52";
  var colIdle = "#ddd9d0";
  function readTheme() {
    try {
      var cs = getComputedStyle(document.documentElement);
      colLive = (cs.getPropertyValue("--brand") || "").trim() || colLive;
      colIdle = (cs.getPropertyValue("--line") || "").trim() || colIdle;
    } catch (e) { /* no tokens: keep the wikish-light defaults */ }
  }

  function drawSpectrum(live) {
    var w = spec.width;
    var h = spec.height;
    sctx.clearRect(0, 0, w, h);
    var bars = 12;
    var gap = 2;
    var bw = (w - gap * (bars - 1)) / bars;
    var vals = [];
    if (live && graph) {
      graph.analyser.getByteFrequencyData(graph.data);
      var bin = Math.floor(graph.data.length / bars);
      for (var i = 0; i < bars; i++) {
        var sum = 0;
        for (var k = 0; k < bin; k++) sum += graph.data[i * bin + k];
        vals.push(sum / bin / 255);
      }
    } else {
      for (var j = 0; j < bars; j++) vals.push(0.12);
    }
    for (var b = 0; b < bars; b++) {
      var bh = Math.max(2, vals[b] * h);
      sctx.fillStyle = vals[b] > 0.05 ? colLive : colIdle;
      sctx.fillRect(b * (bw + gap), h - bh, bw, bh);
    }
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    drawSpectrum(!au.paused);
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    drawSpectrum(false);
  }

  // -------------------------------------------------------------- wiring
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var m = Math.floor(sec / 60);
    return m + ":" + String(Math.floor(sec % 60)).padStart(2, "0");
  }

  pill.addEventListener("click", function (e) {
    if (e.target === toggleBtn) return; // the button handles itself
    if (root.dataset.broken === "1") {
      delete root.dataset.broken;
      fetchShelf();
      return;
    }
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      readTheme();
      render();
      search.focus();
    }
  });

  toggleBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    toggle();
  });

  closeBtn.addEventListener("click", function () {
    panel.hidden = true;
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) panel.hidden = true;
  });

  search.addEventListener("input", render);

  list.addEventListener("click", function (e) {
    var row = e.target.closest("[data-i]");
    if (!row) return;
    select(Number(row.dataset.i), true);
  });

  prevBtn.addEventListener("click", function () { step(-1); });
  nextBtn.addEventListener("click", function () { step(1); });
  playBtn.addEventListener("click", toggle);

  volEl.addEventListener("input", function () {
    au.volume = Number(volEl.value) / 100;
    store.vol = au.volume;
    save();
  });

  au.addEventListener("play", function () {
    playBtn.textContent = "⏸";
    toggleBtn.textContent = "⏸";
    if (!raf) loop();
  });

  au.addEventListener("pause", function () {
    playBtn.textContent = "▶";
    toggleBtn.textContent = "▶";
    stopLoop();
  });

  au.addEventListener("timeupdate", function () {
    timeEl.textContent = fmt(au.currentTime);
    if (au.duration) {
      pill.style.setProperty("--vinyl-fill", ((au.currentTime / au.duration) * 100).toFixed(1) + "%");
    }
    if (index >= 0 && Math.floor(au.currentTime) % 5 === 0) {
      store.id = tracks[index].id;
      store.pos = Math.floor(au.currentTime);
      save();
    }
  });

  au.addEventListener("loadedmetadata", function () {
    if (pendingSeek > 0 && isFinite(au.duration)) {
      try {
        au.currentTime = Math.min(pendingSeek, Math.max(0, au.duration - 1));
      } catch (e) { /* seek refused: start of track it is */ }
      pendingSeek = 0;
    }
  });

  au.addEventListener("ended", function () {
    store.pos = 0;
    step(1); // keep browsing to a soundtrack
  });

  au.addEventListener("error", function () {
    if (index < 0) return;
    titleEl.textContent = "that file won't load";
    setTimeout(function () {
      if (tracks[index]) titleEl.textContent = tracks[index].n;
    }, 2200);
  });

  // --------------------------------------------------------------- boot
  var vol = typeof store.vol === "number" ? store.vol : 0.8;
  au.volume = vol;
  volEl.value = String(Math.round(vol * 100));
  readTheme();
  drawSpectrum(false);
  fetchShelf();
})();
