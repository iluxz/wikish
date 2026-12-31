// wikish backend — accounts: PBKDF2-hashed passwords, unique names,
// lockouts after repeated failures. identity for talk posts comes from
// sessions, never from claims.
//
// storage: user:<lowername> = { name, salt, hash, since, algo }
//   algo "pbkdf2-sha256-100k" → hash = PBKDF2(pw, salt, 100k iters)
//   algo missing (legacy)     → hash = SHA-256(salt ":" pw), upgraded
//                               to PBKDF2 on the next successful login
import "../../js/wikishrules.js"; // RULES: ban ladder, admin seed, banMessage
function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}

const ALGO = "pbkdf2-sha256-100k";

function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// slow hash:100k iterations makes offline brute force expensive even if
// the KV ever leaked. native WebCrypto, zero dependencies.
async function hashNew(pw, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  return hex(bits);
}

async function shaLegacy(s) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}

async function verify(existing, pw) {
  if (existing.algo === ALGO) return (await hashNew(pw, existing.salt)) === existing.hash;
  return (await shaLegacy(existing.salt + ":" + pw)) === existing.hash;
}

async function getLock(env, key) {
  return parseInt((await env.WIKISH_KV.get("lock:" + key)) || "0", 10) || 0;
}

// full lockout: a banned name can't register and can't log in. timed bans
// expire in KV by themselves, so "no record" always means "not banned".
async function getBan(env, name) {
  return env.WIKISH_KV.get("ban:" + String(name || "").toLowerCase(), "json");
}

async function isAdmin(env, name) {
  const lower = String(name || "").toLowerCase();
  if (await env.WIKISH_KV.get("admin:" + lower)) return true;
  return RULES.ADMIN_SEED.some((s) => s.toLowerCase() === lower);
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

  // full lockout, first: banned names get nowhere near a session
  const ban = await getBan(env, name);
  if (ban) return json({ ok: false, banned: true, error: RULES.banMessage(ban), ban }, 403);

  if (body.action === "register") {
    if (existing) {
      return json(
        { ok: false, error: "that name is taken — pick another. impersonation is a feature request we denied." },
        409
      );
    }
    const lock = await getLock(env, key);
    if (lock >= 5) {
      return json({ ok: false, error: "too many attempts on that name — the door cools down for15 minutes." }, 429);
    }
    const salt = crypto.randomUUID();
    const hash = await hashNew(pw, salt);
    const since = new Date().toISOString().slice(0, 10);
    await env.WIKISH_KV.put(key, JSON.stringify({ name, salt, hash, since, algo: ALGO }));
    // seed admins are flagged the moment their account exists
    if (await isAdmin(env, name)) await env.WIKISH_KV.put("admin:" + name.toLowerCase(), name);
    const token = await issue(env, name, since);
    const admin = await isAdmin(env, name);
    return json({ ok: true, name, since, token, created: true, admin });
  }

  // login
  if (!existing) {
    return json({ ok: false, error: "no account with that name — sign up first" }, 404);
  }
  const lock = await getLock(env, key);
  if (lock >= 5) {
    return json({ ok: false, error: "too many attempts — the door is cooling down for15 minutes." }, 429);
  }
  if (!(await verify(existing, pw))) {
    const n = lock + 1;
    await env.WIKISH_KV.put("lock:" + key, String(n), { expirationTtl: 900 });
    const left = Math.max(0, 5 - n);
    return json(
      {
        ok: false,
        error:
          n >= 5
            ? "wrong password — and now that name is locked out for15 minutes."
            : `wrong password for that name (${left} attempt${left === 1 ? "" : "s"} left before cooldown)`,
      },
      401
    );
  }
  await env.WIKISH_KV.delete("lock:" + key);
  // upgrade legacy SHA-256 accounts to PBKDF2 on their next real login
  if (existing.algo !== ALGO) {
    existing.algo = ALGO;
    existing.hash = await hashNew(pw, existing.salt);
    await env.WIKISH_KV.put(key, JSON.stringify(existing));
  }
  const token = await issue(env, existing.name, existing.since);
  const admin = await isAdmin(env, existing.name);
  return json({ ok: true, name: existing.name, since: existing.since, token, admin });
}

export async function onRequestGet({ request, env }) {
  const token = new URL(request.url).searchParams.get("token") || "";
  const sess = token ? await env.WIKISH_KV.get("session:" + token, "json") : null;
  if (!sess || (sess.exp && sess.exp < Date.now())) return json({ ok: false }, 401);
  // a ban issued mid-session kills the session here — the client reads
  // ok:false + banned:true and logs the account out on sight
  const ban = await getBan(env, sess.name);
  if (ban) return json({ ok: false, banned: true, error: RULES.banMessage(ban), ban });
  // admin flag (with seed bootstrap so existing owner accounts qualify)
  let admin = !!(await env.WIKISH_KV.get("admin:" + String(sess.name).toLowerCase()));
  if (!admin && RULES.ADMIN_SEED.some((s) => s.toLowerCase() === String(sess.name).toLowerCase())) {
    await env.WIKISH_KV.put("admin:" + String(sess.name).toLowerCase(), String(sess.name));
    admin = true;
  }
  return json({ ok: true, name: sess.name, since: sess.since, admin });
}
