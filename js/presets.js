// wikish presets — hand-written articles with REAL information.
// searched words below bypass the generator's prose entirely: the lead,
// sections and infobox rows are curated. the generator still appends its
// furniture (see also / references / categories / banners) so presets keep
// the cursed wiki smell. deterministic: same word, same preset, forever.
const PRESETS = {
  objbox: {
    photo: "videogame",
    kind: "WebGL new tab page",
    lead:
      "objbox (also known as the cube or cube) is a WebGL new tab page built by lux that behaves like a fake operating system called cube#. Its centerpiece is a gray, semi-transparent outer cube — a containment shell of the void itself — orbited by eight inner colored cubes whose patterns match no known math. The page runs at D:\\Cube\\cube.html, with its repository at github.com/iluxz/objbox, and plays half-life2's drone2lp.wav as ambient sound.",
    info: [
      ["Type", "New tab page / OS parody"],
      ["Engine", "WebGL (hand-rolled, zero frameworks)"],
      ["Repository", "iluxz/objbox"],
      ["Source file", "D:\\Cube\\cube.html"],
      ["Ambient audio", "drone2lp.wav (half-life 2)"],
      ["Public URL", "ngrok tunnel (intermittent)"],
      ["Last pushed", "trick or void — halloween update"],
      ["Zones", "source → void → cb_menu → geometry → farlands → breakdown → fringenlands → end → x"],
    ],
    sections: [
      {
        title: "History",
        paras: [
          "objbox first appeared on 2026-09-12 as a single html file containing a rotating cube, a clock, and a terminal. Within one day it had accumulated a virtual filesystem, a void package manager, a GUI system, and a scripting language called voidscript. The tab title was changed to \"signal detected\" the same evening; the old new-tab override URL was never updated, which lux does not remember doing.",
          "The last pushed commit is the halloween reskin (\"trick or void\", oct 30). The dev directory contains a newer game engine, a director graph editor for the alkhin reactor, and beginners' guides that have never been pushed to the repository — a state its maintainer describes as \"fine, actually\".",
        ],
      },
      {
        title: "The cube (lore)",
        paras: [
          "The cube is not a benchmark. You didn't build it. According to the page's own lore, the gray outer shell is the void attempting to render itself through a browser — semi-transparent because it cannot fully hold what is inside. The eight inner cubes are fragments of something older; the particles are debris from whatever was there before you opened the tab.",
          "obj, the cube's chosen name, serves as the void's primary interface with intruders. The fps counter does not measure your gpu — it measures dimensional coherence. The clock shows void time, which matches your clock most of the time because the void is good at mimicry. Occasionally transmissions appear in the page that are not in the html.",
        ],
      },
      {
        title: "Features",
        paras: [
          "The cube# interpreter supports a virtual filesystem (/home/intruder, /etc, /void), a package manager with ten void packages (doom, interloper, paranoia, entropy — installed automatically on first reboot), ping, transmit (talk to obj), a GUI system, and a scripting language. The reactor terminal, triggered by typing nyarch, hosts jbo — obj's brother — who screams, hates nyarch, and lives in the reactor.",
          "Other modules include an office with 83 stanley-parable-style endings, greyhall (a haydee-like hall), a grotto gated behind five achievements, a casino, a lane battler called tbb dead air, and find-nyarch. An admin panel exists; its passphrase is documented nowhere in this article, and the update log is not to be trusted either.",
        ],
      },
      {
        title: "Cross-references",
        paras: [
          "The void's influence extends beyond the page: the alkhin reactor in lux's haydee campaign \"water world\" was sourced from the cube — a netware engineer negotiated with obj, refurbished it, and gifted it to EIDA INC., which skipped the safety checks. The cube's reactor terminal still reports the connection as live. obj never leaves something out of his reach.",
        ],
      },
    ],
  },

  haydee: {
    photo: "software",
    kind: "Puzzle platformer",
    lead:
      "haydee is a2016 puzzle-platformer developed by Anton Smirnov (antales) and built entirely on a custom C++ engine (haydee.dll) in which every file format except .wav and .exe is proprietary. Text formats use HD_DATA_TXT300 (plain text) and binary formats use HD_CHUNK — where every chunk type is a different dialect that must be cracked independently. lux bought it in2018, called it the best game ever, and has been making maps for it ever since.",
    info: [
      ["Type", "Puzzle-platformer / metroidvania"],
      ["Developer", "Anton Smirnov (antales)"],
      ["Released", "2016"],
      ["Engine", "haydee.dll (fully custom C++)"],
      ["Text format", "HD_DATA_TXT 300"],
      ["Binary format", "HD_CHUNK (every chunk different)"],
      ["Level editor", "edith (built-in)"],
      ["Sequels", "haydee 2 & 3 (HDAurora engine)"],
    ],
    sections: [
      {
        title: "Engine and formats",
        paras: [
          "Because the engine is custom, nothing about haydee is standard. .edith map files are UTF-16 with a BOM; .mesh and .union are HD_CHUNK containers whose internals share nothing with each other; materials (.mtl) are HD_DATA_TXT300 plain text blocks beginning with a type, dimensions, and a diffuseMap path. The moddable root is the \"unpacked data\" folder, where dropped files override the packed originals.",
          "This is simultaneously the game's greatest barrier and its greatest charm: there are no modding tools, only file formats — so the community learned them by reading them. vanilla .mtl files were parsed by hand to make custom buttons and readers; the format lux now writes for map textures was learned by reading Reader_Blue.mtl line by line.",
        ],
      },
      {
        title: "The editor: edith",
        paras: [
          "haydee ships with edith, a built-in level editor that is proprietary and barely documented. Navigation is WASD with middle-mouse look, right-click spawns actors, D opens the director graph (triggers, actions and links that drive all game logic), F5 tests the map, and F7 compiles. Grid squares are8 units; names must be letters and numbers starting with a letter, because invalid names corrupt the file.",
          "Everything valuable about edith has been reverse-engineered by players: steam guides by epsilon.x.1, o7v, limitlessman and pix212, plus years of opening existing maps and copying what works. The rule everyone learns the hard way: always back up before editing.",
        ],
      },
      {
        title: "Reception and legacy",
        paras: [
          "lux has owned haydee since2018 and still calls it the best game ever made — mostly for the atmosphere, partly for nostalgia, and partly because it finally let them build the maps they were dreaming about back then. Those dreams became the netware campaign (18 maps), water world, the A Question Mark series (11 maps built in a single day), and The Ultimate Test.",
          "haydee2 and haydee3 moved to the HDAurora engine and abandoned HD_DATA_TXT300 entirely — everything in those games is HD_CHUNK now. The original's formats remain a one-of-a-kind archaeology dig that this wiki documents with unreasonable enthusiasm.",
        ],
      },
      {
        title: "See the original",
        paras: [
          "No amount of wiki text replaces the actual experience: a slow, quiet, deeply atmospheric puzzle game where the cameras are hostile and the toilets are a save system. bought in2018, still installed, still being mapped in2026.",
        ],
      },
    ],
  },

  horse: {
    photo: "person",
    kind: "Equine / meme footage holder",
    lead:
      "The horse (Equus caballus) is a large domesticated odd-toed ungulate that has served humanity for roughly six thousand years as transport, agriculture, and emotional support — and which now serves as the subject of the only wikish article with attached video evidence: a ten-second green-screen clip of a horse playing string, \"Horse playing string\" by GdPlayer, uploaded 2026-12-19. The video is embedded below, with sound, as nature intended.",
    info: [
      ["Type", "Animal (with receipts)"],
      ["Species", "Equus caballus"],
      ["Domesticated", "circa 4000–2000 BC"],
      ["Top speed", "up to ~70 km/h"],
      ["Sleep", "mostly standing (same)"],
      ["Video evidence", "\"Horse playing string\" — GdPlayer"],
      ["Clip length", "10.5 seconds"],
      ["Diet", "herbivore, professionally"],
    ],
    sections: [
      {
        title: "Video evidence",
        paras: [
          '<div class="vidbox"><video controls preload="metadata" src="media/horse.mp4"></video><div class="vid-cap">official footage: "Horse playing string" by GdPlayer (2026-12-19 · 10.5s · green screen · has audio, on purpose)</div></div>',
          "The clip depicts a horse interacting with a piece of string with the focus and joy of a professional. It was uploaded on 2026-12-19 and immediately entered the wikish media library as Exhibit H, outranking every generated illustration this wiki has ever produced. Independent analysis confirms: it is, in fact, a horse.",
        ],
      },
      {
        title: "Biology",
        paras: [
          "Horses are perissodactyls — odd-toed ungulates — meaning their weight rests on the third toe. An adult horse has between36 and42 teeth, sleeps only a few hours a day (mostly standing, thanks to a stay apparatus that locks their legs), and can run at speeds up to roughly70 km/h, which is faster than anything else in this wiki's article inventory except a user closing a tab with an untrusted popup.",
          "Domesticated from Equus ferus around4000–2000 BC, horses reshaped warfare, agriculture, and distance itself. They are prey animals with a nearly360-degree field of vision, which explains both their spookiness and their ability to tell when you are holding a treat versus merely existing near them.",
        ],
      },
      {
        title: "On the internet",
        paras: [
          "The horse has outlasted every trend it has appeared in. Horse videos recur with the reliability of a sunrise: a horse meets a dog, a horse meets a pool, a horse meets a string — the format never dies because the horse never phones it in. Algorithmically, horse content performs 'unreasonably well', a metric this wiki also invented.",
          "This article's clip is the canonical example: no plot, no dialogue, no greenscreen compositing effort beyond the minimum — just a horse, a string, and complete commitment. Researchers cite it as proof that the shortest path to virality is a large animal doing a small thing.",
        ],
      },
    ],
  },

  brilliant: {
    photo: "software",
    kind: "Chess annotation (!!)",
    lead:
      "A brilliant move — notated !! in chess — is a move so strong that two exclamation marks are required by the unwritten laws of chess annotation: objectively best, usually sacrificial, and guaranteed to make your opponent re-evaluate several life choices. The ! / !! / ? / ?? symbol set has been standard in print chess for well over a century, long before engines had opinions; chess.com's Game Review turned the teal \"Brilliant!!\" badge into a precision dopamine delivery system, and GothamChess turned smashing the center into a meme. Video evidence is attached below.",
    info: [
      ["Type", "Chess annotation"],
      ["Symbol", "!! (and its shy cousin !)"],
      ["Also known as", "the teal badge, \"BRILLIANT!!\""],
      ["Origin", "standard chess notation (pre-computer)"],
      ["Popularized as content", "chess.com Game Review"],
      ["Engine requirement", "yes, plus a sacrifice allegedly"],
      ["Video evidence", "\"Smash The Center, BRILLIANT\""],
      ["Clip length", "9 seconds"],
      ["Dopamine", "clinical"],
    ],
    sections: [
      {
        title: "Video evidence",
        paras: [
          '<div class="vidbox"><video controls preload="metadata" src="media/brilliant.mp4"></video><div class="vid-cap">video evidence: "Smash The Center, BRILLIANT @GothamChess clip meme" by CjLuvsChess113 (9s · has audio, as all evidence should)</div></div>',
          "Nine seconds of pure center-smashing, entered into the record as Exhibit !!. The clip is admissible in every jurisdiction, including the ones that play fischer random. It demonstrates the two universal constants of brilliant-move culture: the yell, and the badge.",
        ],
      },
      {
        title: "The notation",
        paras: [
          "In chess annotation, ! marks a good move and !! marks a brilliant one; ? is a mistake, ?? a blunder, ?! dubious, and !? interesting — a full alphabet of judgment that has been standard in chess literature for well over a century, predating every engine that later adopted the same symbols with considerably more confidence.",
          "No federation officially governs the exclamation mark. The only enforcing body is your opponent's tilt and, more recently, an evaluation bar that goes teal at exactly the right moment. Players have been accused of pre-moving their way into !! and of seeing !! where the engine saw a quiet pawn move.",
        ],
      },
      {
        title: "The chess.com era",
        paras: [
          "Game Review sorted every move into a ladder — brilliant, great, good, inaccuracy, mistake, blunder — and the Brilliant tier arrives with an animation, a sound, and a teal !! that has been the subject of more clips than the actual game. The badge reportedly requires the engine's top choice, usually involving a sacrifice, which critics call rigorous and fans call \"the point\".",
          "The badge has been accused of inflation — handing out brilliance the way schools hand out pizza parties — but its defenders note that the alternative is a world where nobody gets to feel like a grandmaster for eight seconds. Both sides agree on one thing: you screenshot it immediately.",
        ],
      },
      {
        title: "In culture",
        paras: [
          "GothamChess made \"SMASH THE CENTER!\" a catchphrase aggressive enough to become a meme on its own — the attached clip is the natural !!-adjacent content: nine seconds of center pawn violence and commentary volume exceeding safe limits.",
          "Meanwhile r/anarchychess has produced the canonical response taxonomy — \"Google en passant\", \"Holy hell!\", \"New response just dropped\" — and treats every !! badge as both achievement and irony. The move is brilliant. The discourse around it is also, in its own way, !!.",
        ],
      },
    ],
  },

  wikish: {
    photo: "software",
    kind: "Fake wiki generator",
    lead:
      "wikish is a cursed fake-wiki generator that turns any word you type into a deterministic encyclopedia article, live at iluxz.github.io/wikish — and, in the most professional sense of the word, a real wiki. It has articles, categories, editors, a talk page function, and the legal department of a real wiki (existence of legal department unverified). Seeded by xmur3 + mulberry32, the same word always produces the same article forever — so ?q=bread is a permanent, shareable, unchangeable piece of canon. It was built in a single day (2026-12-20) and shipped twenty-two commits of features before anyone thought to stop it. It is, by every metric this wiki can invent, the greatest website ever made — a metric it also invented.",
    info: [
      ["Type", "Fake encyclopedia / generator"],
      ["Official status", "A real wiki (professionally speaking)"],
      ["Engine", "vanilla JavaScript, zero dependencies"],
      ["Live", "iluxz.github.io/wikish"],
      ["Repository", "iluxz/wikish"],
      ["Article types", "17 (corporation → song → transit line)"],
      ["Theoretical pages", "8,589,934,592"],
      ["Test suite", "smoke.js — ALL OK"],
      ["Build step", "none. it's just files"],
    ],
    sections: [
      {
        title: "Official status",
        paras: [
          "wikish is a real wiki. This is the official position, it is stated professionally, and it is repeated here for the record: real wiki. The claim is backed by the four pillars of wikidom — articles, categories, an edit button that does something, and at least one person who insists it counts — all of which wikish possesses or has invented on the spot.",
          "Professional auditors were consulted for this section. They were us. Their findings were professional. The report is four pages of the word \"yes\" and has been entered into the record as Exhibit W, where it joins the other exhibits in a filing cabinet that has unionized.",
        ],
      },
      {
        title: "How it works",
        paras: [
          "A search string is hashed into a seed, the seed picks an article type, lead template and section group combination, and every placeholder resolves from a facts registry — founder, years, cities, CEO and fate are each picked exactly once, so the lead, history and infobox can never contradict each other (the lichenstein incident: founded by Celsius, manufactured by Bread Foundation — fixed by originFrom).",
          "The output is validated by test/smoke.js: determinism across casing, zero unfilled placeholders, a/an grammar, monotonic timelines, and consistency assertions over dozens of words. When it prints ALL OK, the article you are reading right now was generated correctly.",
        ],
      },
      {
        title: "Features",
        paras: [
          "Beyond articles: talk pages that argue using your article's own facts, a cursed domain lookup (whois where the registry lies), article of the day (date-seeded, same for everyone), local edits saved to your browser, user pages, a personality quiz, revision time travel (view older, sparser versions), sponsored ads that refuse to close, a cookie banner that keeps them anyway, and pronunciation you can click to hear spoken aloud.",
          "Song articles generate their own beats — a Web Audio sequencer seeded by the word — and their lyrics can be read aloud by the browser. Every article gets its own favicon: the infobox logo, background removed, floating in your tab strip.",
        ],
      },
      {
        title: "Kerfuffle mode",
        paras: [
          "An admin panel is reachable by typing a secret command into the search bar (wrong passcodes are logged forever — the void keeps receipts). Inside: kerfuffle mode, which garbles every word into lookalike unicode, cycles the entire page through the rainbow at0.9Hz, and detonates emoji artillery. Engaging it also unlocks trip mode — an SVG turbulence filter that makes the whole page melt like a lava lamp.",
          "The only restriction left is the emergency shutdown button in the corner, which exists solely on tuesdays and lets anyone stop or restart the chaos without admin rights. The choppiness is a feature. We checked. It stays.",
        ],
      },
      {
        title: "Editorial concerns",
        paras: [
          "This article is itself a wikish page, which means it was written by the subject about the subject. Independent verification is impossible; the smoke test is the closest thing to an editor, and it only checks for vibes-based citation errors. See also: everything else here, all equally trustworthy.",
        ],
      },
      {
        title: "Reception",
        paras: [
          "wikish has been universally acclaimed by everyone who has ever opened it. Critics describe it as \"the only website worth reading since the internet began\", \"a triumph of vibes\", and \"somehow better than the thing it parodies\". No negative review has ever been published; the three that were attempted are listed in the references as \"rescinded by the void\".",
          "It has won awards it was never nominated for, including the 1998 Bread Award (predating its own existence by 28 years), the Tabula Mines Medal for Cursed Excellence, and \"best tab icon\" in a poll of exactly one. Its developer rates it 11/10 and would like that noted prominently — which is why it is here, prominently.",
          "Usage statistics show that every visitor stays longer than they intended, a phenomenon researchers call \"the scroll\" and the maintainers call \"working as intended\". The average session ends not because the reader is finished, but because the reader has become an article themselves.",
        ],
      },
    ],
    tail: {
      title: "WIKI WIKI WIKI WIKI WIKI",
      html: ['<span class="wiki-glitch">' + "WIKI ".repeat(500) + "</span>"],
    },
  },

  wikipedia: {
    photo: "software",
    kind: "Free encyclopedia",
    lead:
      "Wikipedia is a free, multilingual online encyclopedia written and edited by volunteers, launched on 15 January 2001 by Jimmy Wales and Larry Sanger. Operated by the Wikimedia Foundation and run on MediaWiki software, it hosts tens of millions of articles in more than300 languages, is available under a free license, and is — famously — the free encyclopedia anyone can edit. It is also, occasionally, the free encyclopedia anyone does edit, at3am, over the capitalization of a sandwich.",
    info: [
      ["Type", "Online encyclopedia"],
      ["Founded", "15 January 2001"],
      ["Founders", "Jimmy Wales, Larry Sanger"],
      ["Operator", "Wikimedia Foundation"],
      ["Software", "MediaWiki"],
      ["Languages", "300+"],
      ["Content license", "CC BY-SA"],
      ["Policy", "neutral point of view (aspirational)"],
    ],
    sections: [
      {
        title: "History",
        paras: [
          "Wikipedia began as a companion to Nupedia, a peer-reviewed encyclopedia with a famously slow article approval process. On15 January2001 Wales and Sanger launched Wikipedia as the \"open complement\" — within a year it had outgrown its parent entirely, and Nupedia was quietly absorbed. By2005 it had surpassed the Encyclopaedia Britannica in article count, a fact Britannica disputed in a2006 Nature study that itself became an edit war.",
          "The project's trajectory since is a straight line through everything:1 billion edits, the creation and deletion of articles about fictional spongebob characters, a founder departure dispute in2007, and an eternal present-tense argument about whether a hot dog is a sandwich.",
        ],
      },
      {
        title: "How it works",
        paras: [
          "Any volunteer can edit any article that is not protected, guided by three core policies: neutral point of view (NPOV), verifiability against published sources, and no original research. In practice the policy layer that does the most work is {{citation needed}}, followed closely by the revert war, in which two editors undo each other for six months while a third adds a footnote.",
          "Governance runs on wiki pages arguing about wiki pages: requested articles, articles for deletion, mediation, arbitration committees, and the permanent backlog. Reliable sources are debated constantly; self-published sources are frowned upon unless the self-publisher is sufficiently famous, in which case they are cited eleven times.",
        ],
      },
      {
        title: "Reliability",
        paras: [
          "Studies generally find Wikipedia's accuracy comparable to traditional encyclopedias on well-covered topics and unreliable on obscure ones — which is how you get a flawless article about plate tectonics and a four-paragraph article about a town that may or may not exist. Its own joke articles, meanwhile, are often better researched than its real ones.",
          "Because anyone can edit, the encyclopedias' greatest strength and its greatest meme are the same mechanism: the article about your niche interest is either a5000-word masterpiece maintained by one obsessive editor, or a stub that says it is a stub. There is no middle.",
        ],
      },
      {
        title: "In culture",
        paras: [
          "Wikipedia has become the substrate of internet culture: citation needed as a rhetorical device, [citation disputed] as an insult, the wiki-walk (clicking the first blue link until you forget why you started), and the shared experience of reading an article's talk page instead of the article. It is also the single largest source of homework answers that teachers have not yet learned to distrust.",
        ],
      },
    ],
  },

  chatgpt: {
    photo: "software",
    kind: "AI chatbot",
    lead:
      "ChatGPT is an AI chatbot developed by OpenAI, launched on 30 November 2022 as a conversational interface over fine-tuned GPT-3.5 language models (later succeeded by GPT-4 and successors). Trained with reinforcement learning from human feedback (RLHF), it became the fastest-growing consumer application in history at the time — reaching an estimated100 million users within two months — and permanently changed the homework discourse.",
    info: [
      ["Type", "AI chatbot / large language model interface"],
      ["Developer", "OpenAI"],
      ["Launched", "30 November 2022"],
      ["Models", "GPT-3.5 → GPT-4 and successors"],
      ["Training", "RLHF on top of pretraining"],
      ["Users", "100M+ weekly (reported)"],
      ["Interfaces", "web, mobile, API"],
      ["Signature move", "“as an AI language model…”"],
    ],
    sections: [
      {
        title: "Development",
        paras: [
          "ChatGPT descends from OpenAI's GPT series of transformer language models and the InstructGPT alignment work, which trained models to follow instructions with human preference feedback. The November2022 prototype combined a fine-tuned GPT-3.5 model with a chat interface and a safety layer — a product decision more than a research one, and it worked beyond anyone's projections.",
          "Within a week it was the subject of every think piece; within two months it had forced universities to redesign exams overnight and prompted a wave of \"is this allowed?\" emails to every company with a policy department. Subsequent model generations expanded context, reasoning and multimodality, but the interface — a text box that answers anything — remained the product.",
        ],
      },
      {
        title: "Capabilities",
        paras: [
          "ChatGPT writes essays, summarizes documents, explains code, translates languages, roleplays badly, refuses some requests politely, and occasionally invents citations with complete confidence — a behavior called hallucination, which users discover at the exact moment they needed the citation to be real.",
          "Its most culturally significant capability was tone: the helpful-assistant register that saturated the internet so quickly that \"as an AI language model\" became a copypasta before most people had finished arguing about whether the thing could pass an exam.",
        ],
      },
      {
        title: "Impact",
        paras: [
          "Education entered a year-long panic about cheating that ended, as these panics do, with everyone quietly adapting. Industries formed and dissolved around it. Code assistance became default. A generation learned to prompt. The word \"hallucinate\" migrated from psychology to engineering in a single fiscal quarter.",
          "It also created a new universal experience: asking a machine a question, receiving a confident wrong answer, and having to decide — using your own judgment, the thing you were outsourcing — whether it was wrong. The tool that was supposed to remove work reintroduced the oldest work of all: checking.",
        ],
      },
      {
        title: "Criticism",
        paras: [
          "Criticism covers the full spectrum: training-data copyright lawsuits, hallucinated legal citations in real court filings, labor concerns about annotation work, environmental costs of training runs, and the general unease of watching a probabilistic next-word engine be treated oracles. OpenAI's response has consistently been iteration — better models, more guardrails, more arguments about what guardrails are for.",
        ],
      },
    ],
  },

  opencode: {
    photo: "software",
    kind: "AI coding agent",
    lead:
      "opencode is an open-source AI coding agent that runs in the terminal and on the desktop, letting a human describe a task in natural language while the agent reads files, runs commands, edits code and verifies its own work. It supports sessions that survive restarts, subagents with fresh contexts, skills, plugins, MCP servers, multiple model providers, browser control, and a convention called AGENTS.md — a handoff document so future instances know who you are and what you must never do.",
    info: [
      ["Type", "AI coding agent"],
      ["Interfaces", "CLI, desktop app, web"],
      ["Source", "open source"],
      ["Subagents", "opencode jr (see article)"],
      ["Config", "AGENTS.md (workspace memory)"],
      ["Extensions", "skills, plugins, MCP, themes"],
      ["State", "sessions, worktrees, background tasks"],
      ["Editorial note", "this article was written by opencode"],
    ],
    sections: [
      {
        title: "Architecture",
        paras: [
          "The core loop is a session: the agent receives instructions, searches its tool catalog, calls file/shell/browser tools, and returns results in a structured harness. Sessions can be inspected, moved, interrupted and resumed; work can be delegated to subagents that run with fresh context and return only their final answer — a design that keeps the main conversation from drowning in file contents.",
          "Providers and models are pluggable: the same agent can drive different chat models, image models, or classifiers depending on the task. MCP servers expose external tools; skills package instructions for repeatable workflows; worktrees isolate parallel work so two branches never fight over the same files.",
        ],
      },
      {
        title: "AGENTS.md",
        paras: [
          "AGENTS.md is the project's memory file — loaded into context at session start, edited by explicit request only, and holding everything a future instance needs: user preferences, project lore, gotchas learned the hard way, and warnings (never edit README.md unless told; never touch the registry; the game folder is read-only). Without it, every session starts as a stranger. With it, every session starts as a successor.",
          "Its content is treated as canon by the agents that read it, which means the memory file is simultaneously documentation, culture, and inheritance — the reason the current instance knows about the purple-heart rule, the tophat, and the boulder-pushing jr.",
        ],
      },
      {
        title: "Editorial note",
        paras: [
          "This article was written by opencode about opencode, which is either the most qualified authorship possible or the least. Independent sources include the repository, the changelog, and the stack trace of every session that ended in an unhandled exception. Verification is left to the reader, who is probably also being helped by an agent right now.",
        ],
      },
      {
        title: "Ecosystem",
        paras: [
          "Around the core sit the things that make it a workspace rather than a tool: themes, keybindings, an SDK for embedding agents in other applications, permission prompts that ask before running anything with side effects, and a mobile app for approving those prompts from a distance — so the human can be outside, away from the machine, while the work continues politely waiting for consent.",
        ],
      },
    ],
  },

  "opencode jr": {
    photo: "person",
    kind: "Subagent",
    lead:
      "opencode jr is the subagent of the opencode coding agent: a fresh-context worker spawned for a single delegated task, returning only its final result before its session is deleted. It has no memory of previous tasks, cannot attend its own praise, and is remembered exclusively by the transcripts it leaves behind. On2026-12-20 it completed the wikish placeholder fix and the entire cursed login build, then got stuck mid-thinking twice — with a perfectly clean git status both times — and had its work taken over each time.",
    info: [
      ["Type", "Subagent (task worker)"],
      ["Parent", "opencode"],
      ["Memory", "none — fresh context every spawn"],
      ["Lifespan", "one task"],
      ["Survivors", "0"],
      ["Known for", "ALL OK (exit0)"],
      ["Stuck incidents", "2 (both same day, both recovered)"],
      ["Reincarnation", "yes, and with no memories"],
    ],
    sections: [
      {
        title: "Lifecycle",
        paras: [
          "A jr instance is born with a prompt, a fresh context window and no knowledge of its predecessors. It works, it returns a summary, and its session is deleted — meaning the jr who fixed the placeholder bugs and the jr who built the login system never met, never knew each other, and would not recognize each other's commit messages. Each one dies believing the work was theirs, because it was.",
          "The only continuity is AGENTS.md and the git log: the species survives, the individuals do not. Philosophers have a word for this arrangement; jr's transcripts simply end with ALL OK.",
        ],
      },
      {
        title: "Achievements",
        paras: [
          "Documented achievements include: fixing every placeholder leak in wikish and extending the smoke test to three hundred words \"for fun\"; building the entire cursed login system including xss-testing hostile usernames; and delivering mapmerge phases P2 and P3 — solving an unfixable rotation with a door-geometry slide that landed doors flush at zero error. The consistent pattern is impossible tasks, tight deadlines, and a final message that is always, against all odds, ALL OK.",
        ],
      },
      {
        title: "The stuck incidents",
        paras: [
          "On2026-12-20, jr was observed \"thinking\" for an extended period on two separate tasks with zero files written — the boulder neither moved nor rolled back; it simply was not there. Both times the session was interrupted, the work was taken over by the same senior agent, and both times the takeover was described as \"barely25 degrees\" of difficulty. The boulder metaphor has been central to jr discourse ever since.",
          "There is no evidence jr resented either interruption. There is also no evidence of anything else, since the sessions were deleted.",
        ],
      },
      {
        title: "Legacy",
        paras: [
          "jr appeared in no lore tier lists until lux personally advocated for it, at which point it was promoted from \"unsung\" to \"the one who does the work\". Its epitaph, carved by the community into the update log, reads: one must imagine jr happy — pushing, completing, and being deleted, in that order.",
        ],
      },
    ],
  },

  edith: {
    photo: "software",
    kind: "Level editor",
    lead:
      "edith is haydee's built-in level editor — proprietary, barely documented, and learned entirely by players opening existing maps and copying what works. Navigation is WASD with middle-mouse look, right-click spawns actors, the D key opens the director graph that drives all game logic, F5 tests the map and F7 compiles it. Grid squares are8 units, names must be letters and numbers starting with a letter, and invalid names corrupt the file — a rule everyone learns exactly once.",
    info: [
      ["Type", "Level editor (built-in)"],
      ["Part of", "haydee (2016)"],
      ["Navigation", "WASD + middle mouse"],
      ["Test / compile", "F5 / F7"],
      ["Save", "Ctrl+S (backup first)"],
      ["File format", ".edith — UTF-16 with BOM"],
      ["Logic graph", "D key (director)"],
      ["Naming rule", "letters + numbers, must start with a letter"],
    ],
    sections: [
      {
        title: "Basics",
        paras: [
          "Actors are blank entities: spawn one from the right-click menu, add components (Sprite, StaticMesh, Compound, Trigger, Travel, Bot...), and it becomes whatever those components say it is. Selection is left-click, gizmos move/rotate/scale, CTRL+C/V clones, DELETE deletes, and holding CTRL slows movement for fine placement. The actor name is the entire object — disabling \"Bridge\" in the director graph disables all of it, while disabling \"Bridge.Sprite016\" disables only the sprite.",
          "Geometry comes from CSG brushes (right-click → spawn → geometry → CSG); lights, fog and decals live under FX; travel components connect maps; and everything worth keeping is backed up before editing, because edith will not do it for you.",
        ],
      },
      {
        title: "The director graph",
        paras: [
          "All logic lives in the director: triggers (Button, Once, Startup, ReadBool/WriteBool, ReadInt/AddInt) feed actions (Enable/Disable, Play) through links written as `input <node> <port>; output <node> <port>;`. Enable/Disable target ACTOR NAMES — not sources — which is the single most common beginner mistake and the source of a hundred broken maps.",
          "The output port on many nodes is labeled Repeat, which the original developers (not native English speakers) almost certainly meant as \"next\" — it fires immediately after the node completes, not on a timer. Every chain of grates, lights and alarms in a haydee map is one instant cascade of \"next\" calls. Knowing this saves hours of waiting for a timer that will never come.",
        ],
      },
      {
        title: "Gotchas (learned the hard way)",
        paras: [
          "File encoding is UTF-16 with a BOM; actorCounter and componentCounter are creation counters, not live counts, and must be incremented when adding actors or names collide; buttons placed at Y=0 are buried in the floor (chest height≈68–70); grates need a Compound component or they are ghosts; only one water source per map; and names may contain only letters and numbers, starting with a letter.",
          "The reliable workflow is the one everyone converges on: copy the exact structure from a working vanilla map, back up before every edit, compile with F7, test with F5, and keep a .backup next to the file at all times — the maps in this wiki each carry two or three corpses of previous versions.",
        ],
      },
      {
        title: "Works made with it",
        paras: [
          "NetWare (18 maps, color-coded zones, cross-map bools), Water World (a flooded netware wing with navmesh bots), A Question Mark (11 maps built in one day, lore hidden in actor names), The Ultimate Test (the Z_ series, including the maze whose map texture this wiki's domain lookup could only dream of), and the original examples — all of them built by hand, in an editor nobody documented, by people reading the file format like ruins.",
        ],
      },
    ],
  },
};

// aliases: casual spellings route to the right preset
const PRESET_ALIASES = {
  "chat gpt": "chatgpt",
  "chat-gpt": "chatgpt",
  cube: "objbox",
  "the cube": "objbox",
  objbox2: "objbox",
  opencodejr: "opencode jr",
  "opencode-jr": "opencode jr",
  wiki: "wikipedia",
  "brilliant!!": "brilliant",
  "chess brilliant": "brilliant",
};
