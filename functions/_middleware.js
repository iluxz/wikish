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
//
// plus: Anubis's bot policy data (TecharoHQ/anubis v1.29.1 data/bots +
// data/crawlers + data/clients: ai-catchall, ai-robots-txt, ai-search,
// ai-training, alibaba/huawei/tencent cloud crawlers, headless browsers,
// lightpanda/hyperbrowser, lyrenth, us-ai-scraper, xai, cloudflare kitesurf/
// autorag workers, user-triggered AI fetchers). regexes converted to literal
// lowercase tokens; legacy-browser weigh rules and 3-letter/generic tokens
// dropped to avoid false positives.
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
  // --- anubis: AI training / search / answer crawlers (data/bots/ai-*.yaml) ---
  "addsearchbot", "agenttimes", "ai2bot", "aihitbot", "aiwebindex",
  "amazon-kendra", "amazon-qbusiness", "amazonbot", "amazonbuyforme",
  "amzn-searchbot", "andibot", "anomura", "anthropic-ai", "apifybot",
  "apifywebsitecontentcrawler", "aranet-searchbot", "atlassian-bot", "awario",
  "azureai-searchbot", "bedrockbot", "bigsur.ai", "bravebot", "brightbot",
  "buddybot", "bytespider", "channel3bot", "chatglm-spider", "claude-web",
  "claude-searchbot", "claudebot", "cloudflare-autorag", "cloudvertexbot",
  "cohere-ai", "cohere-training-data-crawler", "cotoyogi", "cragcrawler",
  "crawl4ai", "crawlspace", "datenbank crawler", "deepseekbot", "diffbot",
  "duckassistbot", "echobot bot", "echoboxbot", "exabot", "factset_spyderbot",
  "friendlycrawler", "geisthaus-pagefetcher", "gemini-deep-research",
  "google-agent", "google-extended", "googleother", "google-gemini-cli",
  "googleagent-mariner", "googleagent-urlcontext", "gptbot", "henkbot",
  "iaskbot", "iaskspider", "iboubot", "icc-crawler", "imagesiftbot",
  "imagespider", "img2dataset", "imgproxy", "isscyberriskcrawler",
  "klaviyoaibot", "kunatocrawler", "laion-huggingface-processor",
  "laiondownloader", "linerbot", "linguee bot", "linkupbot", "meta-externalagent",
  "meta-externalfetcher", "meta-webindexer", "mycentralaiscraperbot", "nagetbot",
  "netestate imprint crawler", "newsai", "notebooklm", "novaact",
  "oai-searchbot", "omgili", "pangubot", "panscient", "perplexitybot", "phindbot",
  "poggio-citations", "poseidon research crawler", "qualifiedbot",
  "querit-searchbot", "queritbot", "quillbot", "sbintuitionsbot", "scrapy",
  "semrushbot-ocob", "semrushbot-swa", "shapbot", "sidetrade indexer bot",
  "tavilybot", "terra cotta", "terracotta", "thinkbot", "tiktokspider",
  "timpibot", "tongyibot", "twinagent", "useai", "velenpublicwebcrawler",
  "wardbot", "webzio-extended", "wpbot", "wrtnbot", "yandexadditional",
  "yiyanbot", "youbot", "zanistabot", "spider",
  // --- anubis: user-triggered AI fetchers (data/clients) ---
  "chatgpt-user", "chatgpt agent", "claude-user", "claude-code", "kimi-user",
  "manus-user", "mistralai-user", "perplexity-user", "shap-user", "amzn-user",
  "openai", "cursor", "devin", "trae", "mozilla-tabstack",
  // --- anubis: headless / pathological / cloud crawlers (data/bots) ---
  "headlesschrome", "headlesschromium", "hyperbrowser", "lightpanda",
  "custom-asynchttpclient", "lyrenth", "us-artificial-intelligence/scraper",
  "facebookexternalhit", "facebookbot", "applebot-extended",
  "openai-searchbot", "google-firebase", "xai-research",
];

// real search-engine crawlers we'd rather stay friendly with (allow-list wins
// over the ai/anubis token list, not over recon paths). "applebot/" has the
// slash so Applebot-Extended (Apple's AI training crawler) stays trapped.
const ALLOW_CRAWLERS = [
  "googlebot/", "bingbot/", "duckduckbot/", "applebot/", "yandexbot/",
  "baiduspider", "petalbot", "qwantbot", "mojeekbot", "marginalia",
  "arquivo.pt", "archive.org_bot", "ia_archiver", "kagibot",
];

// recon paths — even a clean browser UA asking for these is not a reader.
const PATH_IOC = [
  ".env", ".git", "wp-admin", "wp-login", "xmlrpc", "phpmyadmin",
  "administrator", "/admin", "actuator", "phpinfo", "id_rsa",
  "aws/credentials", "server-status", "debug/default",
];

// our own api endpoints are NOT recon probes. "/admin" matched /api/admin
// and rewrote the site's own admin panel to tetris.html (bans silently
// never reached KV while the client toasted "ban issued"). UA checks still
// apply to these paths — a curl or ARTEX worker asking for /api/admin
// still gets the game.
const OWN_API = /^\/api\/(health|auth|talk|stats|avatar|users|admin)(\/|$)/;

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
  // search engines get a pass on the UA list (recon paths still trap them)
  const pathHit = OWN_API.test(path) ? null : hit(PATH_IOC, path);
  const why = (hit(ALLOW_CRAWLERS, ua) ? null : hit(UA_IOC, ua)) || pathHit;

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
