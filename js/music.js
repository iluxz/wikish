// wikish music — deterministic generated beats for song articles.
// the word IS the song: buildPattern(word) always produces the same
// tempo/scale/patterns, and play() turns it into actual audio via
// Web Audio. audio only ever starts from a user click (never autoplay).
const SONG = (function () {
  const SCALES = {
    minor: [0, 2, 3, 5, 7, 8, 10],
    major: [0, 2, 4, 5, 7, 9, 11],
    pentaMinor: [0, 3, 5, 7, 10],
    pentaMajor: [0, 2, 4, 7, 9],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
  };
  const SCALE_LABELS = {
    minor: "a minor (emotionally)",
    major: "C major (aggressively cheerful)",
    pentaMinor: "minor pentatonic (blues lawyer)",
    pentaMajor: "major pentatonic (commercial)",
    phrygian: "phrygian (villain era)",
  };

  // pure + deterministic: same word → same song, forever
  function buildPattern(word) {
    const rng = PRNG.makeRng("song:" + String(word || "").trim().toLowerCase());
    const scaleKey = rng.pick(Object.keys(SCALES));
    const scale = SCALES[scaleKey];
    const root = rng.int(38, 50); // midi root
    const bpm = rng.int(84, 138);
    const swing = rng.chance(0.3);

    const kick = [];
    const snare = [];
    const hat = [];
    // house-ish kick skeleton with seeded chaos
    const kickBase = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    for (let i = 0; i < 16; i++) {
      kick.push(!!kickBase[i] || rng.chance(0.07));
      snare.push(i === 4 || i === 12 ? true : (i === 6 || i === 14 ? rng.chance(0.3) : false));
      hat.push(i % 2 === 0 ? 0.85 : rng.chance(0.65) ? 0.5 : 0.22);
    }

    //4-bar chord progression (semitone offsets from root)
    const progs = [
      [0, 5, 3, 7],
      [0, 3, 5, 7],
      [0, -4, 5, 3],
      [0, 7, 5, 10],
      [0, 2, 7, 5],
    ];
    const prog = rng.pick(progs);

    // bass: root note per bar + occasional fifth pickup
    const bass = [];
    for (let bar = 0; bar < 4; bar++) {
      const deg = prog[bar];
      for (let s = 0; s < 16; s++) {
        if (s % 4 === 0) bass.push(root + deg);
        else if (s % 4 === 2 && rng.chance(0.45)) bass.push(root + deg + 7);
        else bass.push(null);
      }
    }

    // lead: sparse pentatonic phrases
    const lead = [];
    for (let i = 0; i < 16; i++) {
      lead.push(rng.chance(0.32) ? root + 24 + scale[rng.int(0, scale.length - 1)] + (rng.chance(0.25) ? 12 : 0) : null);
    }

    return { scaleKey, scale, root, bpm, swing, kick, snare, hat, prog, bass, lead };
  }

  // ---------- audio ----------
  let ctx = null;
  let master = null;
  let delaySend = null;
  let noiseBuf = null;
  let timer = null;
  let step = 0;
  let nextTime = 0;
  let currentWord = null;
  let pattern = null;
  let muted = false;

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureCtx() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.42;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 6;
    master.connect(comp);
    comp.connect(ctx.destination);

    // feedback delay for the lead (the "production value")
    delaySend = ctx.createDelay(1.0);
    delaySend.delayTime.value = 0.27;
    const fb = ctx.createGain();
    fb.gain.value = 0.34;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    delaySend.connect(fb);
    fb.connect(delaySend);
    delaySend.connect(wet);
    wet.connect(master);

    // shared white-noise buffer
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  function envGain(t, attack, decay, peak) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  }

  function playKick(t) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.1);
    const g = envGain(t, 0.004, 0.16, 0.9);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.22);
  }

  function playSnare(t) {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1900;
    bp.Q.value = 0.8;
    const g = envGain(t, 0.002, 0.14, 0.55);
    n.connect(bp);
    bp.connect(g);
    g.connect(master);
    n.start(t);
    n.stop(t + 0.2);
    // body tone
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(190, t);
    const g2 = envGain(t, 0.002, 0.08, 0.3);
    o.connect(g2);
    g2.connect(master);
    o.start(t);
    o.stop(t + 0.12);
  }

  function playHat(t, vel) {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7500;
    const g = envGain(t, 0.001, 0.035, 0.25 * vel);
    n.connect(hp);
    hp.connect(g);
    g.connect(master);
    n.start(t);
    n.stop(t + 0.06);
  }

  function playBass(t, midi) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = midiToFreq(midi);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(700, t);
    lp.frequency.exponentialRampToValueAtTime(220, t + 0.25);
    const g = envGain(t, 0.01, 0.28, 0.5);
    o.connect(lp);
    lp.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.34);
  }

  function playLead(t, midi) {
    const o = ctx.createOscillator();
    o.type = rngWave(); // deterministic-ish timbre per pattern
    o.frequency.value = midiToFreq(midi);
    const g = envGain(t, 0.01, 0.2, 0.32);
    o.connect(g);
    g.connect(master);
    g.connect(delaySend);
    o.start(t);
    o.stop(t + 0.28);
  }

  let waveCache = null;
  function rngWave() {
    if (!waveCache) waveCache = pattern && pattern.leadWave ? pattern.leadWave : "triangle";
    return waveCache;
  }

  function scheduleStep(s, t) {
    if (pattern.kick[s]) playKick(t);
    if (pattern.snare[s]) playSnare(t);
    if (pattern.hat[s] > 0) playHat(t, pattern.hat[s]);
    const b = pattern.bass[s];
    if (b != null) playBass(t, b);
    const l = pattern.lead[s];
    if (l != null) playLead(t, l);
  }

  function tick() {
    if (!ctx || !pattern) return;
    const spb = 60 / pattern.bpm;
    const stepDur = spb / 4; // sixteenth notes
    while (nextTime < ctx.currentTime + 0.12) {
      scheduleStep(step, nextTime);
      let dur = stepDur;
      if (pattern.swing && step % 2 === 0) dur *= 1.14;
      nextTime += dur;
      step = (step + 1) % 16;
    }
  }

  function play(word) {
    ensureCtx();
    if (ctx.state === "suspended") ctx.resume();
    const w = String(word || "").trim().toLowerCase();
    if (timer && currentWord === w) return; // already playing this one
    stop();
    currentWord = w;
    pattern = buildPattern(w);
    pattern.leadWave = ["triangle", "square", "sawtooth"][PRNG.makeRng("wave:" + w).int(0, 2)];
    waveCache = pattern.leadWave;
    step = 0;
    nextTime = ctx.currentTime + 0.06;
    timer = setInterval(tick, 25);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    currentWord = null;
    pattern = null;
    waveCache = null;
  }

  function setMuted(m) {
    muted = !!m;
    if (master) master.gain.value = muted ? 0 : 0.42;
  }

  function isPlaying(word) {
    return !!timer && (word == null || currentWord === String(word).trim().toLowerCase());
  }

  // for smoke tests + the player's meta line (no AudioContext needed)
  function meta(word) {
    const p = buildPattern(word);
    return {
      bpm: p.bpm,
      key: SCALE_LABELS[p.scaleKey],
      root: p.root,
    };
  }

  return { buildPattern, play, stop, setMuted, isPlaying, meta };
})();
