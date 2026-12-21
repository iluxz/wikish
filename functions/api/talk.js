// wikish backend — community talk messages, stored in KV
const key = (w) => "talk:" + String(w).toLowerCase().trim();

async function load(env, w) {
  try {
    return JSON.parse((await env.WIKISH_KV.get(key(w))) || "[]");
  } catch (e) {
    return [];
  }
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}

export async function onRequestGet({ request, env }) {
  const w = new URL(request.url).searchParams.get("w") || "";
  if (!w) return json({ error: "w required" }, 400);
  const messages = await load(env, w);
  return json({ word: w, messages });
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body || !body.w || !body.text) return json({ error: "w and text required" }, 400);

  // identity comes from the SESSION, never from the message — posting as
  // someone else requires stealing their token, not just typing their name
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const sess = token ? await env.WIKISH_KV.get("session:" + token, "json") : null;
  if (!sess || (sess.exp && sess.exp < Date.now())) {
    return json({ error: "a valid session is required to post — log in again" }, 401);
  }
  const user = String(sess.name).slice(0, 40);

  const text = String(body.text).slice(0, 500);
  // trust the client's timestamp when it's sane (dedup across local+server),
  // otherwise stamp it ourselves
  const ts = Number.isFinite(body.ts) && body.ts > 1e12 && body.ts < Date.now() + 86400000
    ? Math.floor(body.ts)
    : Date.now();
  const messages = await load(env, body.w);
  messages.push({ user, text, ts });
  while (messages.length > 60) messages.shift();
  await env.WIKISH_KV.put(key(body.w), JSON.stringify(messages));
  return json({ ok: true, count: messages.length });
}
