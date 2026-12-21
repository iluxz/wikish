// wikish avatars — preset faces + custom profile pictures.
// records live server-side (functions/api/avatar.js) so the same face
// shows up on github pages, githack and pages.dev alike; this file caches
// them, paints canvases, and shrinks uploads to 128px before they travel.
const Avatars = (function () {
  // preset faces: hand-drawn SVGs, one per id. "letter" is special — no
  // svg, the seeded letter circle (Auth.drawAvatar) IS the preset.
  // ids must mirror PRESETS in functions/api/avatar.js.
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
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#8ecae6"/><path d="M42 106 C34 80 38 56 54 44 L50 26 L66 38 C82 42 92 54 94 70 C96 86 92 100 84 106 Z" fill="#7b4b2a"/><path d="M54 44 C46 32 52 22 62 20 C56 30 60 36 66 38 Z" fill="#3f2712"/><circle cx="76" cy="62" r="4.5" fill="#16130f"/><ellipse cx="86" cy="92" rx="9" ry="6" fill="#5d371c"/><path d="M46 66 C42 78 46 92 54 100" stroke="#3f2712" stroke-width="7" fill="none" stroke-linecap="round"/></svg>',
    },
    {
      id: "globe",
      name: "globe",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#f8f9fa"/><circle cx="64" cy="64" r="40" fill="none" stroke="#3366cc" stroke-width="6"/><ellipse cx="64" cy="64" rx="18" ry="40" fill="none" stroke="#3366cc" stroke-width="4"/><path d="M24 64h80M31 44h66M31 84h66" stroke="#3366cc" stroke-width="4" fill="none"/></svg>',
    },
    {
      id: "brilliant",
      name: "brilliant",
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#14161a"/><path d="M64 20 L76 52 L110 54 L83 75 L93 108 L64 89 L35 108 L45 75 L18 54 L52 52 Z" fill="#ffcf3f"/></svg>',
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
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#f6e7c8"/><ellipse cx="64" cy="72" rx="42" ry="28" fill="#d9a441"/><path d="M46 62l-6 13M64 58l-6 15M82 62l-6 13" stroke="#a8701f" stroke-width="6" stroke-linecap="round"/></svg>',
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
        if (p && p.svg) paintImage(canvas, svgUrl(p.svg), name);
      }
    });
  }

  // paint a preview of a preset id (pfp picker grid); letter shows the
  // viewer's own seeded circle
  function drawPreset(canvas, id, letterName) {
    if (!canvas || !canvas.getContext) return;
    const p = PRESETS.find((x) => x.id === id);
    if (!p || !p.svg) {
      canvas.dataset.avName = "";
      letter(canvas, letterName || "you");
      return;
    }
    paintImage(canvas, svgUrl(p.svg), "pfp:" + id);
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

  // shrink an uploaded image to a 128px square (cover crop) → data URL.
  // webp where supported (tiny), png fallback (honest).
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
          let url = "";
          try {
            url = c.toDataURL("image/webp", 0.85);
          } catch (e) {}
          if (!url || url.indexOf("data:image/webp") !== 0) {
            try {
              url = c.toDataURL("image/png");
            } catch (e) {
              url = "";
            }
          }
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
  };
})();
