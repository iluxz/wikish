// wikish avatars — preset faces + custom profile pictures.
// records live server-side (functions/api/avatar.js) so the same face
// shows up on github pages, githack and pages.dev alike; this file caches
// them, paints canvases, and shrinks uploads to 128px before they travel.
const Avatars = (function () {
  // preset faces: hand-drawn SVGs (and two real photos lux picked) — one
  // entry per id. "letter" is special — no art, the seeded letter circle
  // (Auth.drawAvatar) IS the preset. ids mirror functions/api/avatar.js.
  const PRESETS = [
    { id: "letter", name: "letter" },
    {
      id: "obj",
      name: "the cube",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#1b1d21"/><rect x="22" y="22" width="84" height="84" rx="14" fill="#8a8f94" fill-opacity=".85" stroke="#5b6167" stroke-width="4"/><rect x="36" y="36" width="24" height="24" rx="4" fill="#4dd2ff"/><rect x="68" y="36" width="24" height="24" rx="4" fill="#ff5fa2"/><rect x="36" y="68" width="24" height="24" rx="4" fill="#ffd24d"/><rect x="68" y="68" width="24" height="24" rx="4" fill="#7cff6b"/></svg>',
    },
    {
      id: "tophat",
      name: "tophat",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#2b2b33"/><rect x="44" y="24" width="40" height="54" rx="6" fill="#141419"/><rect x="44" y="56" width="40" height="12" fill="#8b5cf6"/><rect x="22" y="76" width="84" height="12" rx="6" fill="#141419"/></svg>',
    },
    {
      id: "horse",
      name: "horse",
      img: "data:image/webp;base64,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",
    },
    {
      id: "globe",
      name: "globe",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#f8f9fa"/><circle cx="64" cy="64" r="40" fill="none" stroke="#3366cc" stroke-width="6"/><ellipse cx="64" cy="64" rx="18" ry="40" fill="none" stroke="#3366cc" stroke-width="4"/><path d="M24 64h80M31 44h66M31 84h66" stroke="#3366cc" stroke-width="4" fill="none"/></svg>',
    },
    {
      id: "brilliant",
      name: "brilliant",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#22c5e0"/><g fill="#fff"><rect x="39" y="24" width="15" height="50" rx="7.5"/><circle cx="46.5" cy="92" r="9.5"/><rect x="74" y="24" width="15" height="50" rx="7.5"/><circle cx="81.5" cy="92" r="9.5"/></g></svg>',
    },
    {
      id: "void",
      name: "void",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#0b0b0e"/><circle cx="64" cy="64" r="33" fill="none" stroke="#e8eaed" stroke-width="7"/><path d="M41 87 L87 41" stroke="#e8eaed" stroke-width="7"/></svg>',
    },
    {
      id: "skull",
      name: "skull",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#2a1416"/><path d="M64 24c-19 0-34 14-34 33 0 11 6 18 12 23v13h44V80c6-5 12-12 12-23 0-19-15-33-34-33z" fill="#f2f2f2"/><circle cx="51" cy="60" r="9" fill="#2a1416"/><circle cx="77" cy="60" r="9" fill="#2a1416"/><rect x="58" y="76" width="12" height="9" rx="3" fill="#2a1416"/><path d="M52 93v11M64 93v11M76 93v11" stroke="#f2f2f2" stroke-width="5"/></svg>',
    },
    {
      id: "spark",
      name: "spark",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#0f1b1d"/><g fill="#10a37f"><ellipse cx="64" cy="42" rx="12" ry="22"/><ellipse cx="64" cy="42" rx="12" ry="22" transform="rotate(60 64 64)"/><ellipse cx="64" cy="42" rx="12" ry="22" transform="rotate(120 64 64)"/><ellipse cx="64" cy="42" rx="12" ry="22" transform="rotate(180 64 64)"/><ellipse cx="64" cy="42" rx="12" ry="22" transform="rotate(240 64 64)"/><ellipse cx="64" cy="42" rx="12" ry="22" transform="rotate(300 64 64)"/></g><circle cx="64" cy="64" r="10" fill="#0f1b1d"/></svg>',
    },
    {
      id: "terminal",
      name: "terminal",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#101418"/><path d="M34 46 L58 64 L34 82" stroke="#4dd2ff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 84h30" stroke="#7cff6b" stroke-width="8" stroke-linecap="round"/></svg>',
    },
    {
      id: "jr",
      name: "jr",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#f59e0b"/><text x="64" y="80" font-family="Georgia,serif" font-size="46" font-weight="bold" fill="#1c1917" text-anchor="middle">jr</text></svg>',
    },
    {
      id: "glitch",
      name: "glitch",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#12121a"/><rect x="18" y="30" width="46" height="34" fill="#00e5ff"/><rect x="64" y="64" width="46" height="34" fill="#ff2bd6"/><rect x="40" y="76" width="30" height="18" fill="#00e5ff" opacity=".7"/><rect x="60" y="26" width="30" height="18" fill="#ff2bd6" opacity=".7"/></svg>',
    },
    {
      id: "bread",
      name: "bread",
      img: "data:image/webp;base64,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",
    },
  ];

  const CACHE_KEY = "wikish-avatar-cache"; // { "name(lower)": record }
  let mem = {};
  try {
    mem = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}") || {};
  } catch (e) {
    mem = {};
  }
  const inflight = {};

  function remember(name, rec) {
    mem[String(name).toLowerCase()] = rec;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(mem));
    } catch (e) {}
  }

  function svgUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // cached record for a name (synchronous peek — grid highlighting, etc)
  function peek(name) {
    return mem[String(name || "").toLowerCase()] || null;
  }

  // record for a name: cache first, server on miss (one flight per name)
  function get(name) {
    const key = String(name || "").toLowerCase().trim();
    if (!key) return Promise.resolve(null);
    if (mem[key]) return Promise.resolve(mem[key]);
    if (inflight[key]) return inflight[key];
    const p =
      typeof Backend !== "undefined" && Backend.getAvatar
        ? Backend.getAvatar(key).then((rec) => {
            if (rec && (rec.preset || rec.img)) {
              remember(key, rec);
              return rec;
            }
            return null;
          })
        : Promise.resolve(null);
    inflight[key] = p.then(
      (r) => {
        delete inflight[key];
        return r;
      },
      () => {
        delete inflight[key];
        return null;
      }
    );
    return inflight[key];
  }

  // seeded letter circle — Auth owns it when the DOM is around, this
  // fallback keeps node/tests honest
  function letter(canvas, name) {
    if (typeof Auth !== "undefined" && Auth.drawAvatar) {
      Auth.drawAvatar(canvas, name);
      return;
    }
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    ctx.fillStyle = "#6b7280";
    ctx.fill();
    ctx.font = `bold ${Math.round(Math.min(w, h) * 0.55)}px Georgia, serif`;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(name || "?").trim().charAt(0).toUpperCase() || "?", w / 2, h / 2 + 1);
  }

  // cover-fit image into a circle; avTag guards against stale async draws
  // (data-av-name is the "repaint me" marker for paintAll — previews
  // don't set it, so they never get re-drawn as somebody's profile)
  function paintImage(canvas, src, tag) {
    canvas.dataset.avTag = tag;
    const img = new Image();
    img.onload = () => {
      if (canvas.dataset.avTag !== tag) return; // a newer face won
      const w = canvas.width;
      const h = canvas.height;
      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      ctx.clip();
      const s = Math.max(w / img.width, h / img.height);
      const dw = img.width * s;
      const dh = img.height * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
    };
    img.src = src;
  }

  // paint a canvas for `name`: letter circle first (instant), swap to the
  // real face when it arrives
  function draw(canvas, name) {
    if (!canvas || !canvas.getContext) return;
    canvas.dataset.avName = name || "";
    letter(canvas, name);
    get(name).then((rec) => {
      if (!rec || canvas.dataset.avName !== name) return;
      if (rec.img) paintImage(canvas, rec.img, name);
      else if (rec.preset && rec.preset !== "letter") {
        const p = PRESETS.find((x) => x.id === rec.preset);
        const src = p ? p.img || (p.svg ? svgUrl(p.svg) : null) : null;
        if (src) paintImage(canvas, src, name);
      }
    });
  }

  // paint a preview of a preset id (pfp picker grid); letter shows the
  // viewer's own seeded circle
  function drawPreset(canvas, id, letterName) {
    if (!canvas || !canvas.getContext) return;
    const p = PRESETS.find((x) => x.id === id);
    const src = p ? p.img || (p.svg ? svgUrl(p.svg) : null) : null;
    if (!src) {
      canvas.dataset.avName = "";
      letter(canvas, letterName || "you");
      return;
    }
    paintImage(canvas, src, "pfp:" + id);
  }

  // repaint every tagged canvas under root (after login, save, etc.)
  function paintAll(root) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll("canvas[data-av-name]").forEach((c) => {
      const name = c.dataset.avName;
      if (!name) return;
      // re-run draw: it re-reads cache first, so only misses hit the network
      draw(c, name);
    });
  }

  // push a new record: server first (shared across hosts), local always.
  // offline = local-only face with an honest flag, same as talk pages.
  async function save(name, rec) {
    const key = String(name || "").toLowerCase().trim();
    if (!key) return { error: "nobody to save for" };
    let res = { error: "offline" };
    if (typeof Backend !== "undefined" && Backend.setAvatar) {
      res = await Backend.setAvatar(rec);
    }
    if (res.ok || res.error === "offline") {
      remember(key, rec);
      paintAll(document);
      return res.ok ? { ok: true } : { ok: true, local: true };
    }
    return res;
  }

  // best-effort nudity filter, mirrored server-side in functions/api/avatar.js
  // (the server decodes the PNG too, so direct API posts can't skip it).
  // v2: TWO detectors — (1) classic human-skin RGB rule, (2) warm "flesh"
  // hue cluster, which catches pale / anime / white-ish skin the RGB rule
  // sleeps through. HONEST LIMIT: green/blue/gray game characters and
  // uncolored line art are not catchable by color math — a nude alien is
  // pixel-identical to a blue wall. that part needs a real classifier.
  const SKIN_MAX = 0.45;
  function fleshPixel(r, g, b) {
    const max = r > g ? (r > b ? r : b) : g > b ? g : b;
    const min = r < g ? (r < b ? r : b) : g < b ? g : b;
    if (max === 0) return false;
    // rule 1: classic human skin
    const human = r > 95 && g > 40 && b > 20 && max - min > 15 && Math.abs(r - g) > 15 && r > g && r > b;
    // rule 2: pale/flesh — warm hue, SOME tint (pure white/gray stays out),
    // not fire-red (r-g cap). anime faces at (245,230,225) land here.
    const warm = r >= g && g >= b;
    const pale = warm && max >= 90 && (max - min) / max >= 0.06 && r - b >= 10 && r - g <= 60;
    return human || pale;
  }
  function skinRatio(ctx, w, h) {
    const d = ctx.getImageData(0, 0, w, h).data;
    let skin = 0;
    let total = 0;
    for (let i = 0; i < d.length; i += 4) { // every pixel, 128px = tiny
      if (d[i + 3] < 128) continue;
      total++;
      if (fleshPixel(d[i], d[i + 1], d[i + 2])) skin++;
    }
    return total ? skin / total : 0;
  }

  // ---------- ML escalation: nsfwjs, lazy-loaded on first upload ----------
  // catches what color math can't: game characters, anime, OCs, line art.
  // script order is the nsfwjs README's browserify recipe: tfjs → model
  // topology → weight shards → nsfwjs LAST. their default S3 model is
  // dead (404), the bundles ship inside the npm package (jsdelivr serves
  // them) — that's why these exact URLs exist.
  const ML_URLS = {
    tf: "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js",
    model: "https://cdn.jsdelivr.net/npm/nsfwjs@4.4.0/dist/models/mobilenet_v2/model.min.js",
    shard: "https://cdn.jsdelivr.net/npm/nsfwjs@4.4.0/dist/models/mobilenet_v2/group1-shard1of1.min.js",
    lib: "https://cdn.jsdelivr.net/npm/nsfwjs@4.4.0/dist/browser/nsfwjs.min.js",
  };
  const ML_HARD = 0.5; // Porn / Hentai at >= 50% → reject
  const ML_SOFT = 0.7; // Sexy (lingerie, swimsuit) only when very sure
  let mlModel = null;
  let mlLoading = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error("cdn refused: " + src));
      document.head.appendChild(s);
    });
  }

  function mlModelLoad() {
    if (mlModel) return Promise.resolve(mlModel);
    if (mlLoading) return mlLoading;
    mlLoading = (async () => {
      if (!window.tf) await loadScript(ML_URLS.tf);
      if (!window.__wikishModelParts) {
        await loadScript(ML_URLS.model);
        await loadScript(ML_URLS.shard);
        window.__wikishModelParts = true;
      }
      if (!window.nsfwjs) await loadScript(ML_URLS.lib);
      if (window.tf && window.tf.enableProdMode) window.tf.enableProdMode();
      mlModel = await window.nsfwjs.load();
      return mlModel;
    })().catch((e) => {
      mlLoading = null; // CDN hiccup: next upload may retry
      throw e;
    });
    return mlLoading;
  }

  // verdict from the classifier, or null when it's unavailable (offline /
  // CDN failure) — heuristics already ran, we never block on a dead CDN.
  async function mlVerdict(canvas) {
    try {
      if (!mlModel && typeof window !== "undefined" && window.WikishApp && window.WikishApp.toast) {
        window.WikishApp.toast("loading the neural net — one time, ~6 seconds, then it lives in your browser forever.");
      }
      const model = await mlModelLoad();
      const preds = await model.classify(canvas, 5);
      let hard = 0;
      let soft = 0;
      let label = "";
      for (const p of preds) {
        if ((p.className === "Porn" || p.className === "Hentai") && p.probability > hard) {
          hard = p.probability;
          label = p.className;
        }
        if (p.className === "Sexy" && p.probability > soft) soft = p.probability;
      }
      if (hard >= ML_HARD) return { bad: true, label, prob: hard };
      if (soft >= ML_SOFT) return { bad: true, label: "Sexy", prob: soft };
      return { bad: false, preds };
    } catch (e) {
      return null;
    }
  }

  // shrink an uploaded image to a 128px square (cover crop) → data URL.
  // PNG on purpose: the server decodes it for the skin filter (webp would
  // need a real decoder over there). webp would be smaller but blind.
  function fileToRecord(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type || "")) {
        reject(new Error("that's not an image. bold of you to try."));
        return;
      }
      const fr = new FileReader();
      fr.onerror = () => reject(new Error("the file refused to be read"));
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("that image is cursed (won't decode)"));
        img.onload = () => {
          const size = 128;
          const c = document.createElement("canvas");
          c.width = size;
          c.height = size;
          const ctx = c.getContext("2d");
          const s = Math.max(size / img.width, size / img.height);
          const dw = img.width * s;
          const dh = img.height * s;
          ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
          const ratio = skinRatio(ctx, size, size);
          if (ratio > SKIN_MAX) {
            reject(
              new Error(
                "our skin detector says no (" +
                  Math.round(ratio * 100) +
                  "% skin). it's crude, it once rejected a toast, but it's what we've got."
              )
            );
            return;
          }
          // ML escalation: a real classifier sees what color math can't
          // (game characters, anime, OCs, uncolored line art). only a
          // confident verdict blocks; classifier offline = heuristics carry.
          const verdict = await mlVerdict(c);
          if (verdict && verdict.bad) {
            reject(
              new Error(
                "the classifier says " +
                  verdict.label +
                  " (" +
                  Math.round(verdict.prob * 100) +
                  "%). a neural net looked at your pfp and said absolutely not."
              )
            );
            return;
          }
          let url = "";
          try {
            url = c.toDataURL("image/png");
          } catch (e) {}
          if (!url) {
            reject(new Error("your browser refused to export the image"));
            return;
          }
          if (url.length > 200000) {
            reject(new Error("even at 128px that image is too thicc for the server"));
            return;
          }
          resolve({ img: url });
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  return {
    PRESETS,
    peek,
    get,
    draw,
    drawPreset,
    paintAll,
    save,
    fileToRecord,
    svgUrl,
    mlVerdict,
    ML_URLS,
  };
})();
