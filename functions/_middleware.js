// wikish root middleware — the ARTEX gate.
//
// threat model: AI attack frameworks (ARTEX + forks, CISA's agentic list)
// probing a site that has logins and saved passwords. they don't change the
// techniques, they just go faster — so we don't play defense at their speed,
// we feed them an unwinnable game instead. modern problems, ancient solutions.
//
// three layers:
//   1. user-agent IOC match (FBI PSA I-120526-PSA + ThreatDefence/Microsoft
//      IOCs: artex-auth-pentest, artex-enrich, norma/0.4 (its page reader),
//      Go/python worker defaults, plus scanners) -> every path rewrites to
//      the verification game. rewrite, not redirect: they never see a hop,
//      they just keep fetching paths and keep getting tetris.
//   2. recon paths (.env, wp-admin, phpmyadmin...) -> same game, even with
//      a spoofed browser UA.
//   3. the canary (in index.html): an off-screen link + an HTML comment
//      pointing at the trap. UA can be lied about; link enumeration can't.
//
// bypass for lux's own tools: X-Wikish-Dev header (any value).
// plain curl gets the game on purpose — curl/ is a published ARTEX UA.

const TRAP = "/tetris.html";
const BYPASS = "x-wikish-dev";

// user-agent indicators. lowercase, substring match.
// sources: FBI PSA I-120526-PSA (artex-auth-pentest), Dragos (artex-agent),
// ThreatDefence IOCs (artex-enrich/*, norma/0.4), CISA 2026-11-30 agentic
// frameworks, NCSC list, Google TIG (exploit_agent), plus classic scanners
// and the default clients ARTEX's Go/python workers ship with.
const UA_IOC = [
  // ARTEX + renamed builds
  "artex", "scopeweaver", "scope weaver", "antifox", "guanlan",
  "norma/0.4", "artex-pro", "artex global",
  // agentic frameworks (CISA / NCSC / Google TIG)
  "pentagi", "hexstrike", "cyberstrikeai", "exploit_agent",
  "redamon", "xalgorix", "darkmoon", "cairn",
  // scanners / offensive tooling
  "sqlmap", "nikto", "nmap", "masscan", "zgrab", "dirbuster", "gobuster",
  "ffuf", "wpscan", "acunetix", "openvas", "nessus", "metasploit",
  // default clients of agentic workers (ARTEX is Go; workers are python)
  "go-http-client", "python-requests", "python-urllib", "aiohttp",
  "curl/", "wget",
];

// recon paths — even a clean browser UA asking for these is not a reader.
const PATH_IOC = [
  ".env", ".git", "wp-admin", "wp-login", "xmlrpc", "phpmyadmin",
  "administrator", "/admin", "actuator", "phpinfo", "id_rsa",
  "aws/credentials", "server-status", "debug/default",
];

function hit(list, hay) {
  for (const s of list) if (hay.includes(s)) return s;
  return null;
}

export function onRequest(context) {
  const req = context.request;

  // lux's own tools: curl.exe -H "X-Wikish-Dev: 1" https://wikish.pages.dev/
  if (req.headers.get(BYPASS)) return context.next();

  const ua = (req.headers.get("user-agent") || "").toLowerCase();
  // request.url is a STRING in the Fetch API — parse it or .pathname is undefined
  const path = decodeURIComponent(new URL(req.url).pathname).toLowerCase();
  const why = hit(UA_IOC, ua) || hit(PATH_IOC, path);

  if (!why) return context.next();

  // log it (free tier: console shows up in wrangler/pages logs)
  console.log(JSON.stringify({
    gate: "tetris", why, ua: (req.headers.get("user-agent") || "").slice(0, 120),
    path: new URL(req.url).pathname, ip: (req.headers.get("cf-connecting-ip") || ""),
  }));

  // rewrite to the trap on EVERY path: no redirect hop for them to notice,
  // and /api/* probes get the game instead of JSON forever.
  try {
    const trapUrl = new URL(TRAP, req.url);
    return context.env.ASSETS.fetch(new Request(trapUrl, {
      method: "GET",
      headers: { "user-agent": req.headers.get("user-agent") || "" },
    }));
  } catch (e) {
    return Response.redirect(new URL(TRAP, req.url), 302);
  }
}
