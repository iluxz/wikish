// wikish update log — the real changelog, cursed formatting.
// wikish has existed for one (1) day and already has this log.
const UPDATES = [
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
