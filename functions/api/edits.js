// wikish backend — shared edits. this is the multiplayer backbone:
//   edits:<none>  "edits"    — {slug: {text, by, ts, rev}} the shared article copies
//   "rc"                   — ring of activity entries (RecentChanges + VandalBoard)
//   "editsver"             — bumped on every write, so clients poll with ?v=N
//   "vandal"               — {slug: count} persistent vandalism counters
//   "npc:last"             — lazy NPC clock (they act when someone looks, no cron)
// identity comes from the SESSION (same rule as talk), the wikish ai scores
// every push server-side so posting straight to the api can't skip it.
import "../../js/wikishrules.js";

const K_EDITS = "edits";
const K_RC = "rc";
const K_VER = "editsver";
const K_VANDAL = "vandal";
const K_NPCLAST = "npc:last";

const RC_MAX = 120;
const NPC_GAP_MS = 8 * 60 * 1000; // one NPC action at most every 8 minutes
const MAX_TEXT = 60000;

// name pools inlined from js/history.js (classic script, not importable here)
const USERS = [
  "BreadEnjoyer87", "TheRealCelsius", "NotAJbo", "FilingClerk42",
  "VoidCorrespondent", "MangoPipelineFan", "SidewaysStan", "ObjWasRight",
  "A Guy Named Steve", "ThreeRaccoons", "please_stop_editing", "bread",
  "NeutralityPolice", "TheCEO (missing)", "WikiGoblin42", "UndoWarChampion",
];
const VANDALS = [
  "Xx_BreadBoy_xX", "Mangoz_69", "definitely_not_jbo", "Sir_RVV",
  "BreadPhreak1998", "void_fan_2007", "N0Scope_Edit0r",
];
const SUMS = [
  "added bread (again)", "undid vandalism", "intro copyedit, mostly vibes",
  "fixed a typo (the typo WAS the content)", "removed the fan club section",
  "expanded the controversy section (it expanded itself)",
  "bot edit: standardized bread capitalization", "cited the same magazine four times",
];
const VSUMS = [
  "rvv rvv rvv", "LOL", "removed the boring parts (everything)",
  "bread is a slur", "THIS PAGE IS WRONG", 'replaced the intro with "no"',
  "vandalism (i am the drama)", "deleted the truth (it was embarrassing)",
];
// NPC creation pool — real lux-verse titles that exist as generated articles
const TITLES = [
  "bread", "luxvidia", "the bread foundation", "fuel co", "jbo",
  "the tophat clan", "mango pipeline", "the tabula times", "sideways-on-sea",
  "objection! legal",
];
const NPC_STUBS = [
  "# {t}\n\nthis article is a stub. nobody has expanded it, and the one person who tried got into an edit war with a goblin.\n\n== history ==\n\nit exists. that is the current state of research.",
  "# {t}\n\na short article about {t}, because the long one got reverted.\n\n== see also ==\n\n[[bread]]",
];

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}

