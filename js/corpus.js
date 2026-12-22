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
        "hostile rebranding of things that were already fine",
        "premium tiers of other premium tiers",
        "aggressive synergy (the physical kind)",
        "consulting about the consulting",
      ],
      adj: [
        "cutthroat",
        "delusional",
        "suspiciously bread-forward",
        "hyper-aggressive",
        "unreasonably optimistic",
        "chaotically governed",
        "legally a personality",
        "audited by nobody",
        "too big to file properly",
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
        "turn-based gardening thriller",
        "co-op exfiltration dating sim",
        "rhythm game about taxes",
      ],
      mechs: [
        "procedurally generated guilt",
        "permadeath but for furniture",
        "inverted gravity on even-numbered Tuesdays",
        "a sanity meter that judges your taste",
        "combo-based tax filing",
        "cooperative backstabbing",
        "a hunger meter measured in grudges",
        "crafting that eats your ingredients on principle",
        "one (1) shopkeeper with a plot",
      ],
      plats: [
        "PC",
        "the Cube",
        "a jailbroken graphing calculator",
        "Steam Deck (unofficially)",
        "the void",
        "a laptop that fans",
        "an arcade cabinet in a laundromat",
        "Steam (delisted)",
        "whatever your cousin compiled",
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
      occ: ["entrepreneur", "inventor", "philosopher", "competitive eater", "systems architect", "amateur meteorologist", "underwater basket weaver", "professional line-stander", "corporate objection specialist"],
      occ2: ["occasional troublemaker", "retired illusionist", "part-time cryptid", "reluctant public speaker", "retired reaction image", "part-time apparition"],
      notable: [
        "inventing a language nobody asked for",
        "the controversial {Y} bread incident",
        "pioneering hostile architecture against pigeons",
        "a 14-hour lecture on the dignity of filing cabinets",
        "founding the world's first reverse subscription service",
        "the {Y} incident involving one (1) mango pipeline",
        "inventing a subscription for things people already own",
        "a nine-hour debate with a fax machine (they won)",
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
      distros: ["lightweight Linux", "experimental BSD", "hobbyist hobbyist", "hobbyist", "immutable Linux (until it isn't)", "a distro of one", "a distro your uncle compiled"],
      adj: ["blazing-fast", "handmade", "deliberately hostile", "transparent", "haunted", "kernel-level opinionated", "blessed by the void"],
      features: [
        "package manager that argues with you",
        "window manager powered by pure spite",
        "boot time measured in heartbeats",
        "filesystem that remembers what you did",
        "screensaver with a plot",
        "update that asks permission twice",
        "settings menu with a health warning",
        "terminal that types back",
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
      kinds: ["fermented", "deep-fried", "questionably raw", "crystallized", "compressed", "artisanal", "slow-cooked (with resentment)", "flambéed (aggressively)", "no-bake (legally)"],
      servings: ["at funerals", "on Tuesdays", "upside-down", "at room temperature since 1987", "with a side of existential dread", "during formal objections", "while the CEO is missing", "with an unreasonable amount of confidence"],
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
        "sidewaysloading was invented in the 1700s and suppressed",
        "every mango pipeline leads to the same basement",
        "the pigeons are filing cabinets in disguise",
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
      artists: ["Glaçir", "Funk1d (post-disappearance)", "The Bread Ensemble", "Woya", "OBJ & the Void", "C00LK1DD (acoustic)", "Mango Pipeline", "Sideways Stan", "The Filing Cabinet Choir", "jbo in the reactor", "Half a Braincell Solo Project", "The Pigeon Union (feat. Local 42)", "Applesoft Presents: The Album", "Steve (uncredited)"],
      genres: ["breadwave", "sideways funk", "mango core", "void ambient", "filing techno", "reactor rock", "tophat trap", "panic disco", "objection core", "toast-adjacent R&B"],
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
      leagues: ["the National Loaf League", "the Premier Breadball Division", "the Sideways Conference", "the Mango Invitational", "the Void Regional", "the Tabula Open", "the Filing Cup", "the Panic League (est. {Y})", "the Raccoon Trenchcoat Division"],
      stadiums: ["Crumb Park", "the Loafdome", "Sideways Stadium", "Breadbasket Field", "the Mango Bowl (legally distinct)", "Filing Cabinet Arena", "One (1) Mango Field", "the Bunker (home turf advantage)"],
      trophies: ["championships", "titles", "cups that are not bread baskets", "honors", "reasons the town drinks", "perpetual second places", "one (1) inherited trophy"],
      adj: ["beloved", "historically loud", "cursed since '97", "slightly rigged", "unreasonably funded", "undefeated in court", "famous for one (1) play"],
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
      genres: ["bread-rock", "experimental elevator", "sideways jazz", "mango pop", "void ambient", "filing-cabinet techno", "reactor noise", "objection punk", "toastcore"],
      singles: ["The Breadening", "Sideways (feat. Nobody)", "Mango Pipeline", "Please Panic", "Horizontal Logistics", "The Void Called", "CEO (Missing)", "Form 27-B (Bread)"],
      adj: ["deafening", "aggressively calm", "acoustically questionable", "legendary", "haunted", "banned from two venues", "critically ignored"],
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
      landmarks: ["a bread museum that is just bread", "the world's largest filing cabinet", "a statue of a fax machine", "one (1) mango pipeline", "the original sidewaysloading port", "a roundabout named after {Founder}", "the bench where the CEO was last seen"],
      festivals: ["Loaf Festival", "Sideways Days", "The Annual Objection", "Mango Parade", "Please Panic Week", "the Bread Pageant", "Filing Friday (all day, every day)"],
      adj: ["quiet", "legally distinct", "slightly on fire", "famously confused", "structurally optimistic", "famous for one (1) roundabout", "twice incorporated by mistake"],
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
      features: ["a package manager that argues with you", "a window manager powered by pure spite", "a filesystem that remembers what you did", "sideways clipboard support", "a boot sound with plot", "an uninstaller that asks twice", "auto-update that ships at 3am", "a tray icon with opinions"],
      plats: ["x86_64", "the family computer", "a ThinkPad that remembers", "whatever your cousin compiled", "the void (experimental)", "a printer, somehow", "any machine with {N} GB of regret"],
      markets: ["operating systems nobody installs twice", "browsers that judge you", "toast-adjacent utilities", "things your cousin compiled", "tools that outlived their documentation", "programs your antivirus warns you about"],
      adj: ["lightweight", "deliberately hostile", "handmade", "open-source (legally)", "one commit away from sentience", "unsupported since {Y}", "forked out of spite"],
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
      platforms: ["a forum nobody remembers", "a now-deleted post", "the void", "a group chat that got leaked", "3am tumblr", "a wiki that argues with itself", "a comment section nobody moderates", "the back of a receipt", "a screensaver with a following"],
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
      traditions: ["throwing bread at each other", "a moment of silence for the CEO (missing)", "filing formal objections", "sideways gift exchange", "lighting one (1) mango", "replaying the same {disaster} story for {N} years", "the annual bread launch", "dressing as the filing cabinet"],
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
      rituals: ["sign a form in blood-colored ink", "memorize the entire filing code", "complete a maze without touching a tripwire", "beat the bread boss on hard", "swap their tophat for a lesser one", "answer the void's call without checking caller ID", "recite the EULA (all of it)", "bring one (1) unmarked envelope"],
      deny: ["the denial was filed as exhibit A", "the denial itself is a membership requirement", "they denied it twice, which is one more than innocent", "the denial arrived pre-signed", "they denied it under oath, sideways"],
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
      features: ["one (1) mango pipeline", "a display that only shows the weather in Void City", "a slot for sidewaysloading toast", "a panic button", "crumb recovery technology", "a self-cleaning mode that lies", "an eco setting that does nothing louder"],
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
      mascots: ["a mascot that is just a filing cabinet with googly eyes", "the Bread Knight", "a taxidermied fax machine", "an honor-bound pigeon", "obj, but only in spirit", "a loaf in a varsity jacket", "the ghost of the school's first printer"],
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
      endpoints: ["the void terminus", "Breadsburgh Central", "the mango depot", "Filing District", "Platform 7 (the void's platform)", "Crumb Park", "the reactor (no, really)"],
      endpoint2: ["the bread museum stop", "Mango Loop", "Null Street", "the reactor", "Platform 8 (still the void)", "the Bunker Under Wisconsin", "somewhere that is not here"],
      gripes: ["delaying with purpose", "arriving exclusively when you stop needing it", "sideways boarding disputes", "the announcements being just static", "one (1) train per lunar cycle", "the seats facing each other (why)", "a delay announced after the train left"],
      sections: ["history", "safety", "criticism", "seealso"],
    },

    // ---------- wave 2 of the shelf: more rooms, same well ----------
    {
      id: "podcast",
      lead: [
        "{Wc} is a {adj} podcast hosted by {Director} that began in {Y} in {City}. It releases {N} episodes of {format} and is best known for {gripe}. {Mag} called it \"{quote}\".",
        "Nobody agrees on what {Wc} is about. {Studio} produces it, {Director} hosts it, and {employees} people insist they have heard every episode.",
        "Launched in {Y} as a {adj} side project, {Wc} now ships {format} on a schedule that {gripe}. It has {N} listeners and {N2} unresolved arguments.",
        "{Wc} started when {Founder} {origin}. It became the {adj} voice of {Nick} and the subject of {N} complaints filed with {Plaintiff}.",
        "Episodes of {Wc} average {N} minutes, {N2} of which are {gripe}. {Mag} rated the whole run {score}/10 and immediately regretted the decision."
      ],
      sub: " colloquially known as \"{Nick}\",",
      hosts: ["a man who says \"anyway\" too often", "two people who have never once agreed", "an AI with strong opinions about bread", "a caller who is definitely the same person", "someone reading Wikipedia badly", "the void, uncredited", "a pigeon with a podcast deal"],
      format: ["hour-long arguments", "episodes about other episodes", "solo rambles recorded in a parked car", "interviews with nobody in particular", "true crime, but about filing", "a book club that never finishes the book", "listener mail that is mostly complaints"],
      gripes: ["running forty minutes past the outro", "being recommended by one person forever", "ending every episode on a cliffhanger that never resolves", "opening with the same ninety seconds every time", "treating ad reads as personality"],
      sections: ["history", "reception", "controversy", "sponsor", "seealso"],
    },
    {
      id: "museum",
      lead: [
        "{Wc} is a {adj} museum in {City} that opened in {Y} with {N} exhibits and one {adj} gift shop. Its collection is best described as {exhibit}.",
        "Founded in {Y} by {Founder}, {Wc} houses {N} artifacts, {N2} of which are {adj} and none of which are labeled correctly.",
        "{Wc} charges ${N} for entry and gives you {adj} access to {wing}. {Mag} called the permanent collection \"{quote}\".",
        "The {Y} charter of {Wc} promised {adj} education for all. Today it offers {exhibit} and a café that {gripe}.",
        "Nobody remembers who donated {exhibit}, which is why {Wc} has displayed it under the wrong title since {Y}."
      ],
      exhibit: ["a filing cabinet that predates the building", "one (1) mango, preserved in resin", "a fax machine mid-transmission", "the world's second-lost map", "a chair nobody is allowed to sit on", "a portrait that has been rehung {N} times", "the original sideways prototype"],
      wing: ["the basement wing", "the east annex (closed since {Y})", "the room with the good lighting", "the gift shop, technically", "the corridor of unresolved donations", "the void gallery"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "design", "controversy", "legacy", "seealso"],
    },
    {
      id: "airport",
      lead: [
        "{Wc} is a {adj} airport in {City} serving {N} destinations and one bus to nowhere. It opened in {Y} and has been {adj} ever since.",
        "Built in {Y} by {Founder} to relieve congestion, {Wc} now creates it. The {adj} terminal handles {employees} passengers a day, {N2} of whom {gripe}.",
        "{Wc} is best known for {runway} and a baggage system that {gripe}. {Mag} gave it {score}/10 for ambiance and {N}/10 for everything else.",
        "The {Y} expansion of {Wc} added {adj} gates, a {adj} food court, and {N} minutes of extra walking. Locals call it \"{Nick}\".",
        "Flights leave {Wc} for {endpoint} on time, which is the single most {adj} fact about the place."
      ],
      runway: ["a runway that closes when it rains sideways", "two runways that share a taxiway nobody agreed to", "the short one everyone pretends not to notice", "a runway repaved every {Y} since opening", "one (1) runway and a lot of hope"],
      endpoint: ["the gate nobody has ever seen", "the terminal with the good chairs", "the bus stand outside the fence", "platform 4 (there is no platform 4)", "the arrivals hall that is always departures"],
      terminal: ["Terminal B (the loud one)", "the terminal with the good chairs", "the temporary terminal, in place since {Y}", "the terminal you always walk to twice", "the gate that is always at the far end"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "safety", "criticism", "operation", "seealso"],
    },
    {
      id: "restaurant",
      lead: [
        "{Wc} is a {adj} restaurant in {City} that opened in {Y} and has not changed the menu since. It is famous for {dish}.",
        "Founded in {Y} by {Founder}, {Wc} serves {dish} to {employees} people a night. {Mag} called it \"{quote}\" and meant it as a warning.",
        "The signature dish at {Wc} is {dish}. Reservations open {N} weeks ahead, and the wait is {adj}.",
        "{Wc} began as a {adj} food cart in {City} and became a {adj} institution. Critics agree on one thing: {dish}.",
        "Reviewers describe {Wc} as \"{quote}\", which is why it holds {score}/10 from {Mag} and a {adj} health inspection record."
      ],
      dish: ["the house special, which changes when nobody is looking", "a {Y} recipe nobody has written down", "bread, technically", "one (1) mango, dramatically plated", "the thing on the menu with no description", "a soup that has opinions", "the good bread, again"],
      hours: ["open whenever the sign says otherwise", "closed Tuesdays and most Wednesdays", "open {N} hours a day, {N2} of them dark", "lunch only, until lunch is over", "by appointment, and nobody has the number"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["recipe", "reception", "safety", "legal", "seealso"],
    },
    {
      id: "themepark",
      lead: [
        "{Wc} is a {adj} theme park in {City} that opened in {Y} with {N} rides and one {adj} gift shop. Its signature attraction is {ride}.",
        "Built by {Founder} in {Y} as a {adj} answer to {Other}, {Wc} now draws {employees} visitors a year and {N2} safety complaints.",
        "The park's mascot is {mascot}, and {ride} remains the {adj} reason anyone queues for {N} hours. {Mag} gave it {score}/10.",
        "{Wc} opened with {N} acres, {N2} rides, and a {adj} plan. Today it has {ride}, a gift shop the size of {City2}, and {gripe}.",
        "Visitors describe {Wc} as \"{quote}\" — a {adj} place where the queue for {ride} is longer than the ride itself."
      ],
      ride: ["the roller coaster that was closed for refurbishment in {Y}", "a flume ride that soaks the wrong people", "the Ferris wheel with one permanently stuck car", "a dark ride about filing", "the spinning one nobody admits to liking", "a log flume that ends in the car park"],
      mascot: ["a bread loaf with eyes", "a mango in a hard hat", "a pigeon union representative", "something that was cuter in {Y}", "the void, in a costume"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "safety", "reception", "controversy", "seealso"],
    },
    {
      id: "crypto",
      lead: [
        "{Wc} is a {adj} cryptocurrency launched in {Y} by {Founder} with {N} tokens and one {adj} whitepaper. It promises {promise}.",
        "Created in {Y} to disrupt {thing}, {Wc} instead disrupted {N} retirement accounts. Its peak value was {score}/10 of nothing.",
        "{Wc} reached a market cap of ${N}K before {disaster}. {Founder} called it \"{quote}\"; {Plaintiff} called it something else.",
        "The {Y} initial offering of {Wc} raised ${N}K for {promise}. By {Y2} it had {megaend} and a Discord nobody moderates.",
        "Holders of {Wc} describe themselves as {adj} and the asset as \"early\". {Mag} described it as {score}/10 of {adj} theater."
      ],
      promise: ["decentralized everything", "a faster way to send money sideways", "an end to bread inflation", "financial freedom, allegedly", "a ledger nobody can argue with", "yield, but the good kind"],
      tokenomics: ["90% held by the founding team", "burned on a schedule nobody understands", "locked until {Y3}, then unlocked immediately", "distributed fairly, if you ignore the math", "backed by one (1) very confident person"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "controversy", "legal", "reception", "seealso"],
    },
    {
      id: "tvshow",
      lead: [
        "{Wc} is a {adj} television series that ran from {Y} to {Y2} on {network}. It is remembered for {trope}.",
        "Created by {Founder} and produced by {Studio}, {Wc} ran {N} episodes before {disaster} ended the {adj} run.",
        "The show follows {Wc}'s {adj} cast through {trope}, a premise {Mag} called \"{quote}\" and viewers called {score}/10.",
        "Cancelled after {N} episodes in {Y}, {Wc} developed a {adj} following that {gripe} about the finale to this day.",
        "At its peak {Wc} drew {employees} viewers a night, mostly for {trope} and the {adj} theme nobody can stop humming."
      ],
      trope: ["a will-they-won't-they that never resolves", "a dream sequence every third episode", "the same three sets, repainted", "a character introduced to be killed off", "a flashback to an event nobody remembers", "an intern who knows too much"],
      network: ["the network that is no longer a network", "Channel 7 (the void's channel)", "a station that only broadcasts in {City}", "public access, gloriously", "the streaming service that merged twice"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "reception", "controversy", "legacy", "seealso"],
    },
    {
      id: "font",
      lead: [
        "{Wc} is a {adj} typeface designed in {Y} by {Founder} for {usecase}. It is praised for {flaw} and reviled for {flaw}.",
        "Released in {Y} as a {adj} alternative to {Other}, {Wc} became the house style of {N} documents nobody read.",
        "The {Y} release of {Wc} shipped with {N} weights, {N2} ligatures, and one {adj} kerning pair that {gripe}.",
        "{Wc} was drawn in {City} over {N} years and named after {Founder}'s {adj} mood. {Mag} called it \"{quote}\".",
        "Designers describe {Wc} as {adj}: legible at 8pt, unreadable at 4pt, and {flaw} at every size in between."
      ],
      flaw: ["an ampersand that tries too hard", "a lowercase g with commitment issues", "numerals that refuse to align", "an italic that is barely trying", "a dash that is really two characters", "the notorious {Y} spacing"],
      usecase: ["municipal forms", "the backs of cereal boxes", "one (1) very confident startup", "airport signage", "a newspaper that closed in {Y}", "laser-printed apologies"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["design", "etymology", "criticism", "legacy", "seealso"],
    },
    {
      id: "bridge",
      lead: [
        "{Wc} is a {adj} bridge in {City} spanning {N} metres of {span}. It opened in {Y} and has been {adj} since.",
        "Designed by {Founder} and completed in {Y}, {Wc} carries {employees} vehicles a day across {span}.",
        "The {Y} construction of {Wc} took {N} years and {N2} lawsuits. {Mag} called the finished span \"{quote}\".",
        "{Wc} is famous for {defect} and a {adj} maintenance schedule that {gripe}. It remains open, mostly.",
        "Every {Y} the city inspects {Wc}, finds {defect}, files a report, and {respout}. The bridge is still standing."
      ],
      span: ["the river nobody can name", "a gorge with strong opinions", "four lanes of traffic and one bike path", "the void (literally, from above)", "a valley that floods on schedule"],
      defect: ["a cable that hums in {Y} weather", "one (1) permanently damp expansion joint", "paint that has been peeling since {Y}", "a railing that leans with confidence", "a pothole on the bridge deck, technically"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "design", "safety", "controversy", "seealso"],
    },
    {
      id: "lighthouse",
      lead: [
        "{Wc} is a {adj} lighthouse on the coast of {City}, built in {Y} to warn ships of {hazard}. It flashes every {N} seconds.",
        "Commissioned in {Y} by {Founder}, {Wc} guided {employees} vessels a year through {hazard} and one very long fog.",
        "The keeper of {Wc} maintained {N} lamps, {N2} logs, and a {adj} schedule. The light has not gone out since {Y}.",
        "{Wc} stands {N} metres tall and {adj} against everything. {Mag} called its beam \"{quote}\" and the coastguard called it enough.",
        "Automated in {Y}, {Wc} still flashes over {hazard}, still {adj}, and still the most reliable thing in {City}."
      ],
      hazard: ["a reef shaped like a complaint", "shallow water with a grudge", "the shoal nobody charts", "fog that arrives early", "rocks that only exist at night"],
      keepers: ["a keeper who logged everything except the interesting bits", "the last keeper, who refused to leave", "an automated system that beeps politely", "a volunteer who shows up on the wrong days", "the pigeons, unofficially"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "safety", "legacy", "evidence", "seealso"],
    },
    {
      id: "hotel",
      lead: [
        "{Wc} is a {adj} hotel in {City} that opened in {Y} with {N} rooms and one {adj} elevator. Its best feature is {amenity}.",
        "Built by {Founder} in {Y} as a {adj} landmark, {Wc} hosts {employees} guests a night and {N2} noise complaints.",
        "The {Y} renovation of {Wc} added {adj} carpet, {N} floors, and {amenity}. {Mag} rated it {score}/10 for {quote}.",
        "Guests describe {Wc} as \"{quote}\" — {adj} service, {amenity}, and a front desk that {gripe}.",
        "Since {Y} the hotel has offered {amenity} around the clock, which is {N} hours more than the staff are paid for."
      ],
      amenity: ["a pool that is technically a very large bathtub", "a breakfast buffet with one (1) option", "free wifi that requires a form", "a gym with a single treadmill", "an ice machine on the wrong floor", "a lobby piano nobody plays well"],
      hours: ["check-in at noon, checkout at judgement", "24-hour front desk (staffed 6)", "a night bell that wakes the whole floor", "housekeeping, allegedly", "the restaurant, which is also the lobby"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "design", "safety", "criticism", "seealso"],
    },
    {
      id: "supermarket",
      lead: [
        "{Wc} is a {adj} supermarket in {City} that opened in {Y}. It is best known for {aisle} and a {adj} loyalty scheme.",
        "Founded in {Y} by {Founder}, {Wc} stocks {N} products across {N2} aisles, {aisle} being the {adj} one.",
        "The {Y} opening of {Wc} promised {adj} prices and {trolley}. Today it offers {aisle} and a queue that {gripe}.",
        "{Wc} employs {employees} people, {N2} of whom are standing near {aisle}. {Mag} called the store \"{quote}\".",
        "Shoppers rate {Wc} {score}/10 for {aisle} and {N}/10 for the {adj} car park that {gripe}."
      ],
      aisle: ["the aisle that is always out of the good bread", "aisle 7, which has no sign", "the seasonal aisle (it is always one season off)", "the self-checkout aisle of unresolved disputes", "an aisle that exists only during {Y}", "the aisle with the one item you actually came for"],
      trolley: ["a trolley with exactly three good wheels", "a trolley that selects its own direction", "the last trolley, which is always broken", "a trolley sized for one (1) item", "a trolley that squeaks in {Y}"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "reception", "controversy", "operation", "seealso"],
    },
    {
      id: "circus",
      lead: [
        "{Wc} is a {adj} circus that formed in {Y} and toured {N} towns before {disaster}. Its star act is {act}.",
        "Founded in {Y} by {Founder}, {Wc} employed {employees} performers, one tent, and {act}.",
        "The {adj} big top of {Wc} hosted {act} to standing ovations and {N2} complaints filed with {Plaintiff}.",
        "{Wc} toured from {City} to {City2} with {act}, a {adj} ringmaster, and a {gripe} that followed them everywhere.",
        "Critics called the {Y} season of {Wc} \"{quote}\". Audiences called it {score}/10 and asked for {act} again."
      ],
      act: ["an acrobat who refuses to rehearse", "a clown with a {adj} grievance", "the human cannonball, who is unionized", "a trapeze act performed entirely in {City}", "an animal act where the animals are filing cabinets", "a magician who only misplaces things"],
      adj: ["uninsured", "sequins-heavy", "one ring short of a circus", "badly rehearsed", "legally a spectacle", "loud in every sense", "under investigation"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "reception", "controversy", "legal", "seealso"],
    },
    {
      id: "clock",
      lead: [
        "{Wc} is a {adj} clock installed in {City} in {Y}. It has not shown the correct time since {Y2}.",
        "Presented by {Founder} in {Y}, {Wc} strikes {N} times an hour and {N2} of those are early. {Mag} called it \"{quote}\".",
        "The {Y} mechanism of {Wc} runs on {power} and {adj} optimism. It shows {score}/10 of the correct time, permanently.",
        "{Wc} was built to unify the town's clocks. Instead it became the {adj} reason {employees} people are late.",
        "Since {Y} the face of {Wc} has been right twice a day, {adj} the rest of the time, and the subject of {N} petitions."
      ],
      power: ["a pendulum with strong feelings", "one (1) mango-derived cell", "gravity, when it cooperates", "a spring wound by whoever remembers", "the void, indirectly"],
      strikes: ["once, on the hour, out of spite", "twice fast and once slow", "exactly {N} times, never the same twice", "silently, which is worse", "at random, for {Y}"],
      sub: " colloquially known as \"{Nick}\",",
      sections: ["history", "design", "criticism", "legacy", "seealso"],
    },

    {
      id: "zoo",
      lead: [
        "{Wc} is a {adj} zoo in {City} that opened in {Y}. Its most popular resident is {animal}, and its least popular policy is {rule}.",
        "Founded in {Y} by {Founder}, {Wc} houses {N} species and one {adj} gift shop. {Mag} called the {animal} exhibit \"{quote}\".",
        "The {Y} escape of {animal} from {Wc} made local news for {N} days. {Founder} called it {adj}; {Plaintiff} called it negligence.",
        "{Wc} employs {employees} people, {N2} of whom spend their shifts {gripe} near the {animal} enclosure.",
        "Visitors rate {Wc} {score}/10 for {animal} and {N}/10 for the {adj} car park that {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      animal: ["a goose with a documented grudge", "the world's sleepiest {adj} reptile", "one (1) mango, adopted by mistake", "a pigeon that has unionised", "the {Y} escapee, recaptured twice", "an otter with a pending lawsuit"],
      rule: ["feeding the animals, especially {Founder}", "standing on the {adj} benches", "making eye contact with {animal}", "photographing the {adj} enclosure flash-on", "loud breathing near the {animal}"],
      sections: ["history", "safety", "controversy", "legacy", "seealso"],
    },
    {
      id: "library",
      lead: [
        "{Wc} is a {adj} public library in {City} that opened in {Y} with {N} books and one {adj} policy against {rule}.",
        "The {Y} founding of {Wc} by {Founder} promised {adj} access to {collection}. Today it offers {collection} and a printer that {gripe}.",
        "{Wc} circulates {N} items a year, {N2} of which are {collection}. {Mag} called the reading room \"{quote}\".",
        "Fines at {Wc} were abolished in {Y} after {disaster}, which {Founder} described as {adj} and the {City} council described as {respout}.",
        "{Wc} keeps {employees} staff, {collection}, and one {adj} chair that {gripe}. Everyone comes for the {collection} and stays for the {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      collection: ["the good reference section", "one (1) atlas that predates the building", "a VHS of something nobody has watched", "a complete run of a magazine that folded in {Y}", "the shelf nobody is allowed to re-shelve", "a novel with the last page torn out"],
      rule: ["eating near {collection}", "the {adj} silence policy", "reserving seats with {thing}", "sleeping in the {adj} reading room", "loud thinking"],
      sections: ["history", "culture", "design", "seealso"],
    },
    {
      id: "casino",
      lead: [
        "{Wc} is a {adj} casino in {City} that opened in {Y}. Its signature table is {game}, and its signature smell is {adj}.",
        "Licensed in {Y} after {N} attempts, {Wc} runs {game} around the clock. {Founder} insists the odds are {adj}.",
        "The {Y} roof of {Wc} leaked onto {game} for {N} weeks. {Mag} rated the evening {score}/10 and the ceiling {N}/10.",
        "Card counters are banned from {Wc}, as is {gripe}. {Plaintiff} has sued {N} times and {respout}.",
        "{Wc} employs {employees} people across {N} floors. {Founder} calls the operation {adj}; {Mag} calls it \"{quote}\"."
      ],
      sub: " colloquially known as \"{Nick}\",",
      game: ["the {adj} wheel that sticks on red", "blackjack with a {Y} rule change", "a poker room that smells of {thing}", "the slot machine nobody wins at but everybody tries", "one (1) very confident bingo caller"],
      floor: ["the floor with the good chairs", "the basement floor (closed since {Y})", "the VIP floor, which is a normal floor", "the floor that always smells of {disaster}", "the sky floor, which does not exist"],
      rule: ["counting cards", "standing still for too long", "photographing {game}", "bringing your own {thing}", "winning"],
      sections: ["history", "architecture", "controversy", "legal", "seealso"],
    },
    {
      id: "spa",
      lead: [
        "{Wc} is a {adj} day spa in {City} offering {treatment} since {Y}.",
        "Founded by {Founder} in {Y}, {Wc} is best known for {treatment} and a {adj} waiting room that {gripe}.",
        "The {Y} renovation added {adj} marble, {N} treatment rooms, and {treatment}. {Mag} called the result \"{quote}\".",
        "Guests at {Wc} report that {treatment} is {adj}. {employees} therapists agree, {N2} of them out loud.",
        "Silence is enforced at {Wc} under {rule}, which {gripe} and has been {adj} since {Y}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      treatment: ["a hot stone massage using {adj} stones", "the {Y} signature facial", "a mud wrap sourced from {City2}", "an hour in a room that is merely warm", "a {adj} salt scrub with ambitions"],
      rule: ["the no-talking policy", "phones face-down at all times", "the {adj} robe dress code", "no eye contact in the relaxation room", "one (1) sigh per guest"],
      sections: ["history", "architecture", "reception", "seealso"],
    },
    {
      id: "brewery",
      lead: [
        "{Wc} is a {adj} brewery in {City} that opened in {Y}. Its house pour is {brew}, aged {N} days under {adj} conditions.",
        "Founded by {Founder} in {Y}, {Wc} ships {brew} to {N} bars and one {adj} supermarket that {gripe}.",
        "The {Y} batch of {brew} was a {disaster}; {rescue}, and {Mag} called the recovery {adj}.",
        "{Wc} employs {employees} people. {Founder} describes {brew} as \"{quote}\" and the accountant describes it as {adj}.",
        "A {adj} taproom attached to {Wc} serves {brew} at {score}/10. The {N}th glass is free; the {N2}th is {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      brew: ["the house IPA, which tastes of {disaster}", "a {adj} lager that has won nothing", "the seasonal mango thing", "a stout aged in something unrepeatable", "the {Y} recipe, unchanged and {adj}"],
      batch: ["the batch that went sideways", "the good batch (all {N} bottles)", "the batch nobody labels", "the batch kept for {Founder}", "a batch that predates the licence"],
      sections: ["history", "recipe", "menu", "reception", "seealso"],
    },
    {
      id: "tattoo",
      lead: [
        "{Wc} is a {adj} tattoo parlour in {City} operating since {Y}. Its signature piece is {style}.",
        "Run by {Founder} since {Y}, {Wc} has inked {employees} people and {N2} of them regretted it. {Mag} called {style} \"{quote}\".",
        "Health inspections at {Wc} are {adj}: {N} visits, {N2} unannounced, all concerning {style}.",
        "Walk-ins at {Wc} get {style} or {gripe}. Bookings get {adj} results in {N} weeks.",
        "The {Y} flash sheet at {Wc} featured {style} and one {adj} design nobody will admit to wearing."
      ],
      sub: " colloquially known as \"{Nick}\",",
      style: ["the {adj} anchor that is definitely crooked", "a portrait of {Founder} nobody asked for", "the word \"sideways\" in {City} font", "one (1) mango, done in fine line", "a {Y} tribal piece with commitment issues"],
      regret: ["the name of a person who is not around anymore", "a logo from a company that {megaend}", "the {adj} kanji that says something else", "a thing that seemed {adj} at 3am", "an outline that was always going to be finished later"],
      sections: ["history", "reception", "safety", "seealso"],
    },
    {
      id: "drivein",
      lead: [
        "{Wc} is a {adj} drive-in theatre in {City} that opened in {Y}. Tonight's feature is {feature}.",
        "Founded by {Founder} in {Y}, {Wc} screens {feature} to {employees} cars, {N2} of which {gripe} during the previews.",
        "The {Y} screen of {Wc} survived {disaster} and {adj} weather. {Mag} rated {feature} {score}/10.",
        "Admission to {Wc} costs ${N}, or free if you bring {thing}. The {adj} policy on {thing} is enforced by {Founder}.",
        "Critics called the {Y} season of {Wc} \"{quote}\". Audiences called it {adj} and came back for {feature}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      feature: ["a double bill that has not changed since {Y}", "the same {adj} film every Friday", "something that was new in {Y}", "a {Y} classic with the reels swapped", "a movie nobody can name but everyone has seen"],
      policy: ["no headlights during the feature", "one (1) car, one (1) radio, no exceptions", "the {adj} rule about {thing}", "no tailgating the {adj} speaker posts", "no leaving before the credits, ever"],
      sections: ["history", "culture", "legacy", "seealso"],
    },
    {
      id: "vending",
      lead: [
        "{Wc} is a {adj} vending machine in {City} since {Y}. It stocks {slot} and one {adj} button that {gripe}.",
        "Installed by {Founder} in {Y}, {Wc} accepts {N} payment methods and rejects {N2} of them. Its best seller is {slot}.",
        "The {Y} firmware of {Wc} introduced {malfunction}, which {Mag} called \"{quote}\" and users called {adj}.",
        "{Wc} dispenses {slot} to {employees} people a day, {N2} of whom have {gripe} with the machine since {Y}.",
        "A {adj} service contract covers {Wc} for {N} years, during which {malfunction} is considered normal operating procedure."
      ],
      sub: " colloquially known as \"{Nick}\",",
      slot: ["the {adj} third slot that always jams", "one (1) mango, at a premium", "the snack nobody has ever chosen", "the thing you actually wanted, which is out", "the {Y} special that has been there since {Y}"],
      malfunction: ["a coin that returns but slower", "the display reading {adj} numbers", "an item that drops sideways", "the card reader accepting only {Founder}'s card", "a full refund in the form of nothing"],
      sections: ["history", "design", "schedule", "criticism", "seealso"],
    },
    {
      id: "laundromat",
      lead: [
        "{Wc} is a {adj} laundromat in {City} open since {Y}, with {N} machines and one {adj} etiquette sign that {gripe}.",
        "Founded by {Founder} in {Y}, {Wc} runs {machine} around the clock. {Mag} called the spin cycle \"{quote}\".",
        "The {Y} dryer at {Wc} ate {N} quarters and {N2} socks before {disaster}. {Founder} called the aftermath {adj}.",
        "{Wc} serves {employees} regulars. The unwritten rules are enforced by {machine} and {gripe}.",
        "During {hours}, {Wc} is {adj}: every {machine} is taken and the folding table is {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      machine: ["the machine with the {adj} door", "washer 4, which is always busy", "the dryer that runs hot enough to {disaster}", "the {Y} model nobody knows how to start", "one (1) machine that is purely decorative"],
      hours: ["the {adj} rush after work", "the 3am window, when {Wc} is {adj}", "Sunday mornings, which are {gripe}", "whenever {Founder} remembers to unlock", "the {N} minutes before closing"],
      sections: ["history", "operation", "schedule", "seealso"],
    },
    {
      id: "pawnshop",
      lead: [
        "{Wc} is a {adj} pawn shop in {City} that has operated since {Y}. Its most requested item is {item}.",
        "Founded by {Founder} in {Y}, {Wc} offers ${N} on {item} and ${N2} on everything else. {Mag} called the appraisal \"{quote}\".",
        "The {Y} window display of {Wc} featured {item} and one {adj} object nobody would touch. {Founder} called it {adj}.",
        "{Wc} buys {item}, {thing}, and {gripe}. Loans are {adj} and the paperwork is {struggle}.",
        "Regulars at {Wc} number {employees}. The counter has been {adj} since {Y}, and so has the policy on {item}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      item: ["a {adj} guitar nobody can play", "one (1) mango, appraised at ${N}K", "a VHS of something priceless", "the good stapler", "a {Y} console with no cables", "a trophy from an event that never happened"],
      policy: ["no returns, ever", "no questions about {item}", "no selling {thing} after dark", "no haggling with {Founder}", "one (1) item per person, per {Y}"],
      sections: ["history", "legal", "reception", "seealso"],
    },

    {
      id: "motel",
      lead: [
        "{Wc} is a {adj} motel on the outskirts of {City}, open since {Y}. Every room has {feature} and one {adj} lock that {gripe}.",
        "Built by {Founder} in {Y} as a {adj} stopover, {Wc} now hosts {employees} guests a night and {N2} noise complaints.",
        "The {Y} renovation of {Wc} added {adj} carpet, {N} ice machines, and {feature}. {Mag} rated the stay {score}/10.",
        "Guests describe {Wc} as \"{quote}\" — {adj} service, {feature}, and a front desk that {gripe} after midnight.",
        "{Wc} sits beside {N} lanes of {adj} traffic. {Founder} chose the location for the {disaster} views and the {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      feature: ["a vending machine that only takes {Founder}'s card", "an ice machine on a different floor", "a window facing the {adj} car park", "a towel rack with ambitions", "a TV that receives one (1) channel"],
      guest: ["a traveller who has not slept since {Y}", "someone's cousin, indefinitely", "a salesman with {adj} samples", "a guest who checks in {N} times a night", "the same car, every {Y}"],
      sections: ["history", "safety", "criticism", "seealso"],
    },
    {
      id: "barbershop",
      lead: [
        "{Wc} is a {adj} barbershop in {City} that has cut hair since {Y}. Its signature style is {cut}.",
        "Founded by {Founder} in {Y}, {Wc} serves {employees} regulars, {N2} of whom have had {cut} since {Y}.",
        "The {Y} chair at {Wc} broke during {cut}. {Mag} called the aftermath \"{quote}\"; {Founder} called it {adj}.",
        "Walk-ins at {Wc} wait {N} minutes and leave with {cut}. Appointments wait {N2} minutes and leave with {gripe}.",
        "Conversation at {Wc} covers {N} topics an hour, {adj} of them about {disaster}, none of them settled."
      ],
      sub: " colloquially known as \"{Nick}\",",
      cut: ["the {adj} fade that is only level on one side", "the {Y} cut nobody has asked for since", "a trim so {adj} it counts as a decision", "the house special, which is just {cut2}", "one (1) very confident fringe"],
      cut2: ["shorter than requested", "the same as last time, allegedly", "whatever the {Y} magazine recommended", "a compromise nobody wanted"],
      policy: ["no discussing {disaster} indoors", "cash only, {adj} exceptions", "one (1) haircut per {Founder}", "no cutting on the {Y} holiday", "the {adj} rule about walk-ins"],
      sections: ["history", "culture", "reception", "seealso"],
    },
    {
      id: "golfcourse",
      lead: [
        "{Wc} is a {adj} golf course near {City}, laid out in {Y}. Its hardest hole is {hole}, guarded by {hazard}.",
        "Designed by {Founder} in {Y} over {N} acres, {Wc} employs {employees} groundskeepers and {N2} people who {gripe} about {hazard}.",
        "The {Y} redesign of {Wc} moved {hole} {N} metres left. {Mag} called the new layout \"{quote}\"; regulars called it {adj}.",
        "A round at {Wc} takes {N} hours, {N2} of which are spent looking for {thing} in {hazard}.",
        "{Wc} has hosted {N} tournaments and one {adj} incident involving {hazard} and the {City} council, which {respout}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      hole: ["the par 4 that plays like a par 7", "the {adj} short one over water", "hole 7, which is technically a {disaster}", "the {Y} addition nobody enjoys", "a hole that is mostly {hazard}"],
      hazard: ["a bunker with strong opinions", "water that is definitely {adj}", "the {City} gully", "rough that has never been cut", "one (1) very committed goose"],
      sections: ["history", "design", "controversy", "seealso"],
    },
    {
      id: "parkinglot",
      lead: [
        "{Wc} is a {adj} parking lot in {City} with {N} spaces and {N2} disputes. It opened in {Y}.",
        "Paved in {Y} by {Founder} at a cost of ${N}K, {Wc} holds {employees} cars and one {adj} barrier that {gripe}.",
        "The {Y} repainting of {Wc} cost more than the {Y} building. {Mag} called the line markings \"{quote}\".",
        "Tickets issued at {Wc} number {N} a week. {Plaintiff} {respout}, and the {adj} appeal board has not met since {Y}.",
        "{Wc} is {adj} by design: the signage assumes you already know which {adj} corner you parked in."
      ],
      sub: " colloquially known as \"{Nick}\",",
      space: ["space 4, which is always taken", "the {adj} space by the {disaster} pothole", "a space sized for one (1) very small car", "the staff space nobody is staff for", "the accessible space used as a {gripe} shortcut"],
      dispute: ["a ticket written in {adj} handwriting", "a barrier that {Founder} insists is decorative", "a fine appealed {N} times", "a photograph that proves nothing", "a {Y} sign with the wrong rates"],
      sections: ["history", "operation", "schedule", "seealso"],
    },
    {
      id: "observatory",
      lead: [
        "{Wc} is a {adj} observatory above {City}, operating since {Y}. Its main instrument is {instrument}.",
        "Built in {Y} by {Founder} to study {disaster}, {Wc} produced {discovery} and {N} papers nobody finished.",
        "The {Y} dome of {Wc} jammed mid-{discovery}, leaving {instrument} pointed at the wrong {adj} thing for {N} nights.",
        "{Wc} employs {employees} astronomers, {N2} of whom have {gripe} with the {adj} scheduling of {instrument}.",
        "{Mag} credited {Wc} with {discovery} and {Founder} with \"{quote}\". The {City} council credited the {adj} grant."
      ],
      sub: " colloquially known as \"{Nick}\",",
      instrument: ["the {Y} refractor with a {adj} lens", "a telescope that only works when nobody watches", "the mirror nobody is allowed to clean", "an instrument repurposed from {disaster}", "one (1) very expensive {adj} tripod"],
      discovery: ["a {adj} comet nobody could find twice", "a star that turned out to be {disaster}", "evidence of {thing} in the wrong quadrant", "a {Y} signal that was the canteen microwave", "the moon, but {adj}"],
      sections: ["history", "design", "evidence", "seealso"],
    },
    {
      id: "waterpark",
      lead: [
        "{Wc} is a {adj} waterpark in {City} that opened in {Y}. Its tallest attraction is {slide}, guarded by {restriction}.",
        "Founded by {Founder} in {Y}, {Wc} draws {employees} visitors a season and {N2} safety complaints.",
        "The {Y} opening of {Wc} added {slide}, {adj} tiling, and a {disaster} in the {City} pipe network. {Mag} rated it {score}/10.",
        "{Wc} enforces {restriction}, which {gripe} and has been {adj} since the {Y} incident.",
        "Queue times at {Wc} average {N} minutes for {slide}. {Founder} calls this {adj}; {Mag} calls it \"{quote}\"."
      ],
      sub: " colloquially known as \"{Nick}\",",
      slide: ["the slide that ends in {disaster}", "a {adj} flume with a blind corner", "the lazy river, which is not lazy", "a slide so {adj} it has its own complaint desk", "the {Y} tube nobody will ride twice"],
      restriction: ["the {adj} height rule, measured badly", "no running, enforced by {gripe}", "one (1) rider per {Founder}", "the {Y} rule about {thing}", "no goggles, for reasons"],
      sections: ["history", "safety", "reception", "seealso"],
    },
    {
      id: "farmersmarket",
      lead: [
        "{Wc} is a {adj} farmers market in {City}, running every {date} since {Y}. It has {N} stalls and one {adj} queue.",
        "Founded by {Founder} in {Y}, {Wc} sells {produce} to {employees} shoppers, {N2} of whom {gripe} about parking.",
        "The {Y} stall plan of {Wc} moved {produce} next to {disaster}, which {Mag} called \"{quote}\" and the vendor called {adj}.",
        "Prices at {Wc} are {adj}: {produce} costs whatever the weather was doing in {Y}.",
        "{Wc} runs out of the good {produce} by {N}am, {adj} of the {N2} vendors have gone home, and the {disaster} is still being discussed."
      ],
      sub: " colloquially known as \"{Nick}\",",
      stall: ["the stall with the {adj} queue", "stall {N}, which is always the last one", "the stall that only sells {thing}", "a stall trading since {Y} with {Founder}", "the {adj} stall at the far end"],
      produce: ["one (1) mango, at a premium", "bread that is genuinely good", "the {Y} crop, still available", "{adj} root vegetables", "a {adj} jam nobody can identify"],
      sections: ["history", "menu", "culture", "seealso"],
    },
    {
      id: "hauntedhouse",
      lead: [
        "{Wc} is a {adj} haunted house attraction in {City}, open since {Y}. Its most reported haunting is {haunting}.",
        "Built by {Founder} in {Y} over an {adj} building, {Wc} employs {employees} actors and {N2} people who {gripe} after closing.",
        "The {Y} addition of {haunting} raised visitor numbers by {N}% and lowered staff retention by {N2}%. {Mag} called it \"{quote}\".",
        "Guests of {Wc} report {haunting} is {adj}. {Founder} maintains it is {adj} and the wiring is fine.",
        "{Wc} survived {disaster}, {adj} reviews, and {N} inspections. It remains open, {gripe}, and the {City} favourite."
      ],
      sub: " colloquially known as \"{Nick}\",",
      room: ["the room where the {adj} lights fail on cue", "a corridor that is longer at night", "the {Y} room, still under construction", "the room with {thing} in it", "the exit, which is {adj} hard to find"],
      haunting: ["a door that opens against the {adj} wind", "the {Y} recording nobody can source", "a figure that {gripe} between frames", "an {adj} cold spot by the stairs", "a sound like {disaster} at 3am"],
      sections: ["history", "culture", "evidence", "seealso"],
    },
    {
      id: "cruise",
      lead: [
        "{Wc} is a {adj} cruise ship operating out of {City} since {Y}. Its longest itinerary is {itinerary}.",
        "Launched by {Founder} in {Y}, {Wc} carries {employees} passengers across {N} days of {adj} seas.",
        "The {Y} refit of {Wc} added {deck}, {adj} lifeboats, and {N} pools. {Mag} called the voyage \"{quote}\".",
        "Passengers on {Wc} report {itinerary} is {adj}. {Founder} describes it as {score}/10 and the {City} port authority {respout}.",
        "A {disaster} diverted {Wc} to {City2} for {N} days. {rescue} followed, and the {adj} passengers have not stopped talking about it."
      ],
      sub: " colloquially known as \"{Nick}\",",
      deck: ["deck 7, which is {adj} and always damp", "the {Y} observation deck", "the deck with the good chairs", "a deck that is technically {gripe}", "the deck nobody can find"],
      itinerary: ["{N} days of {adj} sea and one very long port", "a route that changes with the {disaster} forecast", "the {Y} itinerary, unchanged since", "three countries and a {adj} layover", "a cruise that begins and ends in {City}"],
      sections: ["history", "safety", "controversy", "seealso"],
    },

    {
      id: "escaperoom",
      lead: [
        "{Wc} is a {adj} escape room in {City}, open since {Y}. Its hardest room is {puzzle}, hinted at by {clue}.",
        "Founded by {Founder} in {Y}, {Wc} employs {employees} game masters, {N2} of whom have heard {puzzle} explained {N} times.",
        "The {Y} refurbishment of {Wc} replaced {puzzle} with a {adj} version. {Mag} rated it {score}/10; regulars called it \"{quote}\".",
        "Teams escape {Wc} in {N} minutes on average, {adj} of them cheating via {clue}. {Founder} considers this {respout}.",
        "The success rate of {Wc} sits at {N}%, which {Mag} described as {adj} and the {City} fire marshal described as {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      puzzle: ["the lock that needs {clue} three rooms away", "a {adj} combination nobody has written down", "the {Y} puzzle that was retired for being unsolvable", "a cipher based on {disaster}", "one (1) padkey with strong opinions"],
      clue: ["a note written in {adj} handwriting", "a UV light that only works when watched", "the {Y} poster on the back wall", "a {Founder} quotation from {disaster}", "a colour code that is {adj} on purpose"],
      sections: ["history", "culture", "reception", "seealso"],
    },
    {
      id: "storageunit",
      lead: [
        "{Wc} is a {adj} storage facility in {City} with {N} units, operating since {Y}. Its most requested unit is {unit}.",
        "Built by {Founder} in {Y}, {Wc} holds {employees} tenants' belongings and {N2} abandoned {contents}.",
        "The {Y} auction of {Wc} units produced {contents}, one {adj} heirloom, and {N} complaints filed with {Plaintiff}.",
        "Access to {Wc} is {adj}: the gate code changed in {Y} and {Founder} has not told anyone since.",
        "{Mag} described the contents of {unit} as \"{quote}\". The tenant described them as {adj} and stopped answering."
      ],
      sub: " colloquially known as \"{Nick}\",",
      unit: ["B-7, which floods {adj} and slowly", "the {Y} unit nobody has opened", "the unit holding {contents}", "the smallest unit, priced as the largest", "the {adj} unit by the loading bay"],
      contents: ["boxes labelled {adj} on all six sides", "a complete set of {thing}", "furniture from {Y} that nobody claims", "one (1) mango, still in its box", "a {Founder} collection of {disaster} memorabilia"],
      sections: ["history", "operation", "criticism", "seealso"],
    },
    {
      id: "tabloid",
      lead: [
        "{Wc} is a {adj} tabloid newspaper in {City}, published since {Y}. Its standard source is {source}.",
        "Founded by {Founder} in {Y}, {Wc} prints {N} headlines a week, {N2} of which concern {disaster}.",
        "The {Y} front page of {Wc} ran the headline \"{quote}\". {Mag} called it {adj}; {Plaintiff} called it {respout}.",
        "{Wc} employs {employees} journalists, all of whom cite {source} and {adj} levels of regret.",
        "Corrections at {Wc} appear {date} in {adj} type. The original claim about {disaster} remains, unpinned, at the top of the site."
      ],
      sub: " colloquially known as \"{Nick}\",",
      headline: ["\"YOU WON'T BELIEVE WHAT {Wc} DID NEXT\"", "\"EXPOSED: the {adj} truth about {disaster}\"", "\"{Founder} SEEN NEAR {City}\"", "\"THESE {N} THINGS ARE {adj}\"", "\"IS {thing} OVERRATED? WE ASKED NOBODY\""],
      source: ["a source who asked to be called {Nick}", "someone who overheard {Founder} at {date}", "an unnamed {City} official, allegedly", "a document nobody has produced", "the same source as last week, {adj} as ever"],
      sections: ["history", "controversy", "legal", "seealso"],
    },
    {
      id: "energydrink",
      lead: [
        "{Wc} is a {adj} energy drink launched in {Y} by {Founder}. Its flavour is {flavor} and its promise is {claim}.",
        "The {Y} release of {Wc} promised {claim}. {Mag} rated the taste {score}/10 and the {adj} aftertaste {N}/10.",
        "{Wc} contains {N} mg of {adj} and one ingredient listed only as \"{thing}\". {Plaintiff} has {respout} about it.",
        "Sales of {Wc} peak at {date}, when {employees} people need {claim} and cannot get it anywhere else.",
        "The {adj} can design of {Wc} won {N} awards and {N2} complaints. {Founder} calls it {score}/10; the {City} health board {gripe}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      flavor: ["{adj} citrus, aggressively", "something that was grape in {Y}", "mango, technically", "a {adj} flavour nobody can name without pointing", "the {Y} special, still in production"],
      claim: ["unlimited focus, legally", "the energy of {N} nights of {disaster}", "to power you sideways", "a {adj} boost that lasts {N} minutes", "whatever {Founder} had that morning"],
      sections: ["history", "safety", "reception", "menu", "seealso"],
    },
    {
      id: "photobooth",
      lead: [
        "{Wc} is a {adj} photo booth in {City}, installed in {Y}. Its signature setting is {setting} and its signature prop is {prop}.",
        "Placed by {Founder} in {Y}, {Wc} has produced {N} strips, {N2} of them featuring {prop}.",
        "The {Y} upgrade of {Wc} added {setting}, a {adj} curtain, and a flash that {gripe}. {Mag} called the results \"{quote}\".",
        "{Wc} charges ${N} a strip. {employees} people a week use it, {N2} of them immediately regretting {setting}.",
        "Coin returns at {Wc} are {adj}: the machine accepts {N} currencies and returns {thing} in all of them."
      ],
      sub: " colloquially known as \"{Nick}\",",
      setting: ["the {adj} backdrop with a crease in it", "the {Y} theme, still hanging", "black and white, for {disaster} reasons", "the {City} skyline, printed badly", "a {adj} curtain that never closes properly"],
      prop: ["one (1) foam banana", "a {adj} hat sized for nobody", "the sign that says \"{quote}\"", "a {Y} novelty that never left", "a mango, obviously"],
      sections: ["history", "design", "reception", "seealso"],
    },

    {
      id: "skiresort",
      lead: [
        "{Wc} is a {adj} ski resort above {City}, operating since {Y}. Its hardest run is {run}, served by {lift}.",
        "Built by {Founder} in {Y} over {N} acres, {Wc} employs {employees} staff and {N2} people who {gripe} about {lift}.",
        "The {Y} season at {Wc} opened with {adj} snow, one working {lift}, and {disaster} on the {run} approach.",
        "A lift pass at {Wc} costs ${N}. {Mag} rated the {run} {score}/10 and the queue for {lift} {N}/10.",
        "{Wc} has hosted {N} races and one {adj} incident involving {Founder}, {run}, and the {City} rescue service, which {respout}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      run: ["the {adj} black run nobody signs for", "a beginner slope that is not", "the {Y} run, closed since", "a run that is mostly {disaster}", "the groomed run that is {gripe} by noon"],
      lift: ["the chairlift that stops at the worst moment", "a {adj} tow rope with a personality", "the gondola, which only works in {City} weather", "the {Y} lift nobody maintains", "a magic carpet that is neither"],
      sections: ["history", "safety", "reception", "seealso"],
    },
    {
      id: "karaoke",
      lead: [
        "{Wc} is a {adj} karaoke bar in {City}, open since {Y}. Its most requested track is {tune}.",
        "Founded by {Founder} in {Y}, {Wc} serves {employees} singers a night, {N2} of whom attempt {tune}.",
        "The {Y} machine at {Wc} lost {N} songs to {disaster}. {Founder} replaced it with a {adj} one that {gripe}.",
        "The queue for the microphone at {Wc} runs {N} deep. {Mag} rated the night {score}/10 and the rendition of {tune} {N}/10.",
        "{Wc} enforces {rule}, which {gripe} and has been {adj} since the {Y} incident involving {tune}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      tune: ["the {adj} anthem everyone insists on", "a {Y} hit nobody can finish", "the song that is {N} minutes too long", "one (1) power ballad with ambition", "the track the machine refuses to load"],
      rule: ["no duets after {date}", "one (1) song per {Founder}", "no {adj} key changes without a licence", "the {Y} rule about {tune}", "silence between songs, strictly"],
      sections: ["history", "culture", "reception", "seealso"],
    },
    {
      id: "payphone",
      lead: [
        "{Wc} is a {adj} payphone in {City}, installed in {Y} at {location}. It has not worked since {Y2}.",
        "Erected by {Founder} in {Y} to serve {employees} commuters, {Wc} now serves as {adj} street furniture.",
        "The {Y} removal attempt on {Wc} failed {N} times. {Mag} called its survival \"{quote}\"; the {City} council {respout}.",
        "{Wc} accepted {N} currencies, {N2} of them obsolete, and produced {adj} results on the {N}th attempt.",
        "The handset of {Wc} has been {adj} since {Y}. {Founder} calls it {score}/10; {Plaintiff} has filed to have it {maintainout}."
      ],
      sub: " colloquially known as \"{Nick}\",",
      location: ["outside the {adj} laundromat", "the corner nobody crosses anymore", "the {Y} bus shelter, demolished twice", "the lobby of a building that {megaend}", "the {City} car park, by the {disaster} pothole"],
      sections: ["history", "legacy", "criticism", "seealso"],
    },
  ],

  // ---------- shared section templates ----------
  sections: {
    sponsor: {
      title: "Sponsorship",
      paras: [
        [
          "{Wc} is sponsored by {Other}, a product {Founder} endorses at the {Y} mark of every episode.",
          "The sponsor read lasts {N} seconds longer than the segment it interrupts, and the whole thing has been described as {adj}.",
          "Listeners of {Wc} can skip the ad, but {Mag} reported that {N2}% do not, mostly because they have forgotten how.",
        ],
        [
          "In {Y}, {Wc} took money from {Mega} to promote {thing}. {Plaintiff} called this {adj}; {Founder} called it {adj}.",
          "The sponsorship ended after {disaster}, and {Wc} issued a statement that {statementout}.",
          "A replacement deal with {Other} lasted {N} episodes before {respout}.",
        ],
        [
          "The most {adj} sponsor of {Wc} was {Nick}, which paid ${N}K and received {N2} complaints.",
          "Every episode closes with a line so {adj} that fans now greet each other with it, whether or not they have heard the show.",
          "{Mag} ranked the {Wc} ad reads {score}/10 for commitment and {N}/10 for restraint.",
        ],
      ],
    },
    operation: {
      title: "Operation",
      paras: [
        [
          "{Wc} runs on {N} staff, {N2} shifts, and one {adj} rota that has not been right since {Y}.",
          "Peak hours at {Wc} are {adj}, and {employees} people navigate them with the confidence of {gripe}.",
          "The {Y} operating manual for {Wc} was {struggle}; the {Y2} manual is a photograph of the first one.",
        ],
        [
          "Supply at {Wc} arrives from {City2} three times a week, {adj} times when it actually arrives.",
          "A {disaster} in {Y2} halted operations for {N} hours; {rescue}, and the {adj} schedule resumed.",
          "{Mag} described the logistics of {Wc} as \"{quote}\" and asked no follow-up questions.",
        ],
        [
          "Staff turnover at {Wc} is {adj}: {employees} hired in {Y}, {N2} still there in {Y2}.",
          "The break room contains a {adj} microwave that {disaster} and one (1) chair nobody trusts.",
          "Training at {Wc} takes {N} days, {N2} of which are spent looking for {thing}.",
        ],
      ],
    },
    culture: {
      title: "Cultural impact",
      paras: [
        [
          "{Wc} has become shorthand for {adj} behaviour in {City}, appearing in {N} memes and one very sincere mural.",
          "{Mag} ran a {adj} feature on {Wc} titled \"{quote}\"; readers {respout}.",
          "A {Y} documentary about {Wc} won {N} awards and {N2} complaints filed with {Plaintiff}.",
        ],
        [
          "Fans of {Wc} gather each {date} to {gripe} in an organised, {adj} fashion.",
          "The {adj} catchphrase originating from {Wc} has been {maintainout} by {Founder}.",
          "{Wc} was referenced in {N} television episodes, {N2} of them entirely by accident.",
        ],
        [
          "Merchandise from {Wc} includes {thing} and a {adj} tote that {gripe}.",
          "In {Y}, {Wc} was voted the {adj} thing to happen to {City} all year, narrowly beating {disaster}.",
          "Scholars at {Mag} have described the {Wc} phenomenon as \"{quote}\" and then left the room.",
        ],
      ],
    },
    architecture: {
      title: "Architecture",
      paras: [
        [
          "{Wc} was designed by {Founder} in {Y} in the {adj} style, a choice {Mag} called \"{quote}\".",
          "The building occupies {N} square metres and one {adj} loading dock that {gripe}.",
          "Originally {Y} in colour, the facade was repainted {N} times before the {City} council {respout}.",
        ],
        [
          "The {Y} plans for {Wc} survive in the {City} archive, along with {N} revisions and a {adj} note reading \"do not\".",
          "Structurally the building is {adj}: it has stood since {Y} and argues with the weather about it.",
          "{Mag} described the interior as \"{quote}\" and the exterior as the part you photograph.",
        ],
        [
          "A {disaster} in {Y2} damaged the east wing; {rescue}, and the repair was {adj}.",
          "Access to {Wc} is via {N} entrances, only {N2} of which are unlocked, {adj} of which are signposted.",
          "The {Y} refurbishment cost ${N}K and added a {adj} stairwell that {gripe}.",
        ],
      ],
    },
    schedule: {
      title: "Hours and schedule",
      paras: [
        [
          "{Wc} publishes its hours {date}, then observes a completely different set.",
          "The posted schedule of {Wc} has been {adj} since {Y}. {Founder} insists it is accurate and {respout}.",
          "Opening times at {Wc} vary by {N} factors, the largest of which is {disaster}.",
        ],
        [
          "Peak capacity at {Wc} is {employees} people; off-peak it is {N2} people and one {adj} intern.",
          "{Mag} visited {Wc} {N} times during stated hours and was admitted {N2} times.",
          "The {Y} timetable revision {Wc} {gripe} and has been described as {adj} ever since.",
        ],
        [
          "Closures at {Wc} are announced {date} and take effect immediately.",
          "A {adj} holiday schedule applies from {Y2}, during which {Wc} is {gripe} and the phone goes unanswered.",
          "Staff report the real hours are whenever {Founder} remembers, which {Mag} called \"{quote}\".",
        ],
      ],
    },
    menu: {
      title: "Menu",
      paras: [
        [
          "The {Y} menu of {Wc} lists {N} items, of which {N2} are {thing} and one is {adj}.",
          "Prices at {Wc} are {adj}: everything costs the same amount and nobody will say what that amount is.",
          "{Mag} described the selection as \"{quote}\" and asked for the item with no description.",
        ],
        [
          "Seasonal specials at {Wc} rotate every {N} weeks and include {thing}, {thing0}, and {gripe}.",
          "The house recommendation is whatever {Founder} is having, which is {adj}.",
          "A {Y} price rise of ${N}K caused {Plaintiff} to {respout} and {Wc} to {statementout}.",
        ],
        [
          "Allergy information at {Wc} is {adj}: it exists, it is laminated, and it is wrong.",
          "The most ordered item has been {thing} since {Y}; the least ordered is {adj} and still on the board.",
          "Reviewers agree the menu at {Wc} is {score}/10 for ambition and {N}/10 for legibility.",
        ],
      ],
    },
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
        [
          "Archives from {Y} show {Wc} {origin}; the filing fee was ${N}K and {backer} {backout}.",
          "The {Y2} pivot into new markets doubled headcount and {growth}.",
          "{Mag} ran a three-part series titled \"{quote}\"; part two never shipped.",
        ],
        [
          "A {disaster} in {Y3} destroyed the original {origobj}; {rescue}, and the rebuild was {mood}.",
          "By {Y3} the {City} office {growth} — {Mag} has {respout} about the expansion ever since.",
          "Company lore insists the {Y} minutes after {origin} are classified; {Founder} calls them \"{founderquote}\".",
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
        [
          "The {Y3} roadmap promises the {Addon} and one product nobody requested; {Mag} called it \"{prodquote}\".",
          "Bundles now ship {feature1} with every {Product}, a decision {Wc} {maintainout}.",
          "Discontinued: the {Product2}, {recallreason} — collectors {respout}.",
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
        [
          "Asked for comment, {Wc} sent \"{statement}\", which {statementout}; {Plaintiff} sent {response} anyway.",
          "The {Y3} apology tour {respout} and ended with {Wc} {response}.",
          "Internal chat logs, leaked in {Y2}, show \"{quote}\" used {N} times in the week before {disaster}.",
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
        [
          "Aggregators list {Wc} at {score}/10; the {N} user reviews include {N2} from {Founder} and {N3} from nobody at all.",
          "{Mag}'s verdict — \"{revquote}\" — was quoted in {N} marketing emails, {statementout}.",
          "Sales figures {growth}, which {Wc} credits to \"{quote}\"; analysts credit {foodjoke}.",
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
        [
          "Prototype one ran on {power}; prototype two ran on {power} and {disaster}.",
          "{Director} hired {N} artists, {N2} engineers, and one consultant who {devwork}.",
          "The {Y} vertical slice {cutfate}, and the team stayed {mood} about it for {N} months.",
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
        [
          "Side objectives include {objective} and a hidden {feature2} that {f3desc}.",
          "New Game+ swaps {hazard} for {hazard} with {adj} opinions about it.",
          "The {mode} mode unlocks after {N} hours; {modeDesc} — permanently.",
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
        [
          "Birth records list {date} in {City}; {School} has {respout} about the discrepancy since {Y}.",
          "{Wc}'s {subject} thesis at {University} runs {N} pages and ends mid-{disaster}.",
          "Family lore holds that {parents} once {event} — the {City} archive confirms neither, which {Mag} called \"{quote}\".",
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
        [
          "A {Y} keynote titled \"{quote}\" has {N} views and {N2} formal objections.",
          "The {firstjob} era ended {firstjobout}; {Mag} later ran \"{critique}\" about the whole arc.",
          "Current net worth: ${N}, {N2} unread emails, and one {adj} memoir in progress.",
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
        [
          "The {Y3} update shipped {feature1} and removed {feature2}; {Mag} called it \"{prodquote}\" and users {respout}.",
          "Hidden flags include a {mode} mode that {f3desc}; it has been {defaultdesc} since {Y}.",
          "The {Y2} changelog runs {N} pages, {N2} of which are apologies.",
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
        [
          "{Crackpot} maintains a live spreadsheet of {N} proofs; {N2} are {evidence2} and one is {foodjoke}.",
          "When {debunk}, believers answer with {counter} — a response that {counterout}.",
          "A {Y} documentary promised footage; it {legacydesc} and aired nothing.",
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
        [
          "Street vendors in {City} serve {W} {serving}; the {City} health board has {respout} about it since {Y}.",
          "The {Y} standard, set by {Mag}, requires {ingredient1} and exactly {N} minutes of {prepstep}.",
          "Attempts to {variant} have {disaster} twice; purists {purist}.",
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
        [
          "Verse two escalates: \u201c{lyric2}\u201d — {Mag} refused to print it, so {Wc} printed it on merchandise instead.",
          "The outro loops \u201c{lyric}\u201d for {N} minutes; live recordings show the crowd {respout} by minute three.",
          "Crowd-sourced annotations run {N} deep, {N2} of them arguing about the same {foodjoke}.",
        ],
        [
          "A radio edit replaces one line with \u201c{lyric2}\u201d, which {statementout}.",
          "The official {Country} translation reads \u201c{lyric}\u201d and is considered {adj} by scholars.",
          "Karaoke machines ship the wrong lyrics on purpose; regulars {respout}.",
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
        [
          "In {Y3}, {Wc} entered the permanent collection of the {City} museum, next to {popref}.",
          "Scholars still {respout} over whether {Wc} was {legacydesc}; the {Mag} consensus is \"{quote}\".",
          "Its last public statement, from {Y3}, was \"{statement}\" — {statementout}.",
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
        [
          "A {Y3} plush of {Wc} sold out in {N} minutes; resale prices {growth}.",
          "{Studio} referenced {Wc} in a cutscene that {cutfate}; fans found it anyway.",
          "The official account posted once in {Y2} — \"{quote}\" — and has {respout} since.",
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
        [
          "An open letter organized by {Plaintiff} collected {N} signatories, {N2} of whom were {Founder}.",
          "{Mag} editorialized that {Wc} {critaction}; the reply {respout} and the correction {statementout}.",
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
        [
          "The {Y3} ruling declared {legalissue} \"technically permissible\", a phrase the {Country} bar association {respout}.",
          "Settlement terms remain sealed; {Plaintiff} {response} anyway, which {respout}.",
          "Court costs reached ${N}, {N2} of which were billed to {disaster}.",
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
        [
          "The {Y} census recorded {W} as {spelling}; the clerk {origin} and was transferred.",
          "Trademark watchers list {N} variants of the name, including {spelling} — all of which {spellout}.",
          "The offline dictionary still defines {W} as \"{quote}\".",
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
        [
          "The {Y3} refresh kept {designbit} and added {feature3}; reviewers {respout}.",
          "Focus groups described the look as \"{quote}\"; {Wc} printed it on the box.",
          "Service manuals recommend {feature1} and {adj} patience.",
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
        [
          "After {N} reports of {disaster}, {Other} added {feature3} and a warning label longer than the manual.",
          "Certification marks on the {Wc} chassis include {safety}; the {Country} importer {respout}.",
          "The {Y3} recall notice lists {recallreason} — and, in fine print, {safety}.",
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
    "the bread that started it all", "an algorithm that got promoted", "Shapey (via diary)", "the night shift (collectively)",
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
    "Tophat Holdings (5000 Robux and counting)", "Purple Band Audio", "The Nightshift Group", "Objection! Legal (ironic)",
  ],
  cities: [
    "Tabula Mines, Ontario", "Mochi Springs", "Void City", "Breadsburgh",
    "Cleveland (the timeline where it's good)", "Glaçir", "New Redux",
    "Objectville", "Halfway, Nevada", "The Bunker Under Wisconsin",
    "Pallet Town (legally distinct)", "Rage Falls", "Sideways",
    "Cool Kid's Terminal (stolen)", "The Chapter6 Dimension", "Funk1d's Last Known Address",
    "Mochiopolis", "Breadsburgh Heights", "The Parking Lot Behind the Reactor", "Sideways-on-Sea",
  ],
  countries: ["Canada", "the Netherlands", "Lichtenstein (the loud one)", "Turkey", "a disputed region of the internet", "Tumore (hard mode)", "the chapter 6 dimension", "Breadsylvania", "the Sideways Customs Union", "Greater Void (observer state)"],
  studios: ["Cube Interactive", "Haydee-adjacent Studios", "Tabula Mines Softworks", "Bread Engine Team", "Lux Studios (the lux one)", "Studio Studio", "Mango Works", "Bucket Entertainment (uncredited)", "Hell Spin Games", "Filing Cabinet Films", "The Nightshift Collective", "Applesoft Interactive (litigious)"],
  publishers: ["Applesoft Publishing", "Brain Liquidation Inc. Games", "The Bread Foundation", "Valve (they owed a favor)", "Nobody (self-published)", "The Bread Union (LLC)", "Panicking Corp Media", "the void (underground, literally)"],
  directors: ["obj", "jbo (in the reactor)", "evil lux", "Half a Braincell", "a mysterious figure known only as 'the bucket'", "HELLK1DD (uncredited)", "the stolen command panel", "Woya (post-sandwich)", "three raccoons (co-directing)"],
  mags: [
    "PC Gamer", "Famitsu", "Bread Monthly", "The Tabula Times",
    "Journal of Questionable Economics", "Object Weekly", "Nature (the tabloid one)",
    "CPU Monthly", "Mango Enthusiast", "The Filing Cabinet Review",
    "The Object Daily", "Bread Enthusiast Weekly", "Journal of Sideways Studies", "Mango Monthly",
    "Cool Kid Quarterly", "The Devil's Advocate (Tumore edition)", "Admin Panel Insider",
    "Sideways Weekly", "Journal of Mango Studies", "The Bread Enquirer", "Void City Gazette (tri-weekly, allegedly)",
  ],
  plaintiffs: ["Applesoft", "The Bread Foundation", "a class of confused shareholders", "the state of Nevada", "Pigeons United Local 42", "Big Clock", "the mango that gained sentience", "a subscriber who read the EULA", "the night shift"],
  crackpots: ["Woya", "an anonymous blogger known only as 'truthseeker_1987'", "the Tabula Mines Insiders", "a fax machine that kept sending", "Celsius", "C00LK1DD (posting from the admin panel)", "HELLK1DD (posting from hell)", "the unionized filing cabinets", "a pigeon with a blog"],
  nicknames: ["the Big One", "BLC", "that bread company", "the Liquidator", "Object Inc.", "the thing your dad works at", "the loaf that won't leave", "big sideways energy", "the shareholders' mistake", "thing #4", "the cool kid (self-appointed)", "the one with the panel", "little hell", "the impersonator", "the bread people", "steve's other job", "the objection", "the reason the CEO is missing"],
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
    "filing this conversation as evidence",
    "we have investigated ourselves and found ourselves delightful",
    "the bread is a metaphor (it is not)",
    "please hold, the CEO is missing",
    "sideways is not a phase",
    "it was in the group chat",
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
    "the printers achieved awareness and immediately resigned",
    "a formal objection was filed against the building",
    "the whole dept. was moved to the void (by mistake)",
    "the new logo was just the old logo sideways",
    "someone uninstalled the bread",
  ],

  // ---------- see also / categories / misc ----------
  // ---------- new-section pools ----------
  legacydesc: [
    "the most important thing nobody asked for",
    "a turning point disguised as a mistake",
    "proof that consistency is optional",
    "the reason the filing cabinets unionized",
    "unreasonably influential for something so cursed",
    "the reason your uncle says that phrase",
    "studied in {N} classrooms, ignored in {N2} more",
  ],
  legacydesc2: [
    "genius, a breakdown, or both at once",
    "ahead of its time and behind on rent",
    "an accident that kept paying rent",
    "inevitable in hindsight, inexplicable in practice",
    "the correct answer to a question nobody asked",
  ],
  popref: [
    "three sitcoms, one dating show, and a documentary nobody streamed",
    "a background gag in {Wc}'s own merchandise",
    "at least four memes and one official denial",
    "a cutscene in a game that was never announced",
    "the void's group chat, permanently",
    "a coupon book nobody redeemed",
    "a background character in two reboots",
    "the reason one (1) catchphrase exists",
  ],
  foodjoke: [
    "free bread (it was not free)",
    "commemorative mangoes",
    "a bread fountain that has been condemned twice",
    "the cheese wheel nobody is allowed to touch",
    "one (1) artisanal regret",
    "the sample platter that started the {disaster}",
    "leftover {W} (reheated, defiantly)",
  ],
  critique: [
    "The {W} Problem: A Thread",
    "Why {Wc} Was a Mistake (We Asked Nobody)",
    "Against {W}",
    "{Wc} and the Death of Common Sense",
    "So You Think You Can {Wc}?",
    "Enough: A {Wc} Reckoning",
  ],
  critaction: [
    "regularly exceeds the legal limit of nonsense",
    "has never once read its own terms of service",
    "operates on vibes and a prayer",
    "cannot pass a self-check without a lawyer present",
    "owes the word 'product' an apology",
    "is legally required to add a disclaimer to this sentence",
  ],
  legalissue: [
    "unauthorized use of the bread aesthetic",
    "copyrighting a color that already existed",
    "sidewaysloading without a license",
    "emotional damages caused by the boot sound",
    "filing an objection against an objection",
    "patenting the concept of a Tuesday",
    "using {Wc} as a verb without permission",
  ],
  legalend: [
    "paying everyone in bread futures",
    "hiring the plaintiff's lawyer and doubling the salary",
    "settling out of court for an undisclosed loaf",
    "promising to never do it again (they did it again)",
    "issuing an apology in the form of a receipt",
  ],
  etym: [
    "an old word meaning \"the thing that will not leave\"",
    "a typo in the original charter that nobody corrected",
    "a fax transmission that arrived half-legible",
    "the sound the void makes when it is thinking",
    "a bread brand discontinued in {Y}",
    "an acronym that was never expanded",
    "a misread shipping label from {City}",
    "three (3) syllables too many",
  ],
  spelling: [
    "{W} (archaic)",
    "the original {W}",
    "{W}e",
    "w{W}",
    "{W} (do not spell it like that)",
    "{W}²",
    "{W} (as filed)",
  ],
  spellout: [
    "confused translators for decades",
    "appears on no official document ever filed",
    "is how the archivists still write it at 3am",
    "has started at least {N} edit wars",
    "is technically misspelled in the trademark",
  ],
  designbit: [
    "a chassis held together by confidence and one wercs screw",
    "the industry-first sidewaysloading port",
    "a mango compartment that is not a feature but ships anyway",
    "an interface that makes sense after the third panic",
    "bgr lighting, because rgb was too honest",
    "a power button that requires commitment",
    "vents shaped like the logo (cooling is secondary)",
  ],
  safety: [
    "moderate risk of filing a formal objection at yourself",
    "a nonzero chance of becoming the CEO's problem",
    "enough side effects to fill a warning label twice",
    "the standard amount of dread",
    "a small print section in a large font",
    "one (1) documented case of {disaster}",
    "may contain traces of {thing0}",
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
    "Sidewaysloading for Beginners, Vol. II — Nobody",
    "The CEO's Whereabouts (Vol. 13) — Still Unresolved",
    "Bread and Consequences — The Bread Foundation",
  ],
  banners: [
    "This article needs additional citations for verification.",
    "The neutrality of this article is disputed.",
    "This article's factual accuracy is disputed.",
    "This article may be too long to read comfortably.",
    "This article is written from the point of view of the void.",
    "This article relies excessively on vibes.",
    "This section's facts were sourced from a napkin.",
    "An editor involved in this page is currently missing.",
    "This article was translated sideways and it shows.",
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
    "we don't do down, we don't do up, we do sideways",
    "objection! (to the heartbreak)",
    "bread gang, rise (slowly, it's proofing)",
    "the void said follow back and i believed it",
    "horizontal logistics is a state of mind",
    "please panic (it's the chorus)",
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
    "filed your number under 'later' (there is no later)",
    "left on seen by the mango pipeline",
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
    "{Wc} is what happens when {A} meets {B} and neither blinks — {adj}, {employees} witnesses, zero refunds.",
    "Researchers combined {A} with {B}; the {adj} result {disaster} and has {employees} followers since {Y}.",
    "Neither {A} nor {B} will claim {Wc}; {Mag} called it \"{quote}\", and the statement {respout}.",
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
    "Sponsored — Sideways Stan's Used Sideways: all our cars arrive at an angle.",
    "Sponsored — The Tophat Clan: membership starts at 5000 Robux (your bank account will feel it).",
    "Sponsored — Pigeons United Local 42: coo now, negotiate later.",
    "Sponsored — Steve's Second Job: he's everywhere, he's tired.",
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
    "public domain (sideways)",
    "the void's terms (they change)",
    "dual-licensed, dual-confusing",
  ],
  power: [
    "one (1) mango",
    "12 reactors",
    "sidewaysloading",
    "pure spite",
    "a wall outlet (respectable)",
    "the void (void warranty voided)",
    "two (2) mangoes in series",
    "an extension cord with ambition",
    "the night shift (unpaid)",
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
    "Tophat (purple-banded)", "Nightshift (unpaid)", "The Mango Pipeline (flow state)", "Sideways Stan",
    "The Unionized Filing Cabinets", "Bread Futures", "Horizontal Logistics GmbH", "The Number 6 (retired)",
    "Form 27-B", "Please Panic (disambiguation)", "The Bench Where the CEO Sat",
  ],
  categories: [
    "{W} stubs", "Articles with a vibes-based citation", "Unverified",
    "Pages that argue with the reader", "Everything",
    "Articles too cursed to delete", "Corporate nonsense",
    "Things that exist allegedly", "Articles needing a nap",
    "Hidden categories: definitely real",
    "Articles written at 3am", "Pages that talk back",
    "Articles with missing CEOs", "Pages filed sideways",
    "All bread-related incidents", "Articles that object to being categorized",
    "Pages sourced from a napkin", "Pages currently under formal objection",
  ],
  ipa: [
    "/ˈ{W}.ˈɛks/", "/wɪˈkɪʃ/", "/ˈdʌb.əlˌjuː/", "/ˌkɔːɹ.ˈpoʊ.ɹət/",
    "/ˈbrɛd.ɪt/", "/əˈbʌs.ɪd/", "/ˈsid.weɪz/", "/ˈmæŋ.ɡoʊ/",
    "/nəˈn.səns/", "/ˈoʊ.bɪ.dʒɛkt/",
  ],

  // ---------- fake IPA building blocks (used by article.js fakePron) ----------
  // letters get chunked into phoneme-ish syllables, vowels get swapped per word
  // shared gripe: many types say "and the queue that {gripe}" without owning
  // a gripes pool (only transit defines its own, which still wins via subs)
  gripe: [
    "arriving only after you stop needing it",
    "being described as fine by everyone who has never used it",
    "the one wheel that always squeaks",
    "queueing for the privilege of queueing",
    "the signage pointing at the last place you already looked",
    "an opening hours sign written in optimism",
    "the automatic doors deciding you are furniture",
    "being called 'the other one' by {City}",
    "the lift stopping at every floor but yours",
    "a one (1) star review that reads like a cry for help"
  ],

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
    nat: ["Canadian", "American", "Dutch (the loud one)", "tabula-mines-born", "void-touched", "unreasonably calm", "bread-adjacent", "formerly a username"],
    event: [
      "inventing sidewaysloading on a dare",
      "the Great Filing Cabinet Incident of {Y}",
      "a fax that would not stop sending",
      "accidentally founding Brain Liquidation Inc.",
      "the Bread Enrichment of {Y}",
      "one (1) roundabout-related misunderstanding",
      "the night the printers unionized",
      "a mix-up at the mango depot",
    ],
    // videogame lead
    plat: ["the TurboGaz 9000", "PC (it runs, mostly)", "a jailbroken graphing calculator", "the Cube, technically", "whatever Applesoft is shipping this year", "the void (console deal pending)", "a smart fridge (barely)"],
    // food lead
    region: ["Tabula Mines", "the greater Breadsburgh area", "void-adjacent", "the fictional Midwest", "Sideways", "the Bunker district", "the mango belt"],
    // history
    origin: [
      "was assembling filing cabinets in a garage when it hit them",
      "got the idea during a bread shortage and never recovered",
      "tried to solve a math problem sideways and accidentally made a company",
      "answered a fax from 1987 and things escalated",
      "was dared by jbo and took it way too far",
      "found a mango pipeline schematic in a cereal box",
      "won the company in a bet nobody remembers making",
    ],
    origobj: ["product", "headquarters", "logo", "business plan", "first shipment", "nameplate", "one (1) stapler"],
    origstate: [
      "a prototype held together with tape and optimism",
      "sold to a raccoon for reasons still unclear",
      "lost in the mail until {Y}",
      "technically a drawing on a napkin",
      "functional exactly once",
      "borrowed from the office next door",
      "the only copy, allegedly",
    ],
    backer: ["The Bread Foundation", "a confused angel investor named Steve", "Brain Liquidation Inc. (they wanted first pick)", "jbo, from inside the reactor", "the Tophat Clan", "a vending machine with a credit line", "an inheritance nobody claimed", "the night shift's tip jar"],
    founderquote: ["we had no plan and honestly that was the plan", "it was that or go back to the filing cabinet", "sideways is a direction too", "i just wanted some bread", "obj told me to", "we ran it by the void and the void said sure", "in hindsight, less mango"],
    megaout: ["could not agree on a font", "merged again out of confusion", "ran on vibes and one extension cord", "held a single meeting that lasted {N} weeks", "produced exactly one sandwich shop", "argued about the logo until {Y}"],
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
      "someone brought an outside loaf to the reserve",
      "the committee dissolved before its first meeting",
    ],
    claim2: [
      "the company had been charging for air",
      "the product was three bread recipes in a trenchcoat",
      "the board had never actually met",
      "the whole roadmap was copied from a napkin",
      "the sidewaysloading patent was drawn on a placemat",
      "the warranty was written in disappearing ink",
      "the recall notices arrived after the explosions",
    ],
    scandal2: [
      "the accounting department was one guy named Steve",
      "the quality lab was a cardboard box with a sticker",
      "{N}% of shipments were the same mango",
      "the compliance file was written in crayon",
      "the CEO's office has been empty since {Y}",
      "the safety inspector was a mannequin",
      "the whole quarter was one long typo",
    ],
    // development
    cutfate: ["was cut when the toaster refused to cooperate", "lived on in a fan patch", "was removed for being too fun", "surfaced years later in a leak", "was quietly shipped anyway"],
    // gameplay
    playerobj: ["a deeply tired delivery driver", "an unpaid intern with a flashlight", "a pigeon with union benefits", "whatever is left of the night shift", "a sentient filing cabinet", "a courier who picked the wrong route", "one (1) overqualified intern"],
    objective: ["deliver bread across a hostile city", "escape the reactor before jbo notices", "file exactly {N} forms before dawn", "collect every mango in the level", "reach the exit that keeps moving", "return the library book from {Y}", "outlast the objection hearing"],
    hazard: ["the floor, mostly", "an aggressive auto-correct", "patrolling bread golems", "a slowly rising tide of jam", "obj's judgment", "a queue that never moves", "the good stapler (in the wrong hands)"],
    system: ["favor", "bread", "sideways", "filing", "panic", "mango", "objection"],
    mode: ["photo", "hardcore", "bread", "janitor", "turbo", "archival", "nightshift"],
    modeDesc: ["you to take screenshots with no UI", "playing with the lights off", "an infinite supply of bread", "jbo to yell at you in real time", "the pigeons to unionize", "everything to cost more mangoes", "one (1) life and no saves"],
    // early life
    parents: ["two very tired accountants", "a filing clerk and a vending machine", "the Tophat Clan (it's complicated)", "a family of competitive faxers", "nobody, technically — the records were lost", "a night shift and a day shift"],
    School: ["Tabula Mines Public School", "Void City Technical", "the Bunker Under Wisconsin Academy", "Breadsburgh High", "a homeschool run by a fax machine", "the Mango Institute (kindergarten annex)"],
    schoolevent: ["they were caught teaching classes sideways", "they started a club that only filed things", "they reorganized the entire cafeteria by color", "they got banned from the computer lab twice", "they once corrected the teacher about the number 7", "they unionized the recess schedule"],
    subject: ["applied bread science", "horizontal logistics", "theoretical filing", "mango hydraulics", "hostile architecture", "objection studies", "the history of one (1) roundabout"],
    University: ["the University of Sideways", "Tabula Mines Polytechnic", "Objectville State", "Glaçir Institute of Technology", "Breadsburgh Community College", "the Nightshift Academy (evenings only)"],
    uniout: ["graduated top of a class of one", "dropped out to answer a fax", "was asked to leave after the filing incident", "majored in chaos, minored in bread", "never technically enrolled", "transferred sideways, never transferred back"],
    // career
    firstjob: ["filing clerk", "mango inspector", "bread sampler", "night-shift fax operator", "junior sideways engineer", "professional line-stander", "the person who refills the sample platter"],
    // features
    feature1: ["a package manager that argues with you", "a window manager powered by pure spite", "an included desktop pet", "a boot sequence longer than most movies", "a clipboard that remembers"],
    feature2: ["a built-in bread dispenser", "a screensaver with a plot", "a filing cabinet that follows you", "an alarm that sounds like jbo", "a widget that judges the weather"],
    feature3: ["filesystem that remembers what you did", "widget that only shows Void City weather", "assistant that judges your dotfiles", "theme engine with one (1) theme", "update notifier with stage fright"],
    // catch-all for future template typos — only fires when a key is truly
    // unknown, so a raw {brace} still can never reach the page
    misc: ["a bread-related development", "something involving filing cabinets", "obj, probably", "sideways, somehow", "the usual mango incident", "jbo's fault", "one (1) roundabout", "a formal objection", "the night shift, allegedly"],
  },

  // ---------- fillers ----------
  months: ["January", "March", "May", "September", "November", "Febtember", "the mango month"],
  dates: ["March 14", "July 4", "October 31", "February 29", "a Tuesday the 13th", "the second Tuesday of {Y}", "whenever the CEO returns"],
  things: ["filing cabinets", "bread futures", "mango derivatives", "hostile takeovers", "sideways protocols", "objection paperwork", "one (1) roundabout", "the good stapler"],
  backout: ["vanished under mysterious circumstances", "was spent entirely on a sign", "was returned, unopened, in 1997", "turned out to be Monopoly money", "was invoiced to the wrong void", "bought one (1) mango and change"],
  struggle: ["marked by existential dread and mild catering issues", "mostly fine, all things considered", "an unbroken string of Tuesdays", "a masterclass in improvised everything", "documented, then lost in filing"],
  growth: ["quadrupled its bread reserves", "gone viral for all the wrong reasons", "acquired three competitors and one sandwich shop", "doubled headcount and halved the plan", "grown past the point of oversight"],
  rescue: ["a mysterious investment from an unnamed fax machine saved the day", "the intern found the missing decimal point", "a bread surplus arrived at the last second", "the CEO returned from wherever, briefly", "somebody unplugged it and plugged it back in"],
  megaend: ["spun off into seven smaller, equally confused entities", "was dissolved during a particularly long lunch", "collapsed the moment someone read the contract aloud", "merged with its own filing cabinet", "won a prize nobody remembered entering"],
  mood: ["cautiously breaded", "quietly furious", "somehow profitable", "optimistic against all evidence", "deeply, professionally tired"],
  recallreason: ["after reports of {W} catching fire while being looked at", "due to a labeling error that read 'do not eat' on an edible product", "because the {Y} batch was mostly confidence", "following {N} complaints filed sideways"],
  casedest: ["was settled out of court for an undisclosed amount of bread", "ended in a mistrial when the judge started laughing", "is still ongoing in the court of public opinion", "was dismissed on a technicality ({W})", "took {N} years and one (1) apology"],
  statement: ["We take this very seriously and have formed a committee to form a committee", "It was Tuesday, we all make mistakes", "The bread is fine. The bread has always been fine", "We have reviewed the footage and the footage was sideways", "No comment (this is the comment)"],
  statementout: ["did not calm anyone", "raised twelve more questions", "was immediately screenshotted", "became the headline on its own", "was filed under 'admissions'"],
  response: ["firing the committee that was forming a committee", "launching a rebrand to a slightly different shade of beige", "sending a strongly worded fax", "announcing an investigation into the announcement", "changing one (1) letter of the logo"],
  respout: ["backfired spectacularly", "was received with polite confusion", "became a meme within the hour", "was ignored by everyone involved", "triggered a second, louder response"],
  fanres: ["mixed, with strong opinions on both sides of the keyboard", "overwhelmingly positive, possibly by bots", "tepid but persistent", "loud in both directions", "quietly devoted, publicly embarrassed"],
  petition: ["add a second bread reserve", "un-release the patch", "let the pigeons unionize", "bring back the {Y} logo", "acknowledge {W} in writing"],
  revquote: ["a bold experiment in {thing0}", "exactly what it says on the tin, and that's the problem", "the most game of all time", "beautiful, broken, and breaded", "an experience, technically", "the kind of {thing0} that files its own objections"],
  devwork: ["worked in a windowless room above a bakery", "iterated for {N} years on a prototype made of cardboard", "ported the engine twice after coffee-related incidents", "shipped a build from a laundromat", "argued about fonts for {N} sprints"],
  devquote: ["we knew we had something when the toaster caught fire", "the bug became the feature and we just leaned in", "it shipped when we got tired", "the spec was a napkin and the napkin was right", "we tested it on the void first"],
  cutfeature: ["cut content backlog", "infinite bread glitch", "working sense of shame", "multiplayer mode", "the tutorial", "a settings menu that worked"],
  view: ["third-person", "top-down", "over-the-shoulder", "haunted first-person", "sideways (camera's choice)"],
  sysdesc: ["rewards exploration and punishes confidence", "remembers every mistake you've ever made", "is just a spreadsheet with ambition", "keeps a grudge, compounding", "explains nothing and judges everything"],
  firstjobout: ["before being asked to leave politely", "during the great filing incident", "while secretly moonlighting as a fax machine", "until the bread shortage of {Y}", "for exactly one (1) Tuesday"],
  breakthrough: ["they invented the sideways file transfer", "a bread shortage created an unexpected market", "the algorithm guessed right exactly once", "a wrong number reached the right investor", "the prototype survived {disaster}"],
  careerout: ["served on {N} boards and {N2} committees that do not exist", "authored the definitive book on the subject, then disowned it", "retired, unretired, and retired again", "consulted for {N} companies, {N2} of them fictional", "lectured sideways for {N} semesters"],
  f3desc: ["refuses to work on even-numbered days", "has strong opinions about fonts", "only displays the weather in Void City", "plays one (1) sound, forever", "requires a password nobody wrote down"],
  patchdesc: [
    "each one fixing a bug introduced by the last",
    "including one that made the boot sound louder",
    "one that reverted the previous patch",
    "and one for luck",
    "one that quietly changes the licence text",
    "a hotfix for the hotfix that hotfixed the hotfix",
    "three cosmetic fixes and one regression",
    "one that renames a menu nobody uses",
    "the one everyone waited {N} months for, which changed a colour",
    "a stability update that made {Wc} less stable",
    "one that removes a feature and calls it a simplification",
    "twelve bug fixes, of which {N} were bugs",
    "a patch so small the release notes are an apology",
    "one that finally fixes the thing from {Y}",
    "an update that requires restarting everything twice",
    "one that adds a warning about the previous warning",
    "a security patch for a hole nobody has found yet",
    "the patch that broke {thing} and shipped anyway"
  ],
  defaultdesc: [
    "ships with everything disabled",
    "assumes you know what you're doing (you do not)",
    "greets you with a warning and a shrug",
    "starts in the state you left it (chaos)",
    "opens on the last screen, which was the wrong one",
    "loads a tutorial you cannot skip and did not ask for",
    "comes pre-configured for a {City} office",
    "defaults to {adj}, whatever that means here",
    "asks for permissions before it does anything",
    "restores your settings from a version that no longer exists",
    "begins with a dialog explaining the other dialog",
    "ships with the good options behind three menus",
    "starts muted, which is how you know it respects you",
    "asks whether you want the {Y} layout or the {adj} one",
    "opens at {N}% zoom on a screen it has never seen",
    "requires one (1) acceptance of terms nobody read",
    "boots into a state where the help file is the only working part",
    "remembers your preference and then ignores it"
  ],
  maintainout: [
    "defend as 'a feature'",
    "apologize for annually",
    "have stopped answering emails about",
    "now describe as 'legacy behavior'",
    "call 'working as intended' in a {adj} tone",
    "explain away with a {Y} forum post",
    "blame on {disaster}",
    "describe as 'the {Founder} era'",
    "point to in the documentation as a warning",
    "say was removed in {Y} (it was not)",
    "attribute to a 'known limitation'",
    "handle with a checkbox that does nothing",
    "reference only in the changelog, obliquely",
    "call 'the reason we have a support page'",
    "treat as a {adj} tradition at this point",
    "answer with a link to another answer",
    "call 'out of scope' since {Y}",
    "quietly move to a different menu"
  ],
  evidence1: ["a blurry photograph of a filing cabinet", "the same three numbers written on a napkin", "a fax from 1987", "a screenshot of a screenshot", "one (1) unexplained mango"],
  evidence2: ["the fact that nobody can prove it wrong", "an uncomfortable number of coincidences", "the moon (circumstantially)", "a receipt nobody remembers making", "the pigeons' known movements"],
  debunk: ["the theory ignores basic arithmetic and several forms of cheese", "no one involved has read the manual", "the napkin was a grocery list", "the numbers were typed with the caps lock on", "the whole thing hinges on a typo from {Y}"],
  counter: ["'that's exactly what they want you to think'", "a 40-slide presentation set to ambient music", "simply repeating the theory louder", "an anecdote about a cousin", "pointing at the moon again"],
  counterout: ["ends the conversation immediately", "has never once worked", "is somehow persuasive at 3am", "gets filed as a follow-up", "wins the thread by exhaustion"],
  ingredient1: ["three cups of flour", "one (1) mango", "the good bread", "a filing clerk's tears", "two (2) handfuls of spite", "whatever the recipe says minus one"],
  ingredient2: ["a pinch of spite", "two eggs, aggressively", "baking soda (the negotiator)", "an unreasonable amount of butter", "one (1) form, signed in ink"],
  ingredient3: ["the secret ingredient", "whatever's in the back", "exactly one (1) regret", "a splash of sideways", "the last of the bread reserves"],
  prepstep: ["left to ferment", "argued with", "compressed sideways", "folded exactly {N} times", "left unsupervised for {Y} hours"],
  prepstep2: ["served cold, like the news", "plated dramatically", "handed to the CEO, who is missing", "filed, then forgotten", "presented under a tiny dome"],
  variant: ["differ wildly by region, with the north preferring it upside-down", "all claim to be the original, none are", "exist mainly to start arguments", "changed completely in {Y} and nobody noticed", "are identical except for the label"],
  purist: ["insist on the {Y} method and will not be moved", "have written strongly worded letters about it", "have a whole forum about it", "strike every November about it"],
  nick: ["the Big One", "old reliable", "thing #4 (the sequel)", "the loaf", "sideways"],
};
