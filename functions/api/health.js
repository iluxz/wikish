// wikish backend — health probe (how the site knows it's on cloudflare)
export async function onRequestGet() {
  return json({ ok: true, backend: "cloudflare-pages", ts: Date.now() });
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "content-type": "application/json" },
  });
}