async function get(env, k, fallback) {
  try {
    const v = await env.WIKISH_KV.get(k, "json");
    return v == null ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function normSlug(s) {
  return String(s == null ? "" : s).trim().toLowerCase().slice(0, 80);
}

async function pushRc(env, entry, ver) {
  const rc = await get(env, K_RC, []);
  rc.unshift(entry);
  while (rc.length > RC_MAX) rc.pop();
  await env.WIKISH_KV.put(K_RC, JSON.stringify(rc));
  await env.WIKISH_KV.put(K_VER, String(ver));
  return rc;
}

// ---------- the NPC editors (lazy simulation) ----------
// no cron: every full/checked GET runs this clock. if nobody loads the site
// for hours, nobody is editing either — the wiki only moves when watched.
async function maybeNpc(env, edits, ver) {
  const now = Date.now();
  const last = Number(await get(env, K_NPCLAST, 0)) || 0;
  if (now - last < NPC_GAP_MS) return ver;
  await env.WIKISH_KV.put(K_NPCLAST, String(now));

  const isVandal = Math.random() < 0.65;
  const by = isVandal ? pick(VANDALS) : pick(USERS);
  const slugs = Object.keys(edits);
  let slug, text, kind, summary, delta;

  if (slugs.length && (isVandal || Math.random() < 0.5)) {
    // vandalize (or touch up) something that already exists
    slug = pick(slugs);
    const prev = edits[slug];
    if (isVandal) {
      const mode = Math.floor(Math.random() * 3);
      if (mode === 0) text = "no\n\n" + prev.text;
      else if (mode === 1) text = prev.text + "\n\n== vandals ==\n\n" + pick(VSUMS) + " — " + by;
      else text = prev.text.split("\n").map((l, i) => (i === 0 ? l.toUpperCase() : l)).join("\n");
      kind = "vandalism";
      summary = pick(VSUMS);
    } else {
      text = prev.text + "\n\n" + pick([
        "further reading: [[bread]], repeatedly.",
        "this paragraph was added by a bot and immediately regretted.",
        "the CEO was here (missing).",
      ]);
      kind = "edit";
      summary = pick(SUMS);
    }
    delta = text.length - prev.text.length;
  } else {
    // create a stub somewhere — wiki-authentic growth
    slug = pick(TITLES);
    if (edits[slug]) return ver; // raced, try next time
    text = pick(NPC_STUBS).replace(/\{t\}/g, slug);
    kind = "edit";
    summary = "created the page (stub, as a treat)";
    delta = text.length - 4000;
  }

  edits[slug] = { text, by, ts: now, rev: ((edits[slug] && edits[slug].rev) || 0) + 1 };
  await env.WIKISH_KV.put(K_EDITS, JSON.stringify(edits));
  const entry = {
    id: "N" + now + Math.floor(Math.random() * 1000),
    slug, by, ts: now, kind, summary, delta, minor: false, npc: true,
  };
  await pushRc(env, entry, ver + 1);
  if (kind === "vandalism") {
    const v = await get(env, K_VANDAL, {});
    v[slug] = (v[slug] || 0) + 1;
    await env.WIKISH_KV.put(K_VANDAL, JSON.stringify(v));
  }
  return ver + 1;
}

// ---------- GET: poll (?v=N) or full (no v) ----------
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  let ver = Number(await get(env, K_VER, 0)) || 0;
  const asked = q.get("v");
  const full = asked == null;

  if (!full && Number(asked) === ver) return json({ ver, same: true });

  let edits = await get(env, K_EDITS, {});
  ver = await maybeNpc(env, edits, ver);
  edits = await get(env, K_EDITS, edits);
  const rc = await get(env, K_RC, []);
  const vandal = await get(env, K_VANDAL, {});
  ver = Number(await get(env, K_VER, ver)) || ver;
  return json({ ver, edits, rc, vandal });
}

// ---------- POST: save an edit (or a revert: text null) ----------
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body || !body.slug) return json({ error: "slug required" }, 400);

  // identity from the session, never from the body
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const sess = token ? await env.WIKISH_KV.get("session:" + token, "json") : null;
  if (!sess || (sess.exp && sess.exp < Date.now())) {
    return json({ error: "a session is required to edit — log in again" }, 401);
  }
  const user = String(sess.name).slice(0, 40);

  const ban = await env.WIKISH_KV.get("ban:" + user.toLowerCase(), "json");
  if (ban) return json({ error: RULES.banMessage(ban), banned: true }, 403);

  const slug = normSlug(body.slug);
  if (!slug) return json({ error: "bad slug" }, 400);
  const reverting = body.text == null;
  const text = reverting ? null : String(body.text).slice(0, MAX_TEXT);

  // the wikish ai, server side: bans on the spot, queues the sketchy
  let kind = reverting ? "revert" : "edit";
  if (!reverting) {
    const verdict = RULES.score(text, "edit");
    if (verdict.level === "ban") {
      const rec = {
        name: user, rule: verdict.rule, reason: "wikish ai caught edit: " + verdict.hit,
        by: "wikish ai", at: Date.now(), exp: Date.now() + RULES.DURATIONS["3days"],
      };
      await env.WIKISH_KV.put("ban:" + user.toLowerCase(), JSON.stringify(rec), {
        expirationTtl: Math.ceil(RULES.DURATIONS["3days"] / 1000),
      });
      return json({ error: "the wikish ai banned that — " + RULES.banMessage(rec), banned: true, ai: true }, 403);
    }
    if (verdict.level === "flag") {
      const flags = await get(env, "flags", []);
      flags.unshift({
        id: "E" + Date.now() + Math.floor(Math.random() * 1000),
        by: user, text: text.slice(0, 200), rule: verdict.rule, kind: "edit", at: Date.now(),
      });
      while (flags.length > 50) flags.pop();
      await env.WIKISH_KV.put("flags", JSON.stringify(flags));
    }
  }

  const now = Date.now();
  const edits = await get(env, K_EDITS, {});
  const prev = edits[slug];
  let delta;

  if (reverting) {
    delete edits[slug];
    delta = prev ? -prev.text.length : -4000;
  } else {
    edits[slug] = { text, by: user, ts: now, rev: ((prev && prev.rev) || 0) + 1 };
    delta = text.length - (prev ? prev.text.length : 4000);
    // mass deletion smells like vandalism even when the ai's word lists miss it
    if (delta < -2000) kind = "vandalism";
  }
  await env.WIKISH_KV.put(K_EDITS, JSON.stringify(edits));

  const ver = (Number(await get(env, K_VER, 0)) || 0) + 1;
  const entry = {
    id: "E" + now + Math.floor(Math.random() * 1000),
    slug, by: user, ts: now, kind,
    summary: reverting ? "reverted to the generated article" : pick(kind === "vandalism" ? VSUMS : SUMS),
    delta, minor: !reverting && Math.abs(delta) < 300,
  };
  await pushRc(env, entry, ver); // writes rc + the new ver together
  if (kind === "vandalism") {
    const v = await get(env, K_VANDAL, {});
    v[slug] = (v[slug] || 0) + 1;
    await env.WIKISH_KV.put(K_VANDAL, JSON.stringify(v));
  }
  return json({ ok: true, ver, kind });
}
