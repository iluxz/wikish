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
        "Best known for {thing}, {Wc} has operated out of {City2} since {Y}. It employs {employees} people, not one of whom has read the mission statement.",
        "Founded in {Y} by {Founder}, {Wc} spent its first decade doing {thing} before pivoting hard into {thing}. Today it is the {adj} face of {Nick}.",
        "Nobody can name what {Wc} actually does, but {employees} people work there and {Founder} sleeps fine at night. Founded in {Y} in {City}, it remains {adj} about the whole thing.",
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
      lead: [
        "{Wc} is a {year}-year-old {genre} developed by {Studio} and published by {Publisher}. Released for {plat}, the game was directed by {Director} and is notable for its {adj} art style and {mech} mechanic. It received {score}/10 from {Mag}.",
        "Nobody finished {Wc}, but everybody has an opinion about it. {Mag} gave it {score}/10; the speedrunning community gave it {N} hours and one (1) broken controller.",
        "{Wc} is the {adj} {genre} {Director} will not stop talking about at parties. It runs on {plat} and crashes on everything else.",
        "Shipped in {Y2} for {plat}, {Wc} pairs the {mech} mechanic with an {adj} soundtrack and a {score}/10 that {Mag} still defends.",
        "If you died {N} times in {Wc}, that is a you problem — {Mag} called it \"{quote}\" and the community called it {mech}.",
      ],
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
      lead: [
        "{Wc} ({pron}) is a {nat} {occ} and {occ2} known for {notable}. Born in {City} in {Y}, {W} rose to prominence after {event} and has since been described by {Mag} as \"{quote}\".",
        "Before {Wc} was a household name, {W} was a {occ} from {City} who {firstjobout}. Everything since {Y} has been {adj} escalation.",
        "{Wc}, {nat} {occ} and {occ2}, is best known for {notable}. {Mag} once put {W} on the cover with the headline \"{quote}\".",
        "Some know {Wc} as a {occ}; others know {W} as the person behind {notable}. Both are technically correct, which is the worst kind of correct.",
        "There are {N} articles about {Wc} and this is the {adj} one. The subject declined to comment, which {Mag} called \"{quote}\".",
      ],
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
      lead: [
        "{Wc} is a {distro} operating system created by {Founder} in {Y}. Built on the {kernel} kernel, it is known for its {adj} terminal and {feature}. As of {Y2}, it holds {N}% of the desktop market share, all of which are the same person.",
        "{Wc} is the {distro} system you install once and then argue about online. Created by {Founder} in {Y}, it ships with {feature} and {adj} defaults.",
        "Created in {Y} by {Founder}, {Wc} runs on the {kernel} kernel and {N} grudges. It is {adj}, it is {feature}, and it is absolutely not for everyone.",
        "If you have ever rebuilt your machine at 2am for fun, you have used {Wc}. The {distro} OS holds {N}% of the {Country} desktop market and {N2}% of the therapy bills.",
        "Install {Wc} if you enjoy {feature} and arguing with strangers. Created in {Y} by {Founder}, it has {N} users — all of them the same {Country} person.",
      ],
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
      lead: [
        "{Wc} is a {kind} foodstuff originating from {City}, {Country}. Traditionally served {serving}, it is a staple of {region} cuisine and was declared {year}-dish of the year by {Mag}. One serving contains approximately {N} calories, {N2} regrets.",
        "Legend says {Wc} was invented in {Y} by {Founder} during {disaster}. What began as an accident is now {region}'s most {adj} export, sold in {N} countries and one (1) disputed region.",
        "{City} did not invent {Wc} — but {City} did popularize it, mostly by accident. The dish holds the {year} record for {adj} servings consumed in a single sitting.",
        "Ask ten people how to make {Wc} and you will get {N} recipes, {N2} arguments, and one {adj} kitchen that {disaster}.",
        "Somewhere in {City}, {Founder} looked at {ingredient1} and said \"{quote}\". {Wc} was born, {region} wept, {Mag} celebrated.",
      ],
      kinds: ["fermented", "deep-fried", "questionably raw", "crystallized", "compressed", "artisanal"],
      servings: ["at funerals", "on Tuesdays", "upside-down", "at room temperature since 1987", "with a side of existential dread"],
      sections: ["history", "recipe", "safety", "controversy", "seealso"],
    },
    {
      id: "conspiracy",
      originFrom: "Crackpot",
      lead: [
        "{Wc} is a {adj} conspiracy theory alleging that {claim}. First documented in {Y} by {Crackpot}, the theory has {N} adherents worldwide, most of whom post exclusively at 3am.",
        "According to {N} {adj} forums, {Wc} proves that {claim}. {Crackpot} has been saying so since {Y} and has the {N} bookmarks to prove it.",
        "The truth about {Wc} is out there — mostly posted at 3am by {Crackpot}. {Mag} calls it {adj}; believers call {Mag} part of the cover-up.",
        "You have not truly researched {Wc} until you have {N} tabs open and a formal objection filed. {Crackpot} started it in {Y} with one post and zero chill.",
        "The theory began in {Y} after {event}. It has {N} believers and {N2} skeptics, a ratio {Mag} calls \"{quote}\".",
      ],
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
      id: "song",
      lead: [
        "{Wc} is a {year} {genre} single by {artist}, released via {Publisher} in {Y}. It runs {N3} minutes, peaked at number {N3} on the {Mag} chart, and is best known for the line \"{lyric}\".",
        "Nobody agrees on what {Wc} really sounds like, but {artist} insists it is {genre} and {Mag} insists it is \"{quote}\". Released in {Y} via {Publisher}, it has {N} streams and {N2} formal complaints.",
        "{Wc} began as a {genre} demo in {Y} and became {artist}'s {adj} hit. The chorus — \"{lyric}\" — has been sung {N} times at karaoke, mostly against people's will.",
        "Part anthem, part {disaster}: {Wc} is the {genre} single {artist} swears they will never perform again. They have performed it {N} times since saying that.",
      ],
      artists: ["Glaçir", "Funk1d (post-disappearance)", "The Bread Ensemble", "Woya", "OBJ & the Void", "C00LK1DD (acoustic)", "Mango Pipeline", "Sideways Stan", "The Filing Cabinet Choir", "jbo in the reactor", "Half a Braincell Solo Project"],
      genres: ["breadwave", "sideways funk", "mango core", "void ambient", "filing techno", "reactor rock", "tophat trap", "panic disco"],
      sections: ["history", "lyrics", "reception", "controversy", "legacy", "seealso"],
    },
    {
      id: "sportsclub",
      lead: [
        "{Wc} is a {adj} professional sports club based in {City}, {Country}, founded in {Y} by {Founder}. The team competes in {league} and plays home games at {stadium}. It has won {N} {trophy}, most recently in {Y2}.",
        "{Wc} is the {adj} pride of {City}, a club founded in {Y} that battles in {league} every weekend at {stadium}. Its collection of {N} {trophy} is the envy of {Country}.",
        "{Wc} plays in {league} and calls {stadium} home. Since {Y2} the club has collected {N} {trophy}, and the fans have collected {N2} reasons to complain anyway.",
        "Every {Country} child grows up watching {Wc} lose in {league}. The {adj} club from {City} has not changed its tactics since {Y}, and nobody wants them to.",
        "{Wc} has never won anything, but the {stadium} crowd shows up {adj} every {league} game anyway. Founded in {Y} by {Founder} — the statue is still being debated.",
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
        "Formed in {Y} in {City}, {Wc} is the {adj} band behind \"{single}\" — played at {N} weddings and {N2} regretted decisions. Their sound is {genre} with the volume set to {adj}.",
        "Ask anyone about {Wc} and they mention {single} first, the {adj} live shows second, and the {Y} studio incident nobody is allowed to discuss.",
        "Critics describe {Wc} as {genre} with {adj} energy. The band's {N}-hour concert in {Y2} is {legacydesc}.",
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
        "{Wc} has {employees} residents, one {landmark}, and a {festival} that has been {adj} since {Y}. The mayor, {Founder2}, runs things from a {adj} office above the bank.",
        "Welcome to {Wc}, {Country}: population {employees}, patience {N}. Founded in {Y} by {Founder}, the town has been {adj} about it ever since. Local landmark: {landmark}.",
        "{Wc} has one traffic light, a {landmark}, and {employees} people who all know each other's {adj} business. Founded in {Y}; the {festival} handles the rest.",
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
        "{Wc} is the {adj} tool that {feature} — and yes, it does that too. Released in {Y} by {Studio}, it runs on {plat} and judges {N}% of {Country}'s machines.",
        "If your {market} crashes, {Wc} was probably involved. The {Y} release introduced {feature} and removed {N} bugs, {N2} of which were features.",
        "{Wc} does exactly one thing: {feature}. It does that thing to {N} users' expense, runs on {plat}, and every regulation about it has {respout}.",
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
        "Nobody planned {Wc}. It started in {Y} on {platform}, got {employees} people invested, and never explained itself. {Mag} called it \"{quote}\"; {Crackpot} called it Tuesday.",
        "{Wc} peaked in {Y}, survived {N} news cycles, and is now {employees} people's entire personality. Historians still argue about its origins, badly.",
        "{Wc} was born in {Y}, peaked in {N2} hours, and now {employees} people use it as a personality. {Crackpot} takes credit; {Mag} takes notes.",
      ],
      platforms: ["a forum nobody remembers", "a now-deleted post", "the void", "a group chat that got leaked", "3am tumblr", "a wiki that argues with itself"],
      sections: ["history", "popular", "controversy", "seealso"],
    },
    {
      id: "holiday",
      lead: [
        "{Wc} is a {adj} holiday observed annually on {date} in {Country}. It is traditionally marked by {tradition} and commemorates {event}. The day has been {adj} since {Y}.",
        "Every {date}, the people of {City} celebrate {Wc} by {tradition}. Officials insist it is {adj}; historians insist it got out of hand in {Y}.",
        "On {date}, {Country} observes {Wc} by {tradition}. The tradition dates to {Y} and has been {adj} ever since — officials blame {Founder}, historians blame {disaster}.",
        "{Wc} is that rare holiday: {adj}, {Country}-wide, and impossible to opt out of. Since {Y} the observance has included {tradition} and one very formal objection.",
        "On {date}, {Country} observes {Wc} by {tradition} and pretends it has always been this way. Records from {Y} are unclear, mostly because {disaster}.",
      ],
      traditions: ["throwing bread at each other", "a moment of silence for the CEO (missing)", "filing formal objections", "sideways gift exchange", "lighting one (1) mango"],
      sections: ["history", "etymology", "controversy", "seealso"],
    },
    {
      id: "cult",
      lead: [
        "{Wc} is a {adj} secret society founded in {Y} at {University} by {Founder}. Membership is capped at {N} and requires {ritual}. The group officially denies existing; {deny}.",
        "Since {Y}, {Wc} has operated out of {City} with {N} known members. Initiates must {ritual} before learning the truth: {quote}.",
        "Nobody joins {Wc} on purpose. The {adj} society recruits from {University} alumni, requires {ritual}, and has {N} members who all insist it has {N2} members.",
        "{Wc} keeps {N} known chapters, one {City} safehouse, and a {adj} reputation the local chamber of commerce would rather not discuss. Founded in {Y}; {deny}.",
        "{Wc} meets in {City}, requires {ritual}, and denies everything. Membership: {N} confirmed, {N2} rumored, {N3} definitely a raccoon in a trenchcoat.",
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
        "The {Wc} has been {adj} since {Y}. Manufactured by {Other}, it features {feature} and a warranty that expires the moment you need it.",
        "Every {City} kitchen has one {Wc}, working or not. {Other} has shipped {N} units since {Y} and recalled {N2} of them per quarter, {mood}.",
        "The {Wc} won {N} awards nobody asked for. Manufactured by {Other} since {Y}, it {f3desc} and {mood} — simultaneously.",
      ],
      features: ["one (1) mango pipeline", "a display that only shows the weather in Void City", "a slot for sidewaysloading toast", "a panic button", "crumb recovery technology"],
      sections: ["history", "safety", "controversy", "seealso"],
    },
    {
      id: "school",
      lead: [
        "{Wc} is a {adj} educational institution in {City}, {Country}, founded in {Y} by {Founder}. It enrolls {N} students and is known for {mascot} and {event}. The motto reads \"{quote}\".",
        "{Wc} opened its doors in {Y} with {N} students and one {mascot}. It has since become the {adj} school that {Country} warns its other schools about.",
        "{Wc} admits {employees} students, employs {Founder} as its most {adj} faculty member, and its mascot — {mascot} — has never won a game. Founded in {Y} in {City}.",
        "Parents send their kids to {Wc} for the {adj} reputation; the kids stay for {event}. The {Y} motto, \"{quote}\", still hangs in the hallway, crooked.",
        "{Wc} ranks in the top {N} schools in {Country}, a list with {N2} entries. Founded in {Y} by {Founder}; the {mascot} mascot has seen things.",
      ],
      mascots: ["a mascot that is just a filing cabinet with googly eyes", "the Bread Knight", "a taxidermied fax machine", "an honor-bound pigeon", "obj, but only in spirit"],
      sections: ["history", "criticism", "controversy", "seealso"],
    },
    {
      id: "transit",
      lead: [
        "{Wc} is a {adj} transit line in {City} that opened in {Y}. It runs {N} stations between {endpoint} and {endpoint2}, and is infamous for {gripe}. Service has been {adj} since day one.",
        "Locals call {Wc} \"{Nick}\". The line connects {endpoint} to {endpoint2} in {N} minutes, {N2} of which are spent {gripe}.",
        "{Wc} moves {employees} people a day between {endpoint} and {endpoint2}. It opened in {Y}, it is {adj}, and it is late — those are the three facts every rider knows.",
        "Board {Wc} at {endpoint}, get off at {endpoint2}, and spend the ride {gripe}. The line has {N} cars, {N2} delay stories, and one {adj} record nobody is proud of.",
        "{Wc} is {adj}, it is late, and it is the only reason {employees} people {gripe} before 9am. Opened in {Y}, still {adj} about it.",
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
        [
          "Before the name stuck, {Wc} was called {N} things, all of them {adj}. The {Y} rebrand fixed the name and absolutely nothing else.",
          "The first months of operation were {struggle}, and {disaster} was considered a normal part of the week.",
          "By {Y2} the company had {growth}, and {Mag} ran a cover story titled \"{quote}\".",
        ],
        [
          "{Founder} started {Wc} in {Y} with ${N}K, a {adj} business plan, and {backer} who {backout}.",
          "A {disaster} in {Y2} nearly ended it, but {rescue}.",
          "The survivors reassembled in {City2}, {mood}, and never spoke of the {origobj} again.",
        ],
        [
          "By {Y2} the {City} office had {N} employees, {N2} plants, and one {adj} coffee machine that {disaster}.",
          "The {Y} annual report was {struggle}; the {Y2} report was a napkin.",
          "Investors described the trajectory as \"{quote}\" and stopped returning calls.",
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
        [
          "The {Product2}, unveiled in {Y2}, was described by {Mag} as \"{prodquote}\".",
          "Sales peaked at ${N}K before {disaster} interrupted production for {N2} months.",
          "Today the lineup is the {Product}, the {Product3}, and one {Addon} nobody has ever unboxed.",
        ],
        [
          "Each {Wc} unit ships with {feature1} and {feature2} as standard; {feature3} costs extra and argues about it.",
          "The {Y} refresh came and went; by then {Wc} had {growth} anyway.",
          "A premium tier, the {Product} Deluxe, exists mainly so {Wc} can say it has a {Product} Deluxe.",
        ],
        [
          "The {Product3} remains the best-selling {Wc} unit of all time, mostly because the {Product} was recalled.",
          "Bundling the {Addon} with the {Product2} raised ${N}K and {N} eyebrows.",
          "Every SKU shares one label: \"{prodquote}\".",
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
        [
          "The {Y} scandal broke when {scandal2} reached the {City} offices. {Plaintiff} called it \"{claim2}\"; {Wc} called it Tuesday.",
          "Leaked memos show {Wc} knew about {scandal} for {N} months before {Mag} published \"{critique}\".",
          "The resulting {N}-day news cycle ended with {Wc} issuing {response} and {Plaintiff} filing again.",
        ],
        [
          "Insiders describe the {Y} fallout as {disaster} with better lawyers.",
          "{Plaintiff} demanded ${N} in damages and an apology on letterhead; {Wc} delivered the letterhead.",
          "The whole affair {casedest}, and everyone involved {respout}.",
        ],
        [
          "A {Y2} class-action by {Plaintiff} {casedest} after {N} months of testimony about {disaster}.",
          "{Wc} responded with \"{statement}\", which {statementout} — and then {response}, which {respout}.",
          "The {Mag} exposé ended with {N} corrections, {N2} of which corrected the corrections.",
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
        [
          "Reviewers agreed on exactly one thing: {Wc} exists. Beyond that, {Mag} said \"{revquote}\" and {N} outlets said the opposite.",
          "User scores settled at {N} out of 10 — {N2} points of which came from {Founder} reviewing it on three separate accounts.",
          "The {Y2} retrospective titled it \"{quote}\", a take that aged like {foodjoke}.",
        ],
        [
          "Critics scored it {score}/10; players scored it {N} hours of their lives and one broken save file.",
          "Print editions ran the review under the headline \"{critique}\", which {statementout}.",
          "By {Y3} the consensus had softened to {legacydesc}, mostly because everyone forgot what they were angry about.",
        ],
        [
          "Word of mouth was {fanres}; {Mag} ran a follow-up titled \"{critique}\" that {respout}.",
          "The {Y2} remaster scored {score}/10 and drew {N} petitions to leave it alone.",
          "Merch outsold the thing itself {N} to {N2}, a ratio nobody has explained.",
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
        [
          "{Studio} began {Wc} in {Y} with {N} developers, one {City} office, and {disaster} as a documented risk.",
          "Scope crept: {cutfeature} was cut, {feature2} was added, and {Director} stopped returning calls after {N} months.",
          "The {Y2} beta let {N} players in; {N2} of them never left.",
        ],
        [
          "Development moved to {City2} in {Y2}, where the team {devwork} until the {disaster} forced a rewrite.",
          "{Director} described the process as \"{devquote}\", which {Mag} printed without comment.",
          "The final {N} months were {struggle}; the launch day was {mood}.",
        ],
        [
          "{disaster} happened during the {Y} demo, but {Director} called it \"{devquote}\".",
          "Tools were rewritten {N} times, {N2} of them in a language nobody on the team knew.",
          "QA found {N} bugs, {N2} of which were declared features while the team was {mood}.",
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
        [
          "Each run of {Wc} starts the same: {playerobj}, a clear {objective}, and {hazard} waiting around the first corner.",
          "Combat resolves through the {system} system, which {sysdesc} and never explains itself.",
          "A {mode} mode allows {modeDesc}, if you dare.",
        ],
        [
          "Between runs, {Wc} offers {feature1} and a {feature2} that {f3desc}.",
          "Difficulty options range from {adj} to {adj} — the labels change, the suffering does not.",
          "Secret levels unlock after {N} hours of {hazard}, at which point {modeDesc}.",
        ],
        [
          "Difficulty scales from {adj} to {adj}; the tutorial is {hazard} with a smile.",
          "Players report the {system} system {sysdesc} — after {N} hours, of course.",
          "A {mode} mode exists for {modeDesc}. It solves nothing.",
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
        [
          "{Wc} grew up in {City}, the {adj} child of {parents}. Neighbors recall {event} well before graduation.",
          "Teachers at {School} remember {W} as the student who {firstjobout} — twice, on purpose.",
        ],
        [
          "{Wc} left {City} with {parents}' blessing and one {adj} suitcase.",
          "Admission to {University} came after {schoolevent} and a {N}-page application about {subject}.",
          "Graduation happened in {Y2} — technically, and only technically.",
        ],
        [
          "{Wc} spent {Y} in {City}, where {parents} ran a household of {adj} chaos.",
          "Report cards from {School} list {schoolevent} and one incident involving {event}.",
          "The {subject} phase ended at {University}, {uniout}.",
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
        [
          "Before the fame, {Wc} {firstjobout} — a {firstjob} era that historians {respout} about.",
          "The {Y2} pivot came when {breakthrough}; {Mag} called it \"{quote}\".",
          "Today {W} {careerout}, mostly from {City2}.",
        ],
        [
          "{Wc}'s career spans {N} decades and {N2} industries, most of them {adj}.",
          "Retirement was announced in {Y2} and un-announced {N} days later.",
          "Current projects: one {adj} podcast that {disaster} and a memoir nobody has read.",
        ],
        [
          "The {firstjob} years were {firstjobout}; {Mag} later called the whole arc \"{quote}\".",
          "{breakthrough} changed the trajectory, and {N} people still claim credit.",
          "Between {Y} and {Y2}, {W} {careerout} — the emails are still unresolved.",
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
        [
          "Under the hood, {Wc} ships {feature1}, {feature2}, and {feature3} behind a flag labeled \"experimental\".",
          "The {Y2} rewrite replaced {N} modules; {N2} of them were the old modules wearing new names.",
          "Keyboard shortcuts exist for everything except the thing you actually need.",
        ],
        [
          "Documentation for {Wc} is {N} pages long, {N2} of which are warnings.",
          "The kernel integration was patched {N} times, {patchdesc}.",
          "Support is offered via {response} and a community forum that {respout}.",
        ],
        [
          "The {Y2} release added {feature1} and broke {feature2}; users {respout}.",
          "Under the hood: {kernel} kernel, {N} patches, and a changelog that {disaster}.",
          "Config files ship with {defaultdesc}; the maintainers {maintainout}.",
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
        [
          "The strongest evidence for {Wc} is {evidence1} — photographed, enhanced, and re-enhanced until it proved nothing.",
          "A {Y} thread on the void compiled {N} sightings; {N2} of them were {evidence2} reposted.",
          "Believers answer {debunk} with {counter}, which {counterout}.",
        ],
        [
          "{Crackpot}'s dossier on {Wc} runs {N} pages and cites {evidence1} exactly once.",
          "Independent verification has been promised since {Y2} and remains {legacydesc}.",
          "The theory's only prediction came true {N2} times, to the delight of {Crackpot} and nobody else.",
        ],
        [
          "The {Y} dossier cites {evidence1} {N} times and {evidence2} exactly once.",
          "{Crackpot} livestreamed the investigation; {N} watched, {N2} laughed, {N3} took notes.",
          "The theory's Wikipedia page has been edited {N} times today. This is the evidence now.",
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
        [
          "Modern preparation skips the ceremony: {ingredient1} goes in, {prepstep} for {N} minutes, then {prepstep2}.",
          "Microwave variants exist and {variant}, which purists {purist}.",
          "The official {Mag} test kitchen rated the process \"{quote}\".",
        ],
        [
          "Serving size is {N} portions, {N2} of which are regrets — see also {safety}.",
          "Leftovers {variant} and reheat best after {N} days in {City} humidity.",
          "The recipe card, filed under {W} in the {City} archive, ends with one instruction: {prepstep2}.",
        ],
        [
          "Grandmother's method: {ingredient1}, {ingredient2}, and silence.",
          "The {Mag} test kitchen {prepstep} for {N} minutes before {prepstep2}.",
          "Serving suggestion: {variant}; ignore it, everyone does.",
        ],
      ],
    },
    lyrics: {
      title: "Lyrics",
      paras: [
        [
          "The most-quoted passage goes: \u201c{lyric}\u201d — a line so {adj} that {Mag} reprinted it in full and then apologized.",
          "The bridge introduces a second thought, \u201c{lyric2}\u201d, which {respout} at every live show.",
          "Singalongs of \u201c{lyric}\u201d have been documented at {N} events, {N2} of them funerals.",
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
        [
          "Competitors responded by {response}, which {respout}. {Wc} did not comment; {Wc} never comments.",
          "In {Y3}, {Mag} ranked it among the {N} most {adj} things {Country} produced — a list that {disaster}.",
        ],
        [
          "Every retrospective since {Y2} reaches the same conclusion: {legacydesc2}.",
          "Film school courses assign {Wc} as a {disaster}-adjacent case study.",
          "{Founder} has not commented since {Y3}, which {Mag} calls \"{quote}\".",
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
        [
          "A {Y3} episode of a show nobody remembers featured {Wc} for {N2} seconds; the wiki page for that episode is longer than this one.",
          "Merchandise exists — {N} designs, all of them {adj}, none of them sold legally.",
        ],
        [
          "Musicians have sampled {Wc} {N} times; the {Y2} remix by {Studio} {respout}.",
          "Fan theories about {Wc} outnumber official statements {N} to {N2}, a ratio {Mag} called \"{quote}\".",
        ],
        [
          "The {Y2} crossover with {Studio} introduced {Wc} to {N} people; {N2} of them {respout} immediately.",
          "A fan wiki exists; it is {N} pages longer than this one and {N2} pages wrong.",
          "Halloween costumes of {Wc} peaked at {N} in {Y3}, then {disaster}.",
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
        [
          "The {Y} open letter, signed by {N} experts, argued that {Wc} {critaction}. {Wc} responded with {response}.",
          "{Mag} followed up with \"{critique}\", prompting another {N} formal complaints and one apology from nobody.",
        ],
        [
          "Defenders counter that {Wc} is no worse than {Other}, which {critaction} first.",
          "The backlash reached {City} officials, who responded by {response}, which {respout}.",
        ],
        [
          "The {Y} open letter collected {N} signatures; {N2} were the same person.",
          "{Plaintiff} called the piece \"{critique}\"; {Wc} called it \"{quote}\", which {statementout}.",
          "After the {disaster} coverage, {Mag} apologized to {Wc} and then to {City}.",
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
        [
          "A {Y2} class action by {Plaintiff} over {legalissue} drew {N} co-plaintiffs, {N2} of whom were pigeons.",
          "Court documents list {Wc}'s defense as \"{statement}\", which {statementout}.",
          "Testimony lasted {N} hours and {casedest}.",
        ],
        [
          "The suit's final tally: ${N} in damages, {N2} appeals, and one {adj} courtroom sketch that {disaster}.",
          "Regulators got involved in {Y3}, {response} — a move that {respout}.",
        ],
        [
          "Depositions ran {N} days; {N2} were about bread.",
          "The {Y3} appeal {casedest} after {N} hours; the court transcript {disaster}.",
          "{Wc} now settles everything with {legalend}, a policy the lawyers {maintainout}.",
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
        [
          "The earliest known use dates to {Y}, when a clerk {origin} — and spelled it {spelling}.",
          "Etymologists are still arguing over whether {W} shares a root with {Other}; {Crackpot} has a theory about it.",
        ],
        [
          "The {City} archive lists {W} under {spelling}, which {spellout}.",
          "{Mag} has printed the name {N} times and {spellout} every time.",
          "Official documents prefer {spelling}; unofficial ones prefer chaos.",
        ],
        [
          "The {City} dialect still says {spelling}; the {Country} standard does not.",
          "Trademark filings for the name number {N}, all rejected for {legalissue}.",
          "Children learn it at {School} from a chalkboard that {disaster}.",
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
        [
          "Every {Wc} unit is assembled in {City2} by {N} people and one {adj} machine that {f3desc}.",
          "The {Y2} revision added {feature1} and removed the {feature2} everyone actually used.",
        ],
        [
          "Dimensions are {N} by {N2} units; color options are {adj} and also {adj}.",
          "Patent filings for {Wc} number {N}, including {designbit} — all granted, none enforced.",
        ],
        [
          "The {Y} original used {feature1}; the {Y2} redesign kept the {adj} silhouette and {disaster}.",
          "Ergonomics studies found the {Wc} \"{designbit}\" — the study {respout}.",
          "Color options: {adj}, {adj}, and one {disaster} prototype.",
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
        [
          "Warnings on the {Wc} label include {safety}; the {Y2} revision added {safety}.",
          "In {N2} documented incidents, {disaster} was traced directly back to {Wc}.",
        ],
        [
          "Regulators require a {adj} notice on every unit; {Other} ships it as a {feature3} instead.",
          "The {Y2} safety review {casedest} after {N} hours, and the report itself {disaster}.",
        ],
        [
          "The manual's only illustration is a {adj} triangle and a shrug.",
          "After {N} incidents, {Other} added {feature2} and a strongly worded warning.",
          "Certification bodies responded by {response}; the certificate itself {disaster}.",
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
    "C00LK1DD", "the Mango that gained sentience",
    "an unpaid intern with a dream", "Obj's evil twin", "Woya (post-sandwich)",
    "HELLK1DD", "Lil' C00LK1DD", "the stolen command panel", "Deathbringer (impersonated)",
  ],
  companies: [
    "Brain Liquidation Inc.", "Applesoft", "Luxvidia", "Potato Computing",
    "The Bread Foundation", "Nobro Technologies", "Neuron Destruction LLC",
    "Silly Systems", "Jensen With His Huang Out Corp.", "Hello Co",
    "Glaçir Financial", "Sidewaysloading Logistics", "Mango Pipeline Industries",
    "Big Clock", "The Filing Cabinet Syndicate", "Pigeon Displacement Corp",
    "Breadbox Industries", "Horizontal Logistics GmbH", "Panicking Corp",
    "Tabula Mines Extraction Co", "Wicosoft", "The Bread Union (LLC)",
    "Funk1d Records (defunct)", "Deathbringer Industries", "The Admin Panel (stolen)",
    "Hell Spin Logistics",
  ],
  cities: [
    "Tabula Mines, Ontario", "Mochi Springs", "Void City", "Breadsburgh",
    "Cleveland (the timeline where it's good)", "Glaçir", "New Redux",
    "Objectville", "Halfway, Nevada", "The Bunker Under Wisconsin",
    "Pallet Town (legally distinct)", "Rage Falls", "Sideways",
    "Cool Kid's Terminal (stolen)", "The Chapter6 Dimension", "Funk1d's Last Known Address",
  ],
  countries: ["Canada", "the Netherlands", "Lichtenstein (the loud one)", "Turkey", "a disputed region of the internet", "Tumore (hard mode)", "the chapter 6 dimension"],
  studios: ["Cube Interactive", "Haydee-adjacent Studios", "Tabula Mines Softworks", "Bread Engine Team", "Lux Studios (the lux one)", "Studio Studio", "Mango Works", "Bucket Entertainment (uncredited)", "Hell Spin Games"],
  publishers: ["Applesoft Publishing", "Brain Liquidation Inc. Games", "The Bread Foundation", "Valve (they owed a favor)", "Nobody (self-published)"],
  directors: ["obj", "jbo (in the reactor)", "evil lux", "Half a Braincell", "a mysterious figure known only as 'the bucket'", "HELLK1DD (uncredited)", "the stolen command panel"],
  mags: [
    "PC Gamer", "Famitsu", "Bread Monthly", "The Tabula Times",
    "Journal of Questionable Economics", "Object Weekly", "Nature (the tabloid one)",
    "CPU Monthly", "Mango Enthusiast", "The Filing Cabinet Review",
    "The Object Daily", "Bread Enthusiast Weekly", "Journal of Sideways Studies", "Mango Monthly",
    "Cool Kid Quarterly", "The Devil's Advocate (Tumore edition)", "Admin Panel Insider",
  ],
  plaintiffs: ["Applesoft", "The Bread Foundation", "a class of confused shareholders", "the state of Nevada", "Pigeons United Local 42", "Big Clock"],
  crackpots: ["Woya", "an anonymous blogger known only as 'truthseeker_1987'", "the Tabula Mines Insiders", "a fax machine that kept sending", "Celsius", "C00LK1DD (posting from the admin panel)", "HELLK1DD (posting from hell)"],
  nicknames: ["the Big One", "BLC", "that bread company", "the Liquidator", "Object Inc.", "the thing your dad works at", "the loaf that won't leave", "big sideways energy", "the shareholders' mistake", "thing #4", "the cool kid (self-appointed)", "the one with the panel", "little hell", "the impersonator"],
  quotes: [
    "a bold strategy, let's see if it pays off",
    "technically legal, spiritually criminal",
    "the breadening continues",
    "it works on my machine",
    "peak vertical integration",
    "an absolute unit of a company",
    "the sideways economy is real",
    "certified classic, unfortunately",
    "sideways at best, forward at worst",
    "it technically works, which is worse",
    "a masterclass in doing too much",
    "the breadening was just the beginning",
    "guaranteed to contain at least one idea",
    "somebody's passion project, and it shows",
    "wanna be cool like me?",
    "HELL TO ALL!!!! (corporate-approved version)",
    "statedit: everything, including this quote",
    "we do not discuss the right arm",
    "10 deadbolts and counting",
  ],
  disaster: [
    "a server room flooded with lukewarm soup",
    "the entire finance department was replaced by a toaster",
    "someone said the number 7 out loud",
    "the CEO was reported missing (again)",
    "the bread reserves were found to be crumbs",
    "a shipment of mangoes arrived early and gained sentience",
    "the filing cabinet unionized",
    "the wifi was replaced with a loaf",
    "someone read the terms of service out loud",
    "the roadmap was written on a napkin that got toasted",
    "a mango gained administrative access",
    "the backup turned out to also be the production",
    "the admin panel was stolen (again)",
    "someone statedit their own stats by ×5",
    "the right arm got bigger again",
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

  // ---------- song lyrics (quoted inside the Music section) ----------
  lyric: [
    "eat the rich, but bake them first",
    "sideways till the wheels fall off",
    "i left my heart in the filing cabinet",
    "bread in the club and we are rising",
    "404 not found (in love)",
    "the moon's a render farm and baby we're the processes",
    "slow down, you're already late",
    "i texted the void, it read it, it left me on seen",
    "hold the line, the bread is proofing",
    "my sleep schedule is a horror genre",
    "we're all just NPCs in someone's bad save file",
    "drop it like the framerate on a mango pipeline",
  ],
  lyric2: [
    "i came, i saw, i made it worse",
    "hold the door (it's a bread door)",
    "if you can read this you're too close to the bass",
    "the CEO is missing and the stock is up",
    "whispered 'please panic' into the void, it said 'already did'",
    "got that sideways loading, no down no up",
    "counting sheep made of filing cabinets",
    "every day i wake up and choose horizontal logistics",
  ],

  adbrands: [
    { brand: "Jet2holidays", slogan: "Nothing beats a Jet2 holiday", bg: "#e30613", fg: "#ffcc00", tag: "BOOK NOW, BABY" },
    { brand: "BMW", slogan: "Sheer driving pleasure", bg: "#1c69d4", fg: "#ffffff", tag: "on a wiki about bread" },
    { brand: "Specsavers", slogan: "Should've gone to Specsavers", bg: "#00a651", fg: "#ffffff", tag: "you can't read this ad either" },
    { brand: "KFC", slogan: "Finger lickin' good", bg: "#e4002b", fg: "#ffffff", tag: "eat the rich (fried)" },
    { brand: "Nike", slogan: "Just do it", bg: "#111111", fg: "#ffffff", tag: "but first, an article about filing cabinets" },
    { brand: "Lego", slogan: "Play on", bg: "#d01012", fg: "#ffe600", tag: "everything is fine" },
    { brand: "McDonald's", slogan: "I'm lovin' it", bg: "#ffbc0d", fg: "#27251f", tag: "ba da ba ba baaa" },
    { brand: "The Void", slogan: "We have always been advertising", bg: "#0d0d0d", fg: "#39ff14", tag: "you looked at the ad. the ad looked back" },
  ],

  // ---------- mashup leads ({A}/{B} are the two halves of "x + y") ----------
  mashleads: [
    "{Wc} is the unholy fusion of {A} and {B} — a {adj} {thing} that nobody asked for and nobody can stop.",
    "Scientists spliced {A} with {B} and got {Wc}. The lab burned down; the {thing} survived. It has been {adj} ever since.",
    "{A} met {B} in {Y} at a {City} conference. {Wc} is what {disaster} looked like afterward, and it is {adj} about it.",
    "Part {A}, part {B}, entirely {Wc}: a {adj} hybrid with {employees} documented sightings and one very confused {Mag} review.",
  ],

  // ---------- sponsored ads (article in-flow) ----------
  ads: [
    "Sponsored — Brain Liquidation Inc.: your bread portfolio is up0%. (it is not.)",
    "Sponsored — Luxvidia h1000z: costs the GDP of France, runs GTA6 at30fps anyway.",
    "Sponsored — Mango Pipeline Industries: sidewaysload your toast today.",
    "Sponsored — Nobro Technologies: are you a bro? (unfortunately, yes.)",
    "Sponsored — Hello Co: we are not hi co. never were.",
    "Sponsored — Potato Computing: computing, but potato.",
    "Sponsored — the void: stop looking at this ad. it sees you.",
    "Sponsored — Breadbox Industries: boxes for bread, bread for boxes.",
    "Sponsored — Panicking Corp: we have always been panicking.",
  ],

  // ---------- personality quiz: which wikish article are you ----------
  quiz: [
    {
      q: "Your build fails at3am. You:",
      a: ["blame the void", "read the error message once, cry", "delete everything and start over", "statedit your own patience ×5"],
    },
    {
      q: "Pick a bread:",
      a: ["the good bread", "a loaf with documented history", "bread (as a concept)", "a mango (wrong, but confident)"],
    },
    {
      q: "The alarm trips. You:",
      a: ["run", "negotiate with the bots", "become the alarm", "blame jbo"],
    },
    {
      q: "Choose a filing cabinet:",
      a: ["the unionized one", "one that remembers what you did", "the void's cabinet", "three raccoons in a trenchcoat"],
    },
    {
      q: "Success is:",
      a: ["the breadening", "all tests green", "sideways", "HELL TO ALL!!!!"],
    },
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
    "Undo wars", "Talk pages", "The Mango That Gained Sentience", "Horizontal Logistics",
    "Breadbox", "Panicking (disambiguation)", "The number 8 (does not exist)", "Obj's evil twin",
    "C00LK1DD", "HELLK1DD", "Lil' C00LK1DD", "Funk1d (disappeared)",
    "Exec (command panel, stolen)", "The TBB Chapter 6 dimension", "Statedit (feature)",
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
