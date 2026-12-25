// wikish bot-gate — the Anubis "Making sure you're not a bot!" screen, client-side.
//
// this is a fan homage to TecharoHQ/anubis's challenge page, not a real
// reverse proxy: it shows the screen, solves a real sha-256 proof-of-work
// (difficulty 4, leading zero nibbles) in a web worker, then lets you in.
// pass is remembered in localStorage; ?botcheck=1 forces the screen again.
(function () {
  "use strict";

  var PASS_KEY = "wikish-botgate-pass";
  var DIFFICULTY = 4;
  var REJECT_IMG = "anubis/reject.webp";
  var HAPPY_IMG = "anubis/happy.webp";
  var LONGER = "Verification is taking longer than expected. Please do not refresh the page.";

  var gate = document.getElementById("anubis-gate");
  if (!gate || gate.hidden) return;

  var titleEl = document.getElementById("gate-title");
  var imgEl = document.getElementById("gate-img");
  var statusEl = document.getElementById("gate-status");
  var barEl = document.getElementById("gate-bar");
  var progressEl = document.getElementById("gate-progress");

  var rateNode = null;
  var t0 = 0;
  var lastSpeedUpdate = 0;
  var showingApology = false;
  var finished = false;
  var likelihood = Math.pow(16, -DIFFICULTY);

  function pass() {
    try { localStorage.setItem(PASS_KEY, String(Date.now())); } catch (e) {}
    try {
      if (/[?&]botcheck=1/.test(location.search)) {
        var u = new URL(location.href);
        u.searchParams.delete("botcheck");
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      }
    } catch (e) {}
    gate.classList.add("gate--out");
    setTimeout(function () { gate.hidden = true; }, 380);
  }

  function initStatus() {
    if (!statusEl) return;
    statusEl.textContent = "";
    statusEl.appendChild(document.createTextNode("Calculating..."));
    statusEl.appendChild(document.createElement("br"));
    statusEl.appendChild(document.createTextNode("Difficulty: " + DIFFICULTY + ", Speed: "));
    rateNode = document.createTextNode("0kH/s");
    statusEl.appendChild(rateNode);
  }

  // if something breaks, don't trap the reader behind the screen forever
  function stuck(title, msg) {
    if (finished) return;
    finished = true;
    if (titleEl) titleEl.textContent = title;
    if (statusEl) statusEl.textContent = msg;
    if (progressEl) progressEl.style.display = "none";
    if (imgEl) { imgEl.setAttribute("src", REJECT_IMG); imgEl.setAttribute("alt", "Sad Anubis"); }
    setTimeout(pass, 1600);
  }

  function onProgress(iters) {
    if (finished) return;
    var delta = Date.now() - t0;
    if (delta - lastSpeedUpdate > 1000) {
      lastSpeedUpdate = delta;
      if (rateNode) rateNode.data = (iters / Math.max(1, delta)).toFixed(3) + "kH/s";
    }
    var probability = Math.pow(1 - likelihood, iters);
    var distance = (1 - Math.pow(probability, 2)) * 100;
    if (barEl) barEl.style.width = distance + "%";
    if (progressEl) progressEl.setAttribute("aria-valuenow", distance.toFixed(0));
    if (probability < 0.1 && !showingApology) {
      showingApology = true;
      if (statusEl) {
        statusEl.appendChild(document.createElement("br"));
        statusEl.appendChild(document.createTextNode(LONGER));
      }
    }
  }

  function onDone(res) {
    if (finished) return;
    finished = true;
    var took = Date.now() - t0;
    if (statusEl) {
      statusEl.textContent = "Success! Done in " + took + " ms (" + res.iters +
        " iterations, nonce " + res.nonce + ").";
    }
    if (barEl) barEl.style.width = "100%";
    if (progressEl) progressEl.setAttribute("aria-valuenow", "100");
    if (imgEl) { imgEl.setAttribute("src", HAPPY_IMG); imgEl.setAttribute("alt", "Happy Anubis"); }
    // stay on the success frame long enough to actually see it
    setTimeout(pass, Math.max(400, 1600 - took));
  }

  function randomHex(bytes) {
    var a = new Uint8Array(bytes);
    crypto.getRandomValues(a);
    var s = "";
    for (var i = 0; i < a.length; i++) s += a[i].toString(16).padStart(2, "0");
    return s;
  }

  function workerSource() {
    return [
      "self.onmessage = async function (e) {",
      "  var data = e.data.data, difficulty = e.data.difficulty;",
      "  var enc = new TextEncoder();",
      "  var need = Math.floor(difficulty / 2), odd = difficulty % 2 !== 0;",
      "  var nonce = 0, iters = 0;",
      "  for (;;) {",
      "    var h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(data + nonce)));",
      "    var ok = true;",
      "    for (var i = 0; i < need; i++) { if (h[i] !== 0) { ok = false; break; } }",
      "    if (ok && odd && (h[need] >> 4) !== 0) ok = false;",
      "    if (ok) {",
      "      var hex = '';",
      "      for (var j = 0; j < h.length; j++) hex += h[j].toString(16).padStart(2, '0');",
      "      self.postMessage({ type: 'done', nonce: nonce, hash: hex, iters: iters + 1 });",
      "      return;",
      "    }",
      "    nonce++; iters++;",
      "    if ((iters & 1023) === 0) self.postMessage({ type: 'progress', iters: iters });",
      "  }",
      "};",
    ].join("\n");
  }

  function startMainThread(challenge) {
    if (!window.crypto || !window.crypto.subtle) {
      stuck("Challenge error!", "Your browser doesn't have a functioning web.crypto element.");
      return;
    }
    var enc = new TextEncoder();
    var need = Math.floor(DIFFICULTY / 2);
    var odd = DIFFICULTY % 2 !== 0;
    var nonce = 0;
    var iters = 0;
    t0 = Date.now();
    (async function loop() {
      try {
        for (;;) {
          if (finished) return;
          var h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(challenge + nonce)));
          var ok = true;
          for (var i = 0; i < need; i++) { if (h[i] !== 0) { ok = false; break; } }
          if (ok && odd && (h[need] >> 4) !== 0) ok = false;
          if (ok) {
            var hex = "";
            for (var j = 0; j < h.length; j++) hex += h[j].toString(16).padStart(2, "0");
            onDone({ nonce: nonce, hash: hex, iters: iters + 1 });
            return;
          }
          nonce++;
          iters++;
          if ((iters & 127) === 0) onProgress(iters);
        }
      } catch (err) {
        stuck("Calculation error!", "Failed to calculate challenge: " + (err && err.message ? err.message : err));
      }
    })();
  }

  initStatus();

  if (!window.crypto || !window.crypto.subtle || !window.crypto.getRandomValues) {
    // insecure context or ancient browser: show the screen for a beat, then let them in
    if (statusEl) statusEl.textContent = "Loading...";
    finished = true;
    setTimeout(pass, 900);
    return;
  }

  var challenge = randomHex(16);
  t0 = Date.now();

  if (window.Worker) {
    try {
      var blob = new Blob([workerSource()], { type: "text/javascript" });
      var url = URL.createObjectURL(blob);
      var w = new Worker(url);
      w.onmessage = function (ev) {
        var d = ev.data || {};
        if (d.type === "progress") onProgress(d.iters);
        else if (d.type === "done") {
          onDone(d);
          try { w.terminate(); } catch (e) {}
          try { URL.revokeObjectURL(url); } catch (e) {}
        }
      };
      w.onerror = function () {
        try { w.terminate(); } catch (e) {}
        try { URL.revokeObjectURL(url); } catch (e) {}
        if (!finished) startMainThread(challenge);
      };
      w.postMessage({ data: challenge, difficulty: DIFFICULTY });
      return;
    } catch (e) { /* fall through to main thread */ }
  }

  startMainThread(challenge);
})();
