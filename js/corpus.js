// wikish corpus — sentence templates + lux lore
// placeholders: {W} = the searched word (lowercase), {Wc} = Capitalized, {N} = number
const CORPUS = {
  // ---------- article types ----------
  types: [
    {
      id: "corporation",
      lead: [
        "{Wc} is an American multinational conglomerate{sub} founded in {Y} in {City}. It specializes in {thing} and has a reputation for {adj} corporate culture. The company currently employs {employees} people and is headquartered in {City2}.",
        "{Wc} is a {adj} global corporation{sub} founded in {Y} by {Founder} in {City}. Built on {thing}, it grew into an empire of {employees} people headquartered in {City2}.",
      ],
      sub: " colloquially known as \"{Nick}\",",
      things: [
        "aggressive vertical integration",
        "bread-based financial instruments",
        "questionable mergers and extremely settled acquisitions",
        "sideways data transfer",
        "mango-powered computing",
        "hostile takeovers of stationary supply stores",
      ],
      adj: [
        "cutthroat",
        "delusional",
        "suspiciously bread-forward",
        "hyper-aggressive",
        "unreasonably optimistic",
        "chaotically governed",
      ],
      sections: ["history", "products", "controversy", "legal", "legacy", "seealso"],
    },
    {
      id: "videogame",
      lead: "{Wc} is a {year}-year-old {genre} developed by {Studio} and published by {Publisher}. Released for {plat}, the game was directed by {Director} and is notable for its {adj} art style and {mech} mechanic. It received {score}/10 from {Mag}.",
      genres: [
        "survival horror metroidvania",
        "cozy roguelike deckbuilder",
        "open-world farming sim",
        "first-person cooking shooter",
        "narrative walking simulator",
        "tower defense dating sim",
      ],
      mechs: [
        "procedurally generated guilt",
        "permadeath but for furniture",
        "inverted gravity on even-numbered Tuesdays",
        "a sanity meter that judges your taste",
        "combo-based tax filing",
        "cooperative backstabbing",
      ],
      plats: [
        "PC",
        "the Cube",
        "a jailbroken graphing calculator",
        "Steam Deck (unofficially)",
        "the void",
        "a laptop that fans",
      ],
      sections: ["development", "gameplay", "reception", "controversy", "legacy", "seealso"],
    },
    {
      id: "person",
      lead: "{Wc} ({pron}) is a {nat} {occ} and {occ2} known for {notable}. Born in {City} in {Y}, {W} rose to prominence after {event} and has since been described by {Mag} as \"{quote}\".",
      occ: ["entrepreneur", "inventor", "philosopher", "competitive eater", "systems architect", "amateur meteorologist"],
      occ2: ["occasional troublemaker", "retired illusionist", "part-time cryptid", "reluctant public speaker"],
      notable: [
        "inventing a language nobody asked for",
        "the controversial {Y} bread incident",
        "pioneering hostile architecture against pigeons",
        "a 14-hour lecture on the dignity of filing cabinets",
        "founding the world's first reverse subscription service",
      ],
      sections: ["earlylife", "career", "controversy", "popular", "seealso"],
    },
    {
      id: "os",
      lead: "{Wc} is a {distro} operating system created by {Founder} in {Y}. Built on the {kernel} kernel, it is known for its {adj} terminal and {feature}. As of {Y2}, it holds {N}% of the desktop market share, all of which are the same person.",
      distros: ["lightweight Linux", "experimental BSD", "hobbyist hobbyist", "hobbyist"],
      adj: ["blazing-fast", "handmade", "deliberately hostile", "transparent", "haunted"],
      features: [
        "package manager that argues with you",
        "window manager powered by pure spite",
        "boot time measured in heartbeats",
        "filesystem that remembers what you did",
        "screensaver with a plot",
      ],
      sections: ["history", "features", "reception", "controversy", "design", "seealso"],
    },
    {
      id: "food",
      lead: "{Wc} is a {kind} foodstuff originating from {City}, {Country}. Traditionally served {serving}, it is a staple of {region} cuisine and was declared {year}-dish of the year by {Mag}. One serving contains approximately {N} calories, {N2} regrets.",
      kinds: ["fermented", "deep-fried", "questionably raw", "crystallized", "compressed", "artisanal"],
      servings: ["at funerals", "on Tuesdays", "upside-down", "at room temperature since 1987", "with a side of existential dread"],
      sections: ["history", "recipe", "safety", "controversy", "seealso"],
    },
    {
      id: "conspiracy",
      originFrom: "Crackpot",
      lead: "{Wc} is a {adj} conspiracy theory alleging that {claim}. First documented in {Y} by {Crackpot}, the theory has {N} adherents worldwide, most of whom post exclusively at 3am.",
      claims: [
        "the moon is a render farm and we are all background processes",
        "bread is a subscription service",
        "every filing cabinet in the world is connected",
        "time zones were invented by Big Clock to sell more clocks",
        "the number 7 does not actually exist",
      ],
      sections: ["history", "evidence", "controversy", "legal", "seealso"],
    },
    {
      id: "sportsclub",
      lead: [
        "{Wc} is a {adj} professional sports club based in {City}, {Country}, founded in {Y} by {Founder}. The team competes in {league} and plays home games at {stadium}. It has won {N} {trophy}, most recently in {Y2}.",
        "{Wc} is the {adj} pride of {City}, a club founded in {Y} that battles in {league} every weekend at {stadium}. Its collection of {N} {trophy} is the envy of {Country}.",
      ],
      leagues: ["the National Loaf League", "the Premier Breadball Division", "the Sideways Conference", "the Mango Invitational", "the Void Regional", "the Tabula Open"],
      stadiums: ["Crumb Park", "the Loafdome", "Sideways Stadium", "Breadbasket Field", "the Mango Bowl (legally distinct)", "Filing Cabinet Arena"],
      trophies: ["championships", "titles", "cups that are not bread baskets", "honors", "reasons the town drinks"],
      adj: ["beloved", "historically loud", "cursed since '97", "slightly rigged", "unreasonably funded"],
      sections: ["history", "controversy", "legal", "seealso"],
    },
    {
      id: "band",
      lead: [
        "{Wc} is a {genre} band formed in {Y} in {City} by {Founder} and {Founder2}. Known for their {adj} sound and the single \"{single}\", the group has released {N} albums and sold {N2} copies worldwide.",
        "{Wc} started as a {genre} project in {Y} and became the {adj} sound of {City}. The hit \"{single}\" spent {N} weeks on the charts before anyone noticed it was four seconds long.",
      ],
      genres: ["bread-rock", "experimental elevator", "sideways jazz", "mango pop", "void ambient", "filing-cabinet techno", "reactor noise"],
      singles: ["The Breadening", "Sideways (feat. Nobody)", "Mango Pipeline", "Please Panic", "Horizontal Logistics", "The Void Called"],
      adj: ["deafening", "aggressively calm", "acoustically questionable", "legendary", "haunted"],
      sections: ["history", "popular", "controversy", "seealso"],
    },
    {
      id: "town",
      lead: [
        "{Wc} is a {adj} town in {Country} with a population of {employees}. Founded in {Y} by {Founder}, it is best known for {landmark} and its annual {festival}. The mayor, {Founder2}, has held office since {Y2}.",
        "{Wc} is home to {employees} people, one {landmark}, and a {festival} that has gotten {adj} every year since {Y}. The town motto is \"{quote}\".",
      ],
      landmarks: ["a bread museum that is just bread", "the world's largest filing cabinet", "a statue of a fax machine", "one (1) mango pipeline", "the original sidewaysloading port"],
      festivals: ["Loaf Festival", "Sideways Days", "The Annual Objection", "Mango Parade", "Please Panic Week"],
      adj: ["quiet", "legally distinct", "slightly on fire", "famously confused", "structurally optimistic"],
      sections: ["history", "etymology", "controversy", "seealso"],
    },
    {
      id: "software",
      originFrom: "Studio",
      lead: [
        "{Wc} is a {adj} piece of software released in {Y} by {Studio}. Written for {plat}, it is known for {feature} and shipping with everything disabled. It holds {N}% of the {market} market.",
        "{Wc} began in {Y} as a {adj} side project and became the {feature} tool that {Country} never asked for. The maintainers defend the {feature} as \"a feature\".",
      ],
      features: ["a package manager that argues with you", "a window manager powered by pure spite", "a filesystem that remembers what you did", "sideways clipboard support", "a boot sound with plot"],
      plats: ["x86_64", "the family computer", "a ThinkPad that remembers", "whatever your cousin compiled", "the void (experimental)"],
      markets: ["operating systems nobody installs twice", "browsers that judge you", "toast-adjacent utilities", "things your cousin compiled"],
      adj: ["lightweight", "deliberately hostile", "handmade", "open-source (legally)", "one commit away from sentience"],
      sections: ["history", "features", "controversy", "seealso"],
    },
    {
      id: "internet",
      lead: [
        "{Wc} is an internet phenomenon that began in {Y} on {platform}. It started when {event} and spread to {employees} people in {N2} hours. {Mag} later called it \"{quote}\".",
        "In {Y}, {platform} user {Crackpot} posted {event}. Within days, {Wc} had {N} followers, {N2} imitators, and one very confused lawyer.",
      ],
      platforms: ["a forum nobody remembers", "a now-deleted post", "the void", "a group chat that got leaked", "3am tumblr", "a wiki that argues with itself"],
      sections: ["history", "popular", "controversy", "seealso"],
    },
    {
      id: "holiday",
      lead: [
        "{Wc} is a {adj} holiday observed annually on {date} in {Country}. It is traditionally marked by {tradition} and commemorates {event}. The day has been {adj} since {Y}.",
        "Every {date}, the people of {City} celebrate {Wc} by {tradition}. Officials insist it is {adj}; historians insist it got out of hand in {Y}.",
      ],
      traditions: ["throwing bread at each other", "a moment of silence for the CEO (missing)", "filing formal objections", "sideways gift exchange", "lighting one (1) mango"],
      sections: ["history", "etymology", "controversy", "seealso"],
    },
    {
      id: "cult",
      lead: [
        "{Wc} is a {adj} secret society founded in {Y} at {University} by {Founder}. Membership is capped at {N} and requires {ritual}. The group officially denies existing; {deny}.",
        "Since {Y}, {Wc} has operated out of {City} with {N} known members. Initiates must {ritual} before learning the truth: {quote}.",
      ],
      rituals: ["sign a form in blood-colored ink", "memorize the entire filing code", "complete a maze without touching a tripwire", "beat the bread boss on hard", "swap their tophat for a lesser one"],
      deny: ["the denial was filed as exhibit A", "the denial itself is a membership requirement", "they denied it twice, which is one more than innocent"],
      sections: ["history", "evidence", "controversy", "seealso"],
    },
    {
      id: "appliance",
      originFrom: "Other",
      lead: [
        "{Wc} is a {adj} household appliance manufactured by {Other} since {Y}. It ships with {feature} and a chassis that {f3desc}. It is found in {N}% of kitchens in {City}.",
        "The {Wc} kitchen appliance debuted in {Y} as a {adj} solution to a problem nobody had. It {f3desc}, and buyers {mood}.",
      ],
      features: ["one (1) mango pipeline", "a display that only shows the weather in Void City", "a slot for sidewaysloading toast", "a panic button", "crumb recovery technology"],
      sections: ["history", "safety", "controversy", "seealso"],
    },
    {
      id: "school",
      lead: [
        "{Wc} is a {adj} educational institution in {City}, {Country}, founded in {Y} by {Founder}. It enrolls {N} students and is known for {mascot} and {event}. The motto reads \"{quote}\".",
        "{Wc} opened its doors in {Y} with {N} students and one {mascot}. It has since become the {adj} school that {Country} warns its other schools about.",
      ],
      mascots: ["a mascot that is just a filing cabinet with googly eyes", "the Bread Knight", "a taxidermied fax machine", "an honor-bound pigeon", "obj, but only in spirit"],
      sections: ["history", "criticism", "controversy", "seealso"],
    },
    {
      id: "transit",
      lead: [
        "{Wc} is a {adj} transit line in {City} that opened in {Y}. It runs {N} stations between {endpoint} and {endpoint2}, and is infamous for {gripe}. Service has been {adj} since day one.",
        "Locals call {Wc} \"{Nick}\". The line connects {endpoint} to {endpoint2} in {N} minutes, {N2} of which are spent {gripe}.",
      ],
      endpoints: ["the void terminus", "Breadsburgh Central", "the mango depot", "Filing District", "Platform 7 (the void's platform)"],
      endpoint2: ["the bread museum stop", "Mango Loop", "Null Street", "the reactor", "Platform 8 (still the void)"],
      gripes: ["delaying with purpose", "arriving exclusively when you stop needing it", "sideways boarding disputes", "the announcements being just static", "one (1) train per lunar cycle"],
      sections: ["history", "safety", "criticism", "seealso"],
    },
  ],

  // ---------- shared section templates ----------
  sections: {
    history: {
      title: "History",
      paras: [
        [
          "{Wc} was founded in {Y} by {Founder}, who reportedly {origin}. The original {origobj} was {origstate}, and the first {N} months of operation were {struggle}.",
          "Early funding of ${N}K came from {backer}, which {backout}.",
          "By {Y2}, {Wc} had {growth}, prompting {Mag} to call it \"{quote}\".",
        ],
        [
          "The origins of {W} trace back to {Y}, when {Founder} {origin}.",
          "The venture almost collapsed in {Y} after {disaster}, but {rescue}.",
          "A {Y} rebranding effort renamed the company {N} times before settling on {Wc}, chosen because, in the words of {Founder}, \"{founderquote}\".",
        ],
        [
          "In {Y2}, {Wc} merged with {Other} to form {Mega}, a {adj} supergroup that {megaout}.",
          "The merger was valued at ${N}K and completed in {N} business days, most of which were holidays.",
          "By {Y3}, {Mega} had {megaend}, and {Wc} resumed operating independently, {mood}.",
        ],
      ],
    },
    products: {
      title: "Products and services",
      paras: [
        [
          "{Wc}'s flagship product is the {Product}, a {prodadj} {prodobj} released in {Y}. It retails at ${N}, or ${N2} with the {Addon} add-on.",
          "The product line also includes the {Product2} and the {Product3}, both of which have been described as \"{prodquote}\".",
          "A {Y} recall affected {N} units, {recallreason}.",
        ],
      ],
    },
    controversy: {
      title: "Controversy",
      paras: [
        [
          "In {Y}, {Wc} became embroiled in controversy when {scandal}.",
          "{Plaintiff} filed suit alleging {claim2}, seeking ${N} in damages. The case {casedest}.",
          "{Wc} issued a statement reading \"{statement}\", which {statementout}.",
        ],
        [
          "A {Y} investigation by {Mag} revealed that {scandal2}.",
          "The report prompted {N} formal complaints and {N2} informal ones, mostly posted as sticky notes.",
          "{Wc} responded by {response}, a move that {respout}.",
        ],
      ],
    },
    reception: {
      title: "Reception",
      paras: [
        [
          "{Wc} received {score}/10 from {Mag}, with the review noting \"{revquote}\".",
          "Metacritic assigned it a score of {N}, based on {N2} critics, {N3} of whom were the same person.",
          "Fan response was {fanres}; a {Y} petition to {petition} gathered {N} signatures.",
        ],
      ],
    },
    development: {
      title: "Development",
      paras: [
        [
          "Development of {Wc} began in {Y} at {Studio}, led by {Director}.",
          "The team of {N} developers {devwork}, with {Director} later recalling \"{devquote}\".",
          "A leaked {Y} build revealed the {cutfeature}, which {cutfate}.",
        ],
      ],
    },
    gameplay: {
      title: "Gameplay",
      paras: [
        [
          "{Wc} is played from a {view} perspective. The player controls {playerobj}, who must {objective} while avoiding {hazard}.",
          "Progression is governed by the {system} system, which {sysdesc}.",
          "A {mode} mode allows {modeDesc}.",
        ],
      ],
    },
    earlylife: {
      title: "Early life and education",
      paras: [
        [
          "{Wc} was born on {date} in {City} to {parents}.",
          "{W} attended {School}, where {schoolevent}.",
          "{W} later studied {subject} at {University}, {uniout}.",
        ],
      ],
    },
    career: {
      title: "Career",
      paras: [
        [
          "{Wc} began their career as a {firstjob} in {Y}, {firstjobout}.",
          "The breakthrough came in {Y} when {breakthrough}.",
          "Since then, {W} has {careerout}, amassing an estimated ${N} and {N2} unresolved emails.",
        ],
      ],
    },
    features: {
      title: "Features",
      paras: [
        [
          "{Wc} ships with {feature1}, {feature2}, and a {feature3} that {f3desc}.",
          "Notably, the {kernel} kernel was patched {N} times during the {Y} release cycle, {patchdesc}.",
          "The default configuration {defaultdesc}, a decision the maintainers {maintainout}.",
        ],
      ],
    },
    evidence: {
      title: "Purported evidence",
      paras: [
        [
          "Proponents cite {evidence1} as proof, along with {evidence2}.",
          "Skeptics note that {debunk}, to which believers respond with {counter}, a counter-argument that {counterout}.",
        ],
      ],
    },
    recipe: {
      title: "Preparation",
      paras: [
        [
          "Traditional preparation of {W} requires {ingredient1}, {ingredient2}, and {ingredient3}.",
          "The mixture is {prepstep} for {N} minutes, then {prepstep2}.",
          "Regional variants {variant}, though purists {purist}.",
        ],
      ],
    },
    legacy: {
      title: "Legacy",
      paras: [
        [
          "{Wc} is widely regarded as {legacydesc}.",
          "Its influence survives in {N} works across {Country}, and {Mag} once devoted an entire issue to {quote}.",
          "In {Y2}, {Founder} was quoted calling {W} \"the one thing we actually got right\".",
        ],
        [
          "Scholars continue to debate whether {Wc} was {legacydesc2}. The debate itself has {N} citations and zero resolutions.",
        ],
      ],
    },
    popular: {
      title: "In popular culture",
      paras: [
        [
          "{Wc} has appeared in {popref}.",
          "A {Y2} tribute by {Studio} drew {N} people, most of whom were there for the {foodjoke}.",
        ],
      ],
    },
    criticism: {
      title: "Criticism",
      paras: [
        [
          "{Mag} published a piece titled \"{critique}\", arguing that {Wc} {critaction}.",
          "{Plaintiff} echoed the sentiment, filing a formal objection that {respout}.",
        ],
      ],
    },
    legal: {
      title: "Legal issues",
      paras: [
        [
          "In {Y2}, {Plaintiff} sued {Wc} over {legalissue}, seeking ${N} in damages. The case {casedest}.",
          "{Wc} settled by {legalend}, a move that {statementout}.",
        ],
      ],
    },
    etymology: {
      title: "Etymology",
      paras: [
        [
          "The name {W} derives from {etym}.",
          "Early records spell it {spelling}, which {spellout}. Linguists {respout}.",
        ],
      ],
    },
    design: {
      title: "Design and features",
      paras: [
        [
          "The design of {Wc} is defined by {designbit}.",
          "Every unit ships with {feature1} and {feature2}; {feature3} was added in {Y2} after {disaster}.",
        ],
      ],
    },
    safety: {
      title: "Safety",
      paras: [
        [
          "Using {Wc} carries {safety}.",
          "After {disaster}, {Other} issued a recall of {N} units, {recallreason} Regulators responded with {response}, which {respout}.",
        ],
      ],
    },
  },

  // ---------- word pools ----------
  founders: [
    "Half a Braincell", "Celsius", "Woya", "Audiobloxxed", "Tecvamp",
    "Bush", "Zum", "Obj", "Jbo", "Glaçir", "Lux", "Evil Lux",
    "xul", "shapey's diary", "The Tophat Clan", "A Guy Named Steve",
    "Nobody (literally)", "Three raccoons in a trenchcoat", "The Board (it was asleep)",
  ],
  companies: [
    "Brain Liquidation Inc.", "Applesoft", "Luxvidia", "Potato Computing",
    "The Bread Foundation", "Nobro Technologies", "Neuron Destruction LLC",
    "Silly Systems", "Jensen With His Huang Out Corp.", "Hello Co",
    "Glaçir Financial", "Sidewaysloading Logistics", "Mango Pipeline Industries",
    "Big Clock", "The Filing Cabinet Syndicate", "Pigeon Displacement Corp",
  ],
  cities: [
    "Tabula Mines, Ontario", "Mochi Springs", "Void City", "Breadsburgh",
    "Cleveland (the timeline where it's good)", "Glaçir", "New Redux",
    "Objectville", "Halfway, Nevada", "The Bunker Under Wisconsin",
    "Pallet Town (legally distinct)", "Rage Falls", "Sideways",
  ],
  countries: ["Canada", "the Netherlands", "Lichtenstein (the loud one)", "Turkey", "a disputed region of the internet"],
  studios: ["Cube Interactive", "Haydee-adjacent Studios", "Tabula Mines Softworks", "Bread Engine Team", "Lux Studios (the lux one)", "Studio Studio", "Mango Works"],
  publishers: ["Applesoft Publishing", "Brain Liquidation Inc. Games", "The Bread Foundation", "Valve (they owed a favor)", "Nobody (self-published)"],
  directors: ["obj", "jbo (in the reactor)", "evil lux", "Half a Braincell", "a mysterious figure known only as 'the bucket'"],
  mags: [
    "PC Gamer", "Famitsu", "Bread Monthly", "The Tabula Times",
    "Journal of Questionable Economics", "Object Weekly", "Nature (the tabloid one)",
    "CPU Monthly", "Mango Enthusiast", "The Filing Cabinet Review",
  ],
  plaintiffs: ["Applesoft", "The Bread Foundation", "a class of confused shareholders", "the state of Nevada", "Pigeons United Local 42", "Big Clock"],
  crackpots: ["Woya", "an anonymous blogger known only as 'truthseeker_1987'", "the Tabula Mines Insiders", "a fax machine that kept sending", "Celsius"],
  nicknames: ["the Big One", "BLC", "that bread company", "the Liquidator", "Object Inc.", "the thing your dad works at"],
  quotes: [
    "a bold strategy, let's see if it pays off",
    "technically legal, spiritually criminal",
    "the breadening continues",
    "it works on my machine",
    "peak vertical integration",
    "an absolute unit of a company",
    "the sideways economy is real",
    "certified classic, unfortunately",
  ],
  disaster: [
    "a server room flooded with lukewarm soup",
    "the entire finance department was replaced by a toaster",
    "someone said the number 7 out loud",
    "the CEO was reported missing (again)",
    "the bread reserves were found to be crumbs",
    "a shipment of mangoes arrived early and gained sentience",
    "the filing cabinet unionized",
  ],

  // ---------- see also / categories / misc ----------
  // ---------- new-section pools ----------
  legacydesc: [
    "the most important thing nobody asked for",
    "a turning point disguised as a mistake",
    "proof that consistency is optional",
    "the reason the filing cabinets unionized",
    "unreasonably influential for something so cursed",
  ],
  legacydesc2: [
    "genius, a breakdown, or both at once",
    "ahead of its time and behind on rent",
    "an accident that kept paying rent",
  ],
  popref: [
    "three sitcoms, one dating show, and a documentary nobody streamed",
    "a background gag in {Wc}'s own merchandise",
    "at least four memes and one official denial",
    "a cutscene in a game that was never announced",
    "the void's group chat, permanently",
  ],
  foodjoke: [
    "free bread (it was not free)",
    "commemorative mangoes",
    "a bread fountain that has been condemned twice",
    "the cheese wheel nobody is allowed to touch",
  ],
  critique: [
    "The {W} Problem: A Thread",
    "Why {Wc} Was a Mistake (We Asked Nobody)",
    "Against {W}",
    "{Wc} and the Death of Common Sense",
  ],
  critaction: [
    "regularly exceeds the legal limit of nonsense",
    "has never once read its own terms of service",
    "operates on vibes and a prayer",
    "cannot pass a self-check without a lawyer present",
  ],
  legalissue: [
    "unauthorized use of the bread aesthetic",
    "copyrighting a color that already existed",
    "sidewaysloading without a license",
    "emotional damages caused by the boot sound",
    "filing an objection against an objection",
  ],
  legalend: [
    "paying everyone in bread futures",
    "hiring the plaintiff's lawyer and doubling the salary",
    "settling out of court for an undisclosed loaf",
    "promising to never do it again (they did it again)",
  ],
  etym: [
    "an old word meaning \"the thing that will not leave\"",
    "a typo in the original charter that nobody corrected",
    "a fax transmission that arrived half-legible",
    "the sound the void makes when it is thinking",
    "a bread brand discontinued in {Y}",
  ],
  spelling: [
    "{W} (archaic)",
    "the original {W}",
    "{W}e",
    "w{W}",
    "{W} (do not spell it like that)",
  ],
  spellout: [
    "confused translators for decades",
    "appears on no official document ever filed",
    "is how the archivists still write it at 3am",
  ],
  designbit: [
    "a chassis held together by confidence and one wercs screw",
    "the industry-first sidewaysloading port",
    "a mango compartment that is not a feature but ships anyway",
    "an interface that makes sense after the third panic",
    "bgr lighting, because rgb was too honest",
  ],
  safety: [
    "moderate risk of filing a formal objection at yourself",
    "a nonzero chance of becoming the CEO's problem",
    "enough side effects to fill a warning label twice",
    "the standard amount of dread",
  ],
  books: [
    "The Breadening: A Memoir — Half a Braincell",
    "Sideways: The Oral History of Nobody — Woya",
    "Please Panic: A Field Guide — The Bread Foundation",
    "Horizontal Logistics for Beginners — Lux",
    "The CEO's Whereabouts (Vol. 12) — Unresolved",
    "Filing Cabinets and Me — a filing clerk",
    "Mango Pipeline: Flow State — Glaçir",
    "Objection! The Autobiography — Applesoft",
  ],
  banners: [
    "This article needs additional citations for verification.",
    "The neutrality of this article is disputed.",
    "This article's factual accuracy is disputed.",
    "This article may be too long to read comfortably.",
    "This article is written from the point of view of the void.",
    "This article relies excessively on vibes.",
  ],

  license: [
    "MIT (but angrier)",
    "GPLv3 (you knew)",
    "proprietary (legally)",
    "bread commons",
    "whatever the EULA says (nobody read it)",
  ],
  power: [
    "one (1) mango",
    "12 reactors",
    "sidewaysloading",
    "pure spite",
    "a wall outlet (respectable)",
    "the void (void warranty voided)",
  ],
  seealso: [
    "Bread", "The Breadening", "Sidewaysloading", "Luxvidia", "Tabula Mines",
    "Brain Liquidation Inc.", "Mango pipeline", "BGR (color space)", "Obj",
    "The number 7 (disambiguation)", "Filing cabinets", "Pigeons",
    "Hostile architecture", "The Tophat Incident", "Woya (disambiguation)",
    "Celsius (weather)", "Jbo (lives in the reactor)", "MochiOS",
    "RAGE (filesystem)", "Please panic", "The CEO's whereabouts",
    "Big Clock", "Nobro", "Evil Lux (disambiguation)",
  ],
  categories: [
    "{W} stubs", "Articles with a vibes-based citation", "Unverified",
    "Pages that argue with the reader", "Everything",
    "Articles too cursed to delete", "Corporate nonsense",
    "Things that exist allegedly", "Articles needing a nap",
    "Hidden categories: definitely real",
    "Articles written at 3am", "Pages that talk back",
  ],
  ipa: [
    "/ˈ{W}.ˈɛks/", "/wɪˈkɪʃ/", "/ˈdʌb.əlˌjuː/", "/ˌkɔːɹ.ˈpoʊ.ɹət/",
    "/ˈbrɛd.ɪt/", "/əˈbʌs.ɪd/", "/ˈsid.weɪz/", "/ˈmæŋ.ɡoʊ/",
    "/nəˈn.səns/", "/ˈoʊ.bɪ.dʒɛkt/",
  ],

  // ---------- fake IPA building blocks (used by article.js fakePron) ----------
  // letters get chunked into phoneme-ish syllables, vowels get swapped per word
  syllables: {
    stress: "ˈ",
    schwa: "ə",
    vowels: {
      a: ["æ", "ɑ"], e: ["ɛ", "e"], i: ["ɪ", "i"],
      o: ["ɒ", "ɔ"], u: ["ʌ", "u"], y: ["ɪ"],
    },
    digraphs: {
      ee: "iː", ea: "ɛ", oo: "uː", ou: "aʊ", ai: "eɪ", ay: "eɪ",
      oa: "əʊ", au: "ɔː", ie: "iː", ue: "uː",
      ch: "tʃ", sh: "ʃ", th: "θ", ph: "f", ng: "ŋ", qu: "kw",
    },
  },

  // ---------- fallback pools ----------
  // keyed by placeholder name — fill() pulls from here when nothing else
  // knows the key, so a raw {brace} can never reach the page.
  // 3-6 options each, lux-lore flavored. no corporate jargon, ever.
  fallbacks: {
    // person lead
    nat: ["Canadian", "American", "Dutch (the loud one)", "tabula-mines-born", "void-touched", "unreasonably calm"],
    event: [
      "inventing sidewaysloading on a dare",
      "the Great Filing Cabinet Incident of {Y}",
      "a fax that would not stop sending",
      "accidentally founding Brain Liquidation Inc.",
      "the Bread Enrichment of {Y}",
    ],
    // videogame lead
    plat: ["the TurboGaz 9000", "PC (it runs, mostly)", "a jailbroken graphing calculator", "the Cube, technically", "whatever Applesoft is shipping this year"],
    // food lead
    region: ["Tabula Mines", "the greater Breadsburgh area", "void-adjacent", "the fictional Midwest", "Sideways"],
    // history
    origin: [
      "was assembling filing cabinets in a garage when it hit them",
      "got the idea during a bread shortage and never recovered",
      "tried to solve a math problem sideways and accidentally made a company",
      "answered a fax from 1987 and things escalated",
      "was dared by jbo and took it way too far",
    ],
    origobj: ["product", "headquarters", "logo", "business plan", "first shipment"],
    origstate: [
      "a prototype held together with tape and optimism",
      "sold to a raccoon for reasons still unclear",
      "lost in the mail until {Y}",
      "technically a drawing on a napkin",
      "functional exactly once",
    ],
    backer: ["The Bread Foundation", "a confused angel investor named Steve", "Brain Liquidation Inc. (they wanted first pick)", "jbo, from inside the reactor", "the Tophat Clan", "a vending machine with a credit line"],
    founderquote: ["we had no plan and honestly that was the plan", "it was that or go back to the filing cabinet", "sideways is a direction too", "i just wanted some bread", "obj told me to"],
    megaout: ["could not agree on a font", "merged again out of confusion", "ran on vibes and one extension cord", "held a single meeting that lasted {N} weeks", "produced exactly one sandwich shop"],
    // products
    Product: ["Omni-Loader 3000", "BreadBox Pro", "Sideways Dock", "MangoPipe Ultra", "Filing Cabinet X"],
    prodadj: ["modular", "sideways-compatible", "bread-enabled", "aggressively beige", "self-inspiring"],
    prodobj: ["desk appliance", "data transfer rig", "financial instrument", "countertop computer", "hostile-takeover kit"],
    Addon: ["Mango Pass", "Extended Warranty (it never expires)", "Sideways Cable", "Top-Hat Adapter"],
    Product2: ["BreadBox Lite", "Omni-Loader Mini", "MangoPipe Portable", "Filing Cabinet X Junior"],
    Product3: ["Sideways Cable Pro", "bread warmer", "CEO Tracker (still beeping)", "extension cord with ambition"],
    prodquote: ["an absolute unit of a product", "it works, technically", "the breadening but as a product", "certified cursed, ships anyway"],
    // controversy
    scandal: [
      "an intern read the terms of service out loud",
      "the CEO was replaced by a screensaver",
      "the second bread reserve turned out to be a lunchbox",
      "a filing cabinet was found to be sentient",
      "the mango pipeline backfired into the lobby",
      "an email chain from {Y} resurfaced",
    ],
    claim2: [
      "the company had been charging for air",
      "the product was three bread recipes in a trenchcoat",
      "the board had never actually met",
      "the whole roadmap was copied from a napkin",
      "the sidewaysloading patent was drawn on a placemat",
    ],
    scandal2: [
      "the accounting department was one guy named Steve",
      "the quality lab was a cardboard box with a sticker",
      "{N}% of shipments were the same mango",
      "the compliance file was written in crayon",
      "the CEO's office has been empty since {Y}",
    ],
    // development
    cutfate: ["was cut when the toaster refused to cooperate", "lived on in a fan patch", "was removed for being too fun", "surfaced years later in a leak"],
    // gameplay
    playerobj: ["a deeply tired delivery driver", "an unpaid intern with a flashlight", "a pigeon with union benefits", "whatever is left of the night shift", "a sentient filing cabinet"],
    objective: ["deliver bread across a hostile city", "escape the reactor before jbo notices", "file exactly {N} forms before dawn", "collect every mango in the level", "reach the exit that keeps moving"],
    hazard: ["the floor, mostly", "an aggressive auto-correct", "patrolling bread golems", "a slowly rising tide of jam", "obj's judgment"],
    system: ["favor", "bread", "sideways", "filing", "panic"],
    mode: ["photo", "hardcore", "bread", "janitor", "turbo"],
    modeDesc: ["you to take screenshots with no UI", "playing with the lights off", "an infinite supply of bread", "jbo to yell at you in real time", "the pigeons to unionize"],
    // early life
    parents: ["two very tired accountants", "a filing clerk and a vending machine", "the Tophat Clan (it's complicated)", "a family of competitive faxers", "nobody, technically — the records were lost"],
    School: ["Tabula Mines Public School", "Void City Technical", "the Bunker Under Wisconsin Academy", "Breadsburgh High", "a homeschool run by a fax machine"],
    schoolevent: ["they were caught teaching classes sideways", "they started a club that only filed things", "they reorganized the entire cafeteria by color", "they got banned from the computer lab twice", "they once corrected the teacher about the number 7"],
    subject: ["applied bread science", "horizontal logistics", "theoretical filing", "mango hydraulics", "hostile architecture"],
    University: ["the University of Sideways", "Tabula Mines Polytechnic", "Objectville State", "Glaçir Institute of Technology", "Breadsburgh Community College"],
    uniout: ["graduated top of a class of one", "dropped out to answer a fax", "was asked to leave after the filing incident", "majored in chaos, minored in bread", "never technically enrolled"],
    // career
    firstjob: ["filing clerk", "mango inspector", "bread sampler", "night-shift fax operator", "junior sideways engineer"],
    // features
    feature1: ["a package manager that argues with you", "a window manager powered by pure spite", "an included desktop pet", "a boot sequence longer than most movies"],
    feature2: ["a built-in bread dispenser", "a screensaver with a plot", "a filing cabinet that follows you", "an alarm that sounds like jbo"],
    feature3: ["filesystem that remembers what you did", "widget that only shows Void City weather", "assistant that judges your dotfiles", "theme engine with one (1) theme"],
    // catch-all for future template typos — only fires when a key is truly
    // unknown, so a raw {brace} still can never reach the page
    misc: ["a bread-related development", "something involving filing cabinets", "obj, probably", "sideways, somehow", "the usual mango incident", "jbo's fault"],
  },

  // ---------- fillers ----------
  months: ["January", "March", "May", "September", "November"],
  dates: ["March 14", "July 4", "October 31", "February 29", "a Tuesday the 13th"],
  things: ["filing cabinets", "bread futures", "mango derivatives", "hostile takeovers", "sideways protocols"],
  backout: ["vanished under mysterious circumstances", "was spent entirely on a sign", "was returned, unopened, in 1997", "turned out to be Monopoly money"],
  struggle: ["marked by existential dread and mild catering issues", "mostly fine, all things considered", "an unbroken string of Tuesdays"],
  growth: ["quadrupled its bread reserves", "gone viral for all the wrong reasons", "acquired three competitors and one sandwich shop"],
  rescue: ["a mysterious investment from an unnamed fax machine saved the day", "the intern found the missing decimal point", "a bread surplus arrived at the last second"],
  megaend: ["spun off into seven smaller, equally confused entities", "was dissolved during a particularly long lunch", "collapsed the moment someone read the contract aloud"],
  mood: ["cautiously breaded", "quietly furious", "somehow profitable"],
  recallreason: ["after reports of {W} catching fire while being looked at", "due to a labeling error that read 'do not eat' on an edible product"],
  casedest: ["was settled out of court for an undisclosed amount of bread", "ended in a mistrial when the judge started laughing", "is still ongoing in the court of public opinion"],
  statement: ["We take this very seriously and have formed a committee to form a committee", "It was Tuesday, we all make mistakes", "The bread is fine. The bread has always been fine"],
  statementout: ["did not calm anyone", "raised twelve more questions", "was immediately screenshotted"],
  response: ["firing the committee that was forming a committee", "launching a rebrand to a slightly different shade of beige", "sending a strongly worded fax"],
  respout: ["backfired spectacularly", "was received with polite confusion", "became a meme within the hour"],
  fanres: ["mixed, with strong opinions on both sides of the keyboard", "overwhelmingly positive, possibly by bots", "tepid but persistent"],
  petition: ["add a second bread reserve", "un-release the patch", "let the pigeons unionize"],
  revquote: ["a bold experiment in {thing0}", "exactly what it says on the tin, and that's the problem", "the most game of all time", "beautiful, broken, and breaded"],
  devwork: ["worked in a windowless room above a bakery", "iterated for {N} years on a prototype made of cardboard", "ported the engine twice after coffee-related incidents"],
  devquote: ["we knew we had something when the toaster caught fire", "the bug became the feature and we just leaned in", "it shipped when we got tired"],
  cutfeature: ["cut content backlog", "infinite bread glitch", "working sense of shame", "multiplayer mode"],
  view: ["third-person", "top-down", "over-the-shoulder", "haunted first-person"],
  sysdesc: ["rewards exploration and punishes confidence", "remembers every mistake you've ever made", "is just a spreadsheet with ambition"],
  firstjobout: ["before being asked to leave politely", "during the great filing incident", "while secretly moonlighting as a fax machine"],
  breakthrough: ["they invented the sideways file transfer", "a bread shortage created an unexpected market", "the algorithm guessed right exactly once"],
  careerout: ["served on {N} boards and {N2} committees that do not exist", "authored the definitive book on the subject, then disowned it", "retired, unretired, and retired again"],
  f3desc: ["refuses to work on even-numbered days", "has strong opinions about fonts", "only displays the weather in Void City"],
  patchdesc: ["each one fixing a bug introduced by the last", "including one that made the boot sound louder"],
  defaultdesc: ["ships with everything disabled", "assumes you know what you're doing (you do not)"],
  maintainout: ["defend as 'a feature'", "apologize for annually", "have stopped answering emails about"],
  evidence1: ["a blurry photograph of a filing cabinet", "the same three numbers written on a napkin", "a fax from 1987"],
  evidence2: ["the fact that nobody can prove it wrong", "an uncomfortable number of coincidences", "the moon (circumstantially)"],
  debunk: ["the theory ignores basic arithmetic and several forms of cheese", "no one involved has read the manual", "the napkin was a grocery list"],
  counter: ["'that's exactly what they want you to think'", "a 40-slide presentation set to ambient music", "simply repeating the theory louder"],
  counterout: ["ends the conversation immediately", "has never once worked", "is somehow persuasive at 3am"],
  ingredient1: ["three cups of flour", "one (1) mango", "the good bread", "a filing clerk's tears"],
  ingredient2: ["a pinch of spite", "two eggs, aggressively", "baking soda (the negotiator)"],
  ingredient3: ["the secret ingredient", "whatever's in the back", "exactly one (1) regret"],
  prepstep: ["left to ferment", "argued with", "compressed sideways"],
  prepstep2: ["served cold, like the news", "plated dramatically", "handed to the CEO, who is missing"],
  variant: ["differ wildly by region, with the north preferring it upside-down", "all claim to be the original, none are", "exist mainly to start arguments"],
  purist: ["insist on the {Y} method and will not be moved", "have written strongly worded letters about it"],
  nick: ["the Big One"],
};
