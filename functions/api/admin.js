// wikish backend — the legal department: bans, the ai review queue and
// admin grants. storage:
//   ban:<lower> = { name, rule, reason, by, at, exp }   (timed bans carry a
//                                                          KV ttl = they
//                                                          unban themselves)
//   flags       = [ { id, by, text, rule, kind, at } ]  (cap 50)
//   admin:<lower> = display name                        (the admin flag)
//
// every action needs a valid session AND the admin flag. the flag is
// seeded from RULES.ADMIN_SEED on first sight so existing accounts of
// the owner become admins without re-registering.
import "../../js/wikishrules.js";

const json = (obj, status) =>
  new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });

async function sessionAdmin(env, request) {
  const h = request.headers.get("authorization") || "";
  const token = h.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const sess = await env.WIKISH_KV.get("session:" + token, "json");
  if (!sess || (sess.exp && sess.exp < Date.now())) return null;
  const lower = String(sess.name).toLowerCase();
  let admin = !!(await env.WIKISH_KV.get("admin:" + lower));
  if (!admin && RULES.ADMIN_SEED.some((s) => s.toLowerCase() === lower)) {
    // seed bootstrap: the owner's accounts are admins from their next me()
    await env.WIKISH_KV.put("admin:" + lower, String(sess.name));
    admin = true;
  }
  return { name: sess.name, lower, admin };
}

async function isAdmin(env, name) {
  const lower = String(name || "").toLowerCase();
  if (await env.WIKISH_KV.get("admin:" + lower)) return true;
  return RULES.ADMIN_SEED.some((s) => s.toLowerCase() === lower);
}

async function getBan(env, name) {
  return env.WIKISH_KV.get("ban:" + String(name || "").toLowerCase(), "json");
}

export async function onRequestGet({ request, env }) {
  const me = await sessionAdmin(env, request);
  if (!me) return json({ error: "a valid session is required" }, 401);
  if (!me.admin) return json({ error: "admin only — the legal department has a door now" }, 403);

  const what = new URL(request.url).searchParams.get("what") || "bans";

  if (what === "bans") {
    const list = await env.WIKISH_KV.list({ prefix: "ban:" });
    const bans = [];
    let n = 0;
    for (const k of list.keys || []) {
      if (n++ >= 100) break;
      const rec = await env.WIKISH_KV.get(k.name, "json");
      if (rec && !(rec.exp > 0 && rec.exp < Date.now())) bans.push(rec);
    }
    bans.sort((a, b) => (b.at || 0) - (a.at || 0));
    return json({ bans });
  }

  if (what === "flags") {
    const flags = (await env.WIKISH_KV.get("flags", "json")) || [];
    return json({ flags });
  }

  if (what === "admins") {
    const list = await env.WIKISH_KV.list({ prefix: "admin:" });
    const admins = (list.keys || []).map((k) => k.name.replace(/^admin:/, ""));
    // seeds are always admins even if the flag key got lost
    for (const s of RULES.ADMIN_SEED) {
      const lower = s.toLowerCase();
      if (!admins.some((a) => a.toLowerCase() === lower)) admins.push(s);
    }
    return json({ admins });
  }

  return json({ error: "unknown list" }, 400);
}

export async function onRequestPost({ request, env }) {
  const me = await sessionAdmin(env, request);
  if (!me) return json({ error: "a valid session is required" }, 401);
  if (!me.admin) return json({ error: "admin only" }, 403);

  const body = await request.json().catch(() => null);
  if (!body || !body.action) return json({ error: "bad request" }, 400);
  const action = String(body.action);

  if (action === "ban") {
    const name = String(body.name || "").trim().slice(0, 32);
    if (!name) return json({ error: "a name to ban, please" }, 400);
    const duration = String(body.duration || "permanent");
    if (!(duration in RULES.DURATIONS)) return json({ error: "unknown duration" }, 400);
    if (await isAdmin(env, name)) {
      return json({ error: "admins don't get banned — revoke the flag first. the legal department eats its own." }, 400);
    }
    const ms = RULES.DURATIONS[duration];
    const rec = {
      name,
      rule: String(body.rule || "manual").slice(0, 40),
      reason: String(body.reason || "terms of service violation").slice(0, 200),
      by: me.name,
      at: Date.now(),
      exp: ms ? Date.now() + ms : 0,
    };
    const opts = ms ? { expirationTtl: Math.ceil(ms / 1000) } : undefined;
    await env.WIKISH_KV.put("ban:" + name.toLowerCase(), JSON.stringify(rec), opts);
    return json({ ok: true, ban: rec });
  }

  if (action === "unban") {
    const name = String(body.name || "").trim();
    if (!name) return json({ error: "a name, please" }, 400);
    await env.WIKISH_KV.delete("ban:" + name.toLowerCase());
    return json({ ok: true });
  }

  if (action === "resolve") {
    const flags = (await env.WIKISH_KV.get("flags", "json")) || [];
    const next = flags.filter((f) => String(f.id) !== String(body.id));
    await env.WIKISH_KV.put("flags", JSON.stringify(next));
    return json({ ok: true, remaining: next.length });
  }

  if (action === "grant" || action === "revoke") {
    const name = String(body.name || "").trim().slice(0, 32);
    if (!name) return json({ error: "a name, please" }, 400);
    if (action === "grant") {
      await env.WIKISH_KV.put("admin:" + name.toLowerCase(), name);
      return json({ ok: true, admin: name });
    }
    if (RULES.ADMIN_SEED.some((s) => s.toLowerCase() === name.toLowerCase())) {
      return json({ error: "seed accounts can't be revoked from the panel — edit RULES.ADMIN_SEED" }, 400);
    }
    await env.WIKISH_KV.delete("admin:" + name.toLowerCase());
    return json({ ok: true });
  }

  return json({ error: "unknown action" }, 400);
}
