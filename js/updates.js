// wikish update log — the real changelog, cursed formatting.
// wikish has existed for one (1) day and already has this log.
const UPDATES = [
  {
    v: "3.8",
    date: "2026-12-21",
    title: "filter v2 (it knows anime skin now)",
    items: [
      "skin filter upgraded to two detectors: classic human-skin RGB rule + a warm 'flesh' hue cluster that catches pale / anime / white-ish skin the first rule slept through",
      "server and client run the exact same math (smoke asserts both exist)",
      "honest limit, printed in the code too: green/blue/gray game characters and uncolored line art are NOT catchable by color math — a nude alien is pixel-identical to a blue wall. that needs a real classifier, not heuristics",
    ],
  },
  {
    v: "3.7",
    date: "2026-12-21",
    title: "skin filter + user lookup",
    items: [
      "porn filter on custom pfps: skin-tone ratio check client-side AND server-side — the server decodes the PNG itself (DecompressionStream, zero deps), so posting straight to /api/avatar can't skip it",
      "uploads switched webp → PNG on purpose: the server needs a decodable format to actually look at the pixels",
      "user lookup: footer link → live directory of every account (with pfps), filter box, click to inspect. unregistered names still open their generated page",
      "search understands User:foo now — the wiki way to look someone up",
      "brilliant preset reworked: cyan background, two white exclamation marks. the chess.com way",
    ],
  },
  {
    v: "3.6",
    date: "2026-12-21",
    title: "profile pictures",
    items: [
      "change your pfp from the account panel:13 preset faces (the cube, tophat, horse, globe, brilliant, void, skull, spark, terminal, jr, glitch, bread, classic letter) + custom upload",
      "custom images shrink to128px (webp, png fallback) before they travel — stored server-side, same face on github pages / githack / pages.dev",
      "horse and bread presets got real photos (lux's picks — a horse nose and an actual loaf), squished to128px webp like everything else",
      "pfps now render on talk page signatures and user pages, plus the account button and panel",
      "CORS fixed: authorization header was missing from preflight — cross-host token POSTs (talk + avatar) from github.io could never have worked",
    ],
  },
  {
    v: "3.5",
    date: "2026-12-21",
    title: "beta purge",
    items: [
      "ALL accounts, sessions, talk messages and lockouts wiped from the server — only stat counters survive (metrics aren't personal data)",
      "new Backend.me(): every load asks the server if your session still exists; a purged session kills the local login too, so every browser meets the gate again",
      "verified live: stale sessions get vaporized on load with a 'beta purge' toast",
      "user:lux was freed for its rightful owner",
    ],
  },
  {
    v: "3.4",
    date: "2026-12-21",
    title: "real security",
    items: [
      "passwords upgraded to PBKDF2-SHA256 with100k iterations (native WebCrypto, zero deps); legacy accounts upgrade themselves on next login",
      "login lockout:5 wrong attempts → escalating warnings →15-minute cooldown per name",
      "talk identity comes from the SESSION now — typing someone else's name does nothing (claimed IMPOSTOR, stored hardenDemo)",
      "posting requires a valid token; reading stays open to everyone",
    ],
  },
  {
    v: "3.3",
    date: "2026-12-21",
    title: "the polite door + real accounts",
    items: [
      "login gate on every load when signed out: frosted-glass popup, very polite, unlocks the whole encyclopedia",
      "real sign up vs log in: unique names server-side — 'that name is taken — impersonation is a feature request we denied'",
      "talk pages lost their generated preset threads — community messages only now",
      "double-send bug fixed (client timestamp travels with the message)",
    ],
  },
  {
    v: "3.2",
    date: "2026-12-21",
    title: "presets + it declares itself real",
    items: [
      "9 hand-written real-info presets: objbox, haydee, horse (with actual video evidence), wikish, wikipedia, chatgpt, opencode, opencode jr, edith — plus Brilliant (!! chess, GothamChess evidence)",
      "the wikish page glazes itself, then glitches out with WIKI ×500",
      "official status: 'A real wiki (professionally speaking)'",
      "aliases: chat gpt, cube, wiki → the right preset",
    ],
  },
  {
    v: "3.1",
    date: "2026-12-21",
    title: "banners, gifs, and a horse",
    items: [
      "display banners with real brands (Jet2, BMW, KFC...) —35% of ad slots are now billboards",
      "corpus makes gifs: deterministic animated SVGs,6 styles (no gif files were harmed)",
      "yt-dlp'd a horse: 'Horse playing string' by GdPlayer, embedded with audio in the horse preset",
      "domain pages inherited the article arsenal: talk, history, watchlist, ads, figures, own favicon",
    ],
  },
  {
    v: "3.0",
    date: "2026-12-20",
    title: "goes cloud (but keeps its github feet)",
    items: [
      "dual hosting: github pages (static, always works) + cloudflare pages (real backend, free tier)",
      "real talk pages: community messages stored in KV, your posts sync to the cloud when it's listening",
      "real statistics: the cloud counters are actual numbers now — the fabricated ones stay for flavor",
      "cross-device login: the server remembers your name and your FIRST password (any password still works, just not any different one)",
      "platform row in statistics tells you which wikish you're standing in",
      "site probes /api/health on load; no backend = silent fallback to localStorage, zero regression",
    ],
  },
  {
    v: "2.0",
    date: "2026-12-20",
    title: "domain lookup",
    items: [
      "new 'domain' tab next to article: cursed WHOIS for any domain",
      "DNS records table — MX routes to a fax machine, CNAME is your mother",
      "smart search routing: type obj.void into search, get the registry record",
      "?d= deep links, shareable cursed registry records",
      "domains are deterministic: bread.com always lies the same way",
    ],
  },
  {
    v: "1.9",
    date: "2026-12-20",
    title: "the tab knows what you read",
    items: [
      "favicon is now the article's own infobox logo (search FNAF, get the F shield)",
      "logo background removed for favicon mode — floating emblems, no stickers",
      "brand favicon: the green W mark, finally killing the favicon 404s",
    ],
  },
  {
    v: "1.8",
    date: "2026-12-20",
    title: "emergency shutdown",
    items: [
      "bottom-left emergency button: stops kerfuffle AND restarts it",
      "no admin passcode required — anyone can smash it",
      "only exists on tuesdays. the void was talked out of that restriction elsewhere but not here",
    ],
  },
  {
    v: "1.7",
    date: "2026-12-20",
    title: "trip mode",
    items: [
      "the whole page melts: SVG turbulence warp that breathes on its own",
      "chromatic RGB-split text ghosts, breathing zoom, hypno spiral background",
      "hue veil with mix-blend-mode drifts colors across the page",
      "choppiness is a feature. we checked. it stays",
    ],
  },
  {
    v: "1.6",
    date: "2026-12-20",
    title: "kerfuffle mode",
    items: [
      "admin panel: type 'admin: please panic' into search (wrong passcodes logged forever)",
      "garbled words (lookalike unicode + mixed case), rainbow everything, emoji artillery",
      "ungated after the void admitted tuesday-only was a mistake",
      "every knob since then cranked to maximum:40-emoji detonations,0.9s hue cycles, tab strobes",
    ],
  },
  {
    v: "1.5",
    date: "2026-12-20",
    title: "the five-pack",
    items: [
      "talk pages: generated arguments about YOUR article's actual facts",
      "edit tab: real textarea, local saves attributed to your login name",
      "user pages: click any talk signature",
      "article of the day: date-seeded, same cursed article for everyone",
      "click the pronunciation to hear it spoken (badly, on purpose)",
      "infobox photo: procedural canvas snapshot per article type",
    ],
  },
  {
    v: "1.4",
    date: "2026-12-20",
    title: "one origin per article",
    items: [
      "originFrom: appliance manufacturer = founder = infobox, no more second names",
      "the lichenstein incident: founded by Celsius, manufactured by Bread Foundation (fixed)",
    ],
  },
  {
    v: "1.3",
    date: "2026-12-20",
    title: "sentence-level variety",
    items: [
      "every type got4+ lead templates with different structures (tabloid, one-liner, since-style)",
      "every section got2-5 paragraph shapes — history has5",
      "kernel promoted to a fact so the os and features section agree",
    ],
  },
  {
    v: "1.2",
    date: "2026-12-20",
    title: "the info upgrade",
    items: [
      "type-specific infobox rows: bands show Members/Label, transit shows Termini/Ridership",
      "wikipedia furniture: maintenance banners, disambiguation hatnotes, series navboxes, stubs",
      "further reading that nobody will read",
    ],
  },
  {
    v: "1.1",
    date: "2026-12-20",
    title: "the memory fix",
    items: [
      "facts registry: every entity picked once — lead/history/infobox can no longer contradict",
      "monotonic timeline: founded < rise < fate (1952 → 1962 → 1974)",
      "+10 article types (sports club, band, town, software, internet, holiday, secret society, appliance, school, transit)",
      "logo rework:6 styles drawing the article's initial (old version printed the prng seed digit, lmao)",
    ],
  },
  {
    v: "1.0",
    date: "2026-12-20",
    title: "cursed login",
    items: [
      "any password works and we both know it",
      "your name becomes the article byline",
      "remember me is decorative. we remembered anyway",
    ],
  },
  {
    v: "0.1",
    date: "2026-12-20",
    title: "it begins",
    items: [
      "seeded fake-wiki generator: same word = same cursed article, forever",
      "6 article types, facts-less and proud of it",
      "pushed to github pages within hours. what could go wrong",
    ],
  },
];
