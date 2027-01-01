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
    // drop the boot curtain NOW, while the card is still fully opaque — the
    // card's fade-out then reveals the site instead of black-on-black
    var curtain = document.getElementById("boot-curtain");
    if (curtain && curtain.parentNode) curtain.parentNode.removeChild(curtain);
    var bootStyle = document.getElementById("boot-style");
    if (bootStyle && bootStyle.parentNode) bootStyle.parentNode.removeChild(bootStyle);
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

    function reveal() {
      if (done) return;
      intro.hidden = false;
      void intro.offsetWidth; // reflow so the first fade actually runs
      intro.classList.add("s1"); // "Silly team" fades in
      at(1600, function () {
        intro.classList.add("s2"); // fades out
      });
      at(2350, function () {
        intro.classList.add("s3"); // "made by lux" + pfp fade in together
      });
      at(4200, finish); // card fades away

      intro.addEventListener("click", finish); // skip pill clicks bubble up too
      document.addEventListener("keydown", onKey);
    }

    // the logo must be DECODED before the fade starts, or the card opens on
    // an empty black frame and reads as "slow". never wait more than 300ms.
    var logo = document.getElementById("intro-logo");
    if (logo && !logo.complete && logo.decode) {
      var shown = false;
      var go = function () {
        if (shown) return;
        shown = true;
        reveal();
      };
      logo.decode().then(go).catch(go);
      at(300, go);
    } else {
      reveal();
    }
  }

  function onGatePass() {
    // the intro card sits ABOVE the gate, so it can take over immediately —
    // no flash of the site between the gate fading out and the card fading in
    at(60, start);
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
