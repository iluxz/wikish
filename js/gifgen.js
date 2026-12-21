// wikish gif engine — generated ANIMATED SVGs (the "gifs").
// deterministic per word, pure SMIL (no js animation, no gif files).
// corpus makes its own beats; now it makes its own moving pictures.
const GIFGEN = (function () {
  function build(word) {
    const norm = String(word || "").trim().toLowerCase();
    const rng = PRNG.makeRng("fig:" + norm);
    const hue = rng.int(0, 359);
    const hue2 = (hue + rng.int(60, 300)) % 360;
    const hue3 = (hue + rng.int(120, 240)) % 360;
    const style = rng.int(0, 5);
    const W = 320;
    const H = 160;
    const fast = (0.7 + rng.float() * 1.6).toFixed(2);
    let inner = "";

    if (style === 0) {
      // bouncing balls with squash timing
      const balls = rng.int(3, 5);
      for (let i = 0; i < balls; i++) {
        const cx = Math.round((W / (balls + 1)) * (i + 1));
        const r = rng.int(9, 18);
        const h = `hsl(${(hue + i * 47) % 360}, 70%, 55%)`;
        const d = (fast * (0.8 + i * 0.15)).toFixed(2);
        inner +=
          `<circle cx="${cx}" cy="80" r="${r}" fill="${h}">` +
          `<animate attributeName="cy" values="120;28;120" dur="${d}s" repeatCount="indefinite" ` +
          `calcMode="spline" keyTimes="0;0.5;1" keySplines="0.35 0 0.65 1;0.35 0 0.65 1"/>` +
          `</circle>`;
      }
      inner += `<rect x="0" y="146" width="${W}" height="4" fill="hsl(${hue}, 50%, 40%)"/>`;
    } else if (style === 1) {
      // spinning star polygon
      const spikes = rng.int(4, 8);
      const pts = [];
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? 58 : 26;
        const a = (Math.PI / spikes) * i - Math.PI / 2;
        pts.push(`${(160 + rad * Math.cos(a)).toFixed(1)},${(80 + rad * Math.sin(a)).toFixed(1)}`);
      }
      inner =
        `<g><animateTransform attributeName="transform" type="rotate" ` +
        `from="0 160 80" to="360 160 80" dur="${(fast * 2.5).toFixed(2)}s" repeatCount="indefinite"/>` +
        `<polygon points="${pts.join(" ")}" fill="hsl(${hue}, 75%, 55%)" stroke="hsl(${hue2}, 80%, 70%)" stroke-width="3"/>` +
        `<circle cx="160" cy="80" r="12" fill="hsl(${hue2}, 70%, 40%)"/></g>`;
    } else if (style === 2) {
      // equalizer bars (the "audio" that isn't there)
      const bars = rng.int(7, 12);
      const bw = Math.floor(W / bars) - 4;
      for (let i = 0; i < bars; i++) {
        const x = i * (bw + 4) + 2;
        const h0 = rng.int(14, 40);
        const h1 = rng.int(70, 130);
        const d = (fast * (0.6 + rng.float() * 0.9)).toFixed(2);
        const b = (i * 0.09).toFixed(2);
        inner +=
          `<rect x="${x}" width="${bw}" rx="2" y="${150 - h0}" height="${h0}" fill="hsl(${(hue + i * 18) % 360}, 70%, 55%)">` +
          `<animate attributeName="height" values="${h0};${h1};${h0}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>` +
          `<animate attributeName="y" values="${150 - h0};${150 - h1};${150 - h0}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>` +
          `</rect>`;
      }
    } else if (style === 3) {
      // orbiting satellite around a pulsing core
      inner =
        `<circle cx="160" cy="80" r="26" fill="hsl(${hue}, 65%, 50%)">` +
        `<animate attributeName="r" values="24;31;24" dur="${fast}s" repeatCount="indefinite"/></circle>` +
        `<g><animateTransform attributeName="transform" type="rotate" ` +
        `from="0 160 80" to="360 160 80" dur="${fast}s" repeatCount="indefinite"/>` +
        `<circle cx="248" cy="80" r="9" fill="hsl(${hue2}, 80%, 60%)"/>` +
        `<line x1="160" y1="80" x2="248" y2="80" stroke="hsl(${hue2}, 60%, 45%)" stroke-width="2" stroke-dasharray="6 5"/>` +
        `</g>` +
        `<g><animateTransform attributeName="transform" type="rotate" ` +
        `from="360 160 80" to="0 160 80" dur="${(fast * 1.7).toFixed(2)}s" repeatCount="indefinite"/>` +
        `<circle cx="110" cy="80" r="6" fill="hsl(${hue3}, 85%, 65%)"/></g>`;
    } else if (style === 4) {
      // pulsing rings over a color-cycling field
      inner =
        `<rect width="${W}" height="${H}" fill="hsl(${hue}, 60%, 45%)">` +
        `<animate attributeName="fill" values="hsl(${hue},60%,45%);hsl(${hue2},65%,50%);hsl(${hue3},60%,45%);hsl(${hue},60%,45%)" ` +
        `dur="${(fast * 3).toFixed(2)}s" repeatCount="indefinite"/></rect>`;
      for (let i = 0; i < 3; i++) {
        inner +=
          `<circle cx="160" cy="80" r="20" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="3">` +
          `<animate attributeName="r" values="14;74" dur="${(fast * (1.2 + i * 0.5)).toFixed(2)}s" begin="${(i * 0.5).toFixed(1)}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0.9;0" dur="${(fast * (1.2 + i * 0.5)).toFixed(2)}s" begin="${(i * 0.5).toFixed(1)}s" repeatCount="indefinite"/>` +
          `</circle>`;
      }
    } else {
      // marching stripes (the conveyor of meaning)
      const n = rng.int(3, 5);
      for (let i = 0; i < n; i++) {
        const w = rng.int(30, 70);
        const x0 = -w - i * 90;
        inner +=
          `<rect x="${x0}" y="${20 + i * 6}" width="${w}" height="${H - 40 - i * 8}" rx="6" ` +
          `fill="hsl(${(hue + i * 55) % 360}, 70%, ${45 + i * 6}%)" opacity="0.85">` +
          `<animate attributeName="x" values="${x0};${W + 40}" dur="${(fast * (1.4 + i * 0.3)).toFixed(2)}s" ` +
          `begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite"/></rect>`;
      }
      inner += `<rect width="${W}" height="${H}" fill="none" stroke="hsl(${hue3}, 50%, 30%)" stroke-width="4"/>`;
    }

    const svg =
      `<svg class="gen-gif" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" ` +
      `aria-label="animated illustration">${inner}</svg>`;

    const caption = Article.fill(
      rng.chance(0.5)
        ? "Animated illustration of {Wc}. generated locally by corpus; no gifs were harmed, there are no gifs."
        : "Figure 1: {Wc}, in motion. the animation is deterministic — reload and it will be exactly this cursed again.",
      norm,
      rng,
      { w: norm }
    );

    return { svg, caption, style };
  }

  return { build };
})();
