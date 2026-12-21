// wikish backend — profile pictures: a preset face or a small custom
// image, stored per account in KV so the same face shows up on github
// pages, githack and pages.dev alike.
//
// storage: avatar:<lowername> = { preset: "obj" } | { img: "data:..." }
// no record (or preset "letter") = the classic seeded letter circle.
// GET is public (everyone renders everyone), POST needs a session token.
const json = (obj, status) =>
  new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });

// must mirror PRESETS in js/avatars.js — server refuses faces that don't exist
const PRESETS = ["letter", "obj", "tophat", "horse", "globe", "brilliant", "void", "skull", "spark", "terminal", "jr", "glitch", "bread"];
const IMG_RE = /^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;
const IMG_MAX = 200000; // ~150KB binary — the client shrinks uploads to 128px anyway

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
      return json({ error: "image too spicy (or not an image). 128px was the deal." }, 400);
    }
    await env.WIKISH_KV.put(key, JSON.stringify({ img: body.img }));
    return json({ ok: true, img: true });
  }

  return json({ error: "nothing to save" }, 400);
}
