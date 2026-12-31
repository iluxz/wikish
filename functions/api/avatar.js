// wikish backend — profile pictures: a preset face or a small custom
// image, stored per account in KV so the same face shows up on github
// pages, githack and pages.dev alike.
//
// storage: avatar:<lowername> = { preset: "obj" } | { img: "data:..." }
// no record (or preset "letter") = the classic seeded letter circle.
// GET is public (everyone renders everyone), POST needs a session token.
import "../../js/wikishrules.js"; // RULES.banMessage for the lockout check
const json = (obj, status) =>
  new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });

// must mirror PRESETS in js/avatars.js — server refuses faces that don't exist
const PRESETS = ["letter", "obj", "tophat", "horse", "globe", "brilliant", "void", "skull", "spark", "terminal", "jr", "glitch", "bread"];
// PNG only: the skin filter decodes it. webp would need a real decoder here.
const IMG_RE = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
const IMG_MAX = 200000; // ~150KB binary — the client shrinks uploads to 128px anyway
const SKIN_MAX = 0.45; // same threshold as js/avatars.js — keep them in sync

// --- nudity filter: decode the PNG (inflate via DecompressionStream),
// unfilter scanlines, count skin-toned pixels. best-effort and enforced
// HERE so posting straight to /api/avatar can't skip the client check. ---
async function pngSkinRatio(bytes) {
  if (bytes.length < 8 || bytes[0] !== 0x89 || bytes[1] !== 0x50) return null; // PNG sig
  let off = 8;
  let w = 0;
  let h = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  while (off + 8 <= bytes.length) {
    const len = ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
    const type = String.fromCharCode(bytes[off + 4], bytes[off + 5], bytes[off + 6], bytes[off + 7]);
    const start = off + 8;
    if (type === "IHDR") {
      w = ((bytes[start] << 24) | (bytes[start + 1] << 16) | (bytes[start + 2] << 8) | bytes[start + 3]) >>> 0;
      h = ((bytes[start + 4] << 24) | (bytes[start + 5] << 16) | (bytes[start + 6] << 8) | bytes[start + 7]) >>> 0;
      bitDepth = bytes[start + 8];
      colorType = bytes[start + 9];
    } else if (type === "IDAT") {
      idat.push(bytes.subarray(start, start + len));
    } else if (type === "IEND") {
      break;
    }
    off = start + len + 4; // data + crc
  }
  if (!w || !h || w > 512 || h > 512) return null;
  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) return null; // RGBA8 / RGB8
  const bpp = colorType === 6 ? 4 : 3;
  const stride = w * bpp;
  const raw = new Uint8Array(idat.reduce((n, a) => n + a.length, 0));
  let p = 0;
  for (const a of idat) {
    raw.set(a, p);
    p += a.length;
  }
  let inflated;
  try {
    const ds = new DecompressionStream("deflate");
    inflated = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(ds)).arrayBuffer());
  } catch (e) {
    return null;
  }
  if (inflated.length < (stride + 1) * h) return null;
  // unfilter scanlines (Sub/Up/Average/Paeth) into contiguous pixels
  const out = new Uint8Array(stride * h);
  let prev = null;
  for (let y = 0; y < h; y++) {
    const ft = inflated[y * (stride + 1)];
    const row = inflated.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const cur = out.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= bpp ? prev[x - bpp] : 0;
      let v = row[x];
      if (ft === 1) v += a;
      else if (ft === 2) v += b;
      else if (ft === 3) v += (a + b) >> 1;
      else if (ft === 4) {
        const pp = a + b - c;
        const pa = Math.abs(pp - a);
        const pb = Math.abs(pp - b);
        const pc = Math.abs(pp - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      cur[x] = v & 255;
    }
    prev = cur;
  }
  // same two-detector rule as js/avatars.js: classic human-skin RGB +
  // warm "flesh" hue cluster (pale/anime/white-ish skin). honest limit:
  // non-human skin colors and uncolored line art slip through — color
  // math cannot tell a nude alien from a blue wall.
  function fleshPixel(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max === 0) return false;
    const human = r > 95 && g > 40 && b > 20 && max - min > 15 && Math.abs(r - g) > 15 && r > g && r > b;
    const warm = r >= g && g >= b;
    const pale = warm && max >= 90 && (max - min) / max >= 0.06 && r - b >= 10 && r - g <= 60;
    return human || pale;
  }
  let skin = 0;
  let total = 0;
  for (let i = 0; i < out.length; i += bpp * 2) {
    if (bpp === 4 && out[i + 3] < 128) continue;
    total++;
    if (fleshPixel(out[i], out[i + 1], out[i + 2])) skin++;
  }
  return total ? skin / total : 0;
}

async function sessionName(env, request) {
  const h = request.headers.get("authorization") || "";
  const token = h.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const sess = await env.WIKISH_KV.get("session:" + token, "json");
  if (!sess || (sess.exp && sess.exp < Date.now())) return null;
  return sess.name;
}

export async function onRequestGet({ request, env }) {
  const raw = new URL(request.url).searchParams.get("n") || "";
  const name = String(raw).trim().toLowerCase().slice(0, 32);
  const rec = name ? await env.WIKISH_KV.get("avatar:" + name, "json") : null;
  return json(rec && typeof rec === "object" ? rec : {});
}

export async function onRequestPost({ request, env }) {
  const name = await sessionName(env, request);
  if (!name) return json({ error: "session" }, 401);
  // full lockout: banned accounts can't change their face either
  const ban = await env.WIKISH_KV.get("ban:" + String(name).toLowerCase(), "json");
  if (ban) return json({ error: RULES.banMessage(ban), banned: true }, 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "bad request" }, 400);
  const key = "avatar:" + name.toLowerCase();

  if (typeof body.preset === "string") {
    const p = body.preset.trim().toLowerCase();
    if (!PRESETS.includes(p)) return json({ error: "unknown preset — that face doesn't exist" }, 400);
    if (p === "letter") {
      await env.WIKISH_KV.delete(key); // the letter IS the default, no record needed
      return json({ ok: true, preset: p });
    }
    await env.WIKISH_KV.put(key, JSON.stringify({ preset: p }));
    return json({ ok: true, preset: p });
  }

  if (typeof body.img === "string") {
    if (body.img.length > IMG_MAX || !IMG_RE.test(body.img)) {
      return json({ error: "image too spicy (or not an image). 128px PNG was the deal." }, 400);
    }
    let ratio = null;
    try {
      const b64 = body.img.slice(body.img.indexOf(",") + 1);
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      ratio = await pngSkinRatio(bytes);
    } catch (e) {
      ratio = null;
    }
    if (ratio !== null && ratio > SKIN_MAX) {
      return json(
        {
          error:
            "our skin detector says no (" +
            Math.round(ratio * 100) +
            "% skin). it's crude, it once rejected a toast, but it's what we've got.",
        },
        400
      );
    }
    await env.WIKISH_KV.put(key, JSON.stringify({ img: body.img }));
    return json({ ok: true, img: true });
  }

  return json({ error: "nothing to save" }, 400);
}
