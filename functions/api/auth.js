// wikish backend — accounts: separate register + login, names are unique.
// register refuses taken names (this is the impersonation wall), login
// refuses unknown names and wrong passwords. first password ever set wins.
function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}

async function sha(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function issue(env, name, since) {
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  await env.WIKISH_KV.put(
    "session:" + token,
    JSON.stringify({ name, since, exp: Date.now() + 30 * 86400000 }),
    { expirationTtl: 30 * 86400 }
  );
  return token;
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body || !body.name || !body.action) return json({ error: "bad request" }, 400);
  if (body.action !== "register" && body.action !== "login") {
    return json({ error: "unknown action" }, 400);
  }

  const name = String(body.name).trim().slice(0, 32);
  const pw = String(body.password || "");
  const key = "user:" + name.toLowerCase();
  const existing = await env.WIKISH_KV.get(key, "json");

  if (body.action === "register") {
    if (existing) {
      return json(
        { ok: false, error: "that name is taken — pick another. impersonation is a feature request we denied." },
        409
      );
    }
    const salt = crypto.randomUUID();
    const hash = await sha(salt + ":" + pw);
    const since = new Date().toISOString().slice(0, 10);
    await env.WIKISH_KV.put(key, JSON.stringify({ name, salt, hash, since }));
    const token = await issue(env, name, since);
    return json({ ok: true, name, since, token, created: true });
  }

  // login
  if (!existing) {
    return json({ ok: false, error: "no account with that name — sign up first" }, 404);
  }
  const hash = await sha(existing.salt + ":" + pw);
  if (hash !== existing.hash) {
    return json({ ok: false, error: "wrong password for that name" }, 401);
  }
  const token = await issue(env, existing.name, existing.since);
  return json({ ok: true, name: existing.name, since: existing.since, token });
}

export async function onRequestGet({ request, env }) {
  const token = new URL(request.url).searchParams.get("token") || "";
  const sess = token ? await env.WIKISH_KV.get("session:" + token, "json") : null;
  if (!sess || (sess.exp && sess.exp < Date.now())) return json({ ok: false }, 401);
  return json({ ok: true, name: sess.name, since: sess.since });
}
