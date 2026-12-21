// wikish backend — real global counters (the statistics page stops lying)
const ALLOWED = ["visits", "lookups", "talks"];

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}

async function getNum(env, k) {
  return parseInt((await env.WIKISH_KV.get("stat:" + k)) || "0", 10) || 0;
}

export async function onRequestGet({ request, env }) {
  const inc = new URL(request.url).searchParams.get("inc");
  if (inc) {
    if (!ALLOWED.includes(inc)) return json({ error: "unknown counter" }, 400);
    const n = (await getNum(env, inc)) + 1;
    await env.WIKISH_KV.put("stat:" + inc, String(n));
    return json({ ok: true, [inc]: n });
  }
  return json({
    visits: await getNum(env, "visits"),
    lookups: await getNum(env, "lookups"),
    talks: await getNum(env, "talks"),
  });
}
