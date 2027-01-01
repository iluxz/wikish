// wikish studio intro — the black title card, played after the anubis gate
// on EVERY load (lux's orders: no session memory, no "seen it already").
//
// sequence: black card up -> silly team logo fades in -> fades out ->
// "made by lux" + pfp fade in together -> card fades away into the site.
// started by the wikish:gate-pass event dispatched from js/botgate.js,
// so it lands right after the proof of work finishes. click / esc / the skip
// pill cuts it short.
(function () {
  "use strict";

  var intro = document.getElementById("intro");
  if (!intro) return;

  var timers = [];
  var started = false;
  var done = false;

  function at(ms, fn) {
    timers.push(setTimeout(fn, ms));
  }

  function finish() {
    if (done) return;
    done = true;
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
    intro.classList.add("is-out");
    document.removeEventListener("wikish:gate-pass", onGatePass);
    document.removeEventListener("keydown", onKey);
    at(750, function () {
      intro.hidden = true;
    });
  }

  function onKey(e) {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish();
  }

  function start() {
    if (started || done) return;
    started = true;
    intro.hidden = false;
    void intro.offsetWidth; // reflow so the first fade actually runs
    intro.classList.add("s1"); // logo fades in
    at(2500, function () {
      intro.classList.add("s2"); // logo fades out
    });
    at(3450, function () {
      intro.classList.add("s3"); // "made by lux" + pfp fade in together
    });
    at(5900, finish); // card fades away

    intro.addEventListener("click", finish); // skip pill clicks bubble up too
    document.addEventListener("keydown", onKey);
  }

  function onGatePass() {
    // let the gate finish its own fade-out first, then the black card takes over
    at(420, start);
  }

  var gate = document.getElementById("anubis-gate");
  if (!gate || gate.hidden) {
    start(); // no gate on this load (or it's already gone): intro now
  } else {
    document.addEventListener("wikish:gate-pass", onGatePass);
    // safety net: if an old cached botgate never fires the event, don't
    // strand the reader on a blank black screen forever
    at(7000, start);
  }
})();
