// wikish backend — user directory: everyone can find each other.
// public list of registered names (name + member-since only; no hashes,
// no sessions, no emails — there are no emails, this is wikish).
function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}

export async function onRequestGet({ env }) {
  const list = await env.WIKISH_KV.list({ prefix: "user:", limit: 500 });
  const recs = await Promise.all(
    list.keys.map((k) => env.WIKISH_KV.get(k.name, "json").catch(() => null))
  );
  const users = recs
    .filter((r) => r && typeof r.name === "string" && r.name)
    .map((r) => ({ name: r.name, since: typeof r.since === "string" ? r.since : "" }))
    .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  return json({ ok: true, users, truncated: list.list_complete === false });
}
