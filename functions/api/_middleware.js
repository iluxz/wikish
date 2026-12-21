// CORS so the github pages frontend (iluxz.github.io) can talk to this
// backend — one shared KV, both sites, multiplayer everywhere.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  // authorization too: Bearer-token POSTs (talk, avatar) cross-origin need
  // it in the preflight or github.io can never save anything
  "Access-Control-Allow-Headers": "content-type, authorization",
};

export async function onRequest(context) {
  if (context.request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }
  const response = await context.next();
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
