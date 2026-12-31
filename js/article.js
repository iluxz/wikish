// wikish article engine — assembles an article object from templates
const Article = (function () {
  // placeholder keys nothing could resolve — test/smoke.js asserts this stays
  // empty after filling every template, so a future template typo gets caught
  const unknownKeys = new Set();

  // pool field name -> fill key (type.things array serves {thing}, etc.)
  const POOL_ALIAS = {
    things: "thing",
    genres: "genre",
    mechs: "mech",
    distros: "distro",
    kinds: "kind",
    servings: "serving",
    claims: "claim",
    features: "feature",
    leagues: "league",
    stadiums: "stadium",
    trophies: "trophy",
    singles: "single",
    landmarks: "landmark",
    festivals: "festival",
    platforms: "platform",
    traditions: "tradition",
    rituals: "ritual",
    mascots: "mascot",
    gripes: "gripe",
    endpoints: "endpoint",
    markets: "market",
    plats: "plat",
    artists: "artist",
  };

  function titleCase(s) {
    return s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  }

  // html-escape for strings we build into markup (titles come from search input)
  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );
  }

  // seed + generation word are always trim+lowercase, so "bread" and "Bread"
  // (and "FAX MACHINE") produce byte-identical articles
  function normalizeWord(w) {
    return String(w == null ? "" : w).trim().toLowerCase();
  }

  // fake IPA: chunk the word into phoneme-ish syllables (digraphs first),
  // swap vowels per CORPUS.syllables, stress the first chunk of each word.
  // deterministic per word — rng state comes from the article's own seed.
  function fakePron(w, rng) {
    const syl = CORPUS.syllables || {};
    const vowels = syl.vowels || {};
    const digraphs = syl.digraphs || {};
    const stress = syl.stress || "\u02c8";
    const schwa = syl.schwa || "\u0259";
    const isVowel = (c) => "aeiouy".indexOf(c) >= 0;

    const parts = [];
    for (const wd of normalizeWord(w).split(/\s+/).filter(Boolean)) {
      const toks = [];
      let i = 0;
      while (i < wd.length) {
        const two = wd.substr(i, 2);
        if (two.length === 2 && Object.prototype.hasOwnProperty.call(digraphs, two)) {
          toks.push(digraphs[two]);
          i += 2;
          continue;
        }
        const c = wd[i];
        if (i === wd.length - 1 && c === "e") {
          toks.push(schwa); // final e is always a schwa — "the" -> /θə/
        } else if (isVowel(c)) {
          toks.push(Array.isArray(vowels[c]) && vowels[c].length ? rng.pick(vowels[c]) : c);
        } else {
          // fake but pronounceable consonant swaps
          if (c === "c") toks.push("eiyl".indexOf(wd[i + 1] || "") >= 0 ? "s" : "k");
          else if (c === "x") toks.push("ks");
          else if (c === "q") toks.push("k");
          else toks.push(c);
        }
        i++;
      }
      if (!toks.length) continue;
      parts.push((/^\D/.test(toks[0]) ? stress : "") + toks.join(""));
    }
    return "/" + parts.join(" ") + "/";
  }

  // tiny a/an grammar fixer — "a experimental" -> "an experimental",
  // "a American" -> "an American", "an Nobody" -> "a Nobody". digits are
  // left alone ("a 1972-year-old" stays cursed as intended).
  function fixArticle(s) {
    return s.replace(/\b([Aa]n?) ([A-Za-z])/g, (m, art, ch) => {
      const want = "aeiou".indexOf(ch.toLowerCase()) >= 0 ? "an" : "a";
      const fixed = art.charAt(0) === "A" ? want.charAt(0).toUpperCase() + want.slice(1) : want;
      return fixed + " " + ch;
    });
  }

  // resolve one placeholder: explicit subs -> CORPUS pool -> fallbacks -> misc.
  // results are cached in subs so nested values fill deterministically.
  function makeResolver(subs, rng) {
    const fallbacks = CORPUS.fallbacks || {};
    const generic = Array.isArray(fallbacks.misc) && fallbacks.misc.length
      ? fallbacks.misc
      : ["a bread-related development"];
    return function resolve(k) {
      if (k in subs) return String(subs[k]);
      let pool = null;
      if (Array.isArray(CORPUS[k])) pool = CORPUS[k];
      else if (Array.isArray(fallbacks[k])) pool = fallbacks[k];
      if (pool && pool.length) {
        subs[k] = rng.pick(pool);
        return String(subs[k]);
      }
      unknownKeys.add(k);
      subs[k] = rng.pick(generic);
      return String(subs[k]);
    };
  }

  function fill(str, word, rng, extra) {
    const ex = extra || {};
    const ttype = ex.type || null;
    const w = typeof ex.w === "string" ? ex.w : normalizeWord(word);
    const year = ex.year ? ex.year : rng.int(1965, 2025);
    const city = ex.city ? ex.city : rng.pick(CORPUS.cities);
    const rest = Object.assign({}, ex);
    delete rest.type; // the type def object is context, not a fill value

    const subs = {
      W: w,
      Wc: titleCase(w),
      Y: year,
      Y2: year + rng.int(3, 20),
      N: rng.int(2, 9999),
      N2: rng.int(1, 999),
      N3: rng.int(1, 12),
      N4: rng.int(10, 500),
      City: city,
      City2: rng.pick(CORPUS.cities),
      Country: rng.pick(CORPUS.countries),
      Founder: rng.pick(CORPUS.founders),
      Founder2: rng.pick(CORPUS.founders),
      Other: rng.pick(CORPUS.companies),
      Mega: rng.pick(CORPUS.companies),
      Plaintiff: rng.pick(CORPUS.plaintiffs),
      Mag: rng.pick(CORPUS.mags),
      Studio: rng.pick(CORPUS.studios),
      Publisher: rng.pick(CORPUS.publishers),
      Director: rng.pick(CORPUS.directors),
      Crackpot: rng.pick(CORPUS.crackpots),
      Nick: rng.pick(CORPUS.nicknames),
      quote: rng.pick(CORPUS.quotes),
      date: rng.pick(CORPUS.dates),
      pron: ex.pron || fakePron(w, rng),
      score: rng.int(3, 10),
      genre: rng.pick(CORPUS.types[1].genres),
      mech: rng.pick(CORPUS.types[1].mechs),
      year: rng.int(1998, 2024),
      kind: rng.pick(CORPUS.types[4].kinds),
      serving: rng.pick(CORPUS.types[4].servings),
      adj: rng.pick(CORPUS.types[0].adj),
      thing: rng.pick(CORPUS.types[0].things),
      distro: rng.pick(CORPUS.types[3].distros),
      kernel: rng.pick(["Linux", "BSD", "ghost of Unix", "cousin-compiled mystery"]),
      claims: rng.pick(CORPUS.types[5].claims),
      ...rest,
    };

    // type-specific pools win over the generic defaults above, so a person
    // article uses the person's {occ}/{notable} pools, an os uses {feature}, etc.
    // (generic loop — any array field on the type def becomes a fill key)
    if (ttype) {
      if (typeof ttype.sub === "string") subs.sub = ttype.sub;
      for (const tk of Object.keys(ttype)) {
        if (Array.isArray(ttype[tk]) && tk !== "lead" && tk !== "sections") {
          subs[POOL_ALIAS[tk] || tk] = rng.pick(ttype[tk]);
        }
      }
    }
    // facts registry wins: entity values (founder, years, cities, ceo, ...)
    // were picked ONCE in build(), so lead/history/infobox/references all
    // tell the same story — no more "founded by Y" vs "founded by Z"
    if (ex.facts) {
      for (const fk of Object.keys(ex.facts)) subs[fk] = ex.facts[fk];
    }
    // one-shot nested fill for {thing0} style refs
    subs.thing0 = subs.thing;

    // multi-pass: values may themselves contain placeholders ({sub} holds
    // {Nick}, {scandal} holds {Y}, ...) — up to 5 rounds of expansion
    const resolve = makeResolver(subs, rng);
    let out = String(str);
    for (let pass = 0; pass < 5; pass++) {
      let changed = false;
      out = out.replace(/\{(\w+)\}/g, (m, k) => {
        const v = resolve(k);
        if (v !== m) changed = true;
        return v;
      });
      if (!changed) break;
    }
    // belt & suspenders — a raw {brace} never reaches the page
    out = out.replace(/\{(\w+)\}/g, () => rng.pick(
      Array.isArray(CORPUS.fallbacks && CORPUS.fallbacks.misc) ? CORPUS.fallbacks.misc : ["???"]
    ));
    return fixArticle(out);
  }

  function paras(list, word, rng, extra) {
    return list.map((group) => {
      const parts = group.map((t) => fill(t, word, rng, extra));
      return "<p>" + parts.join(" ") + "</p>";
    });
  }

  const TYPE_LABEL = {
    person: "Person",
    videogame: "Video game",
    os: "Operating system",
    food: "Food",
    conspiracy: "Conspiracy theory",
    sportsclub: "Sports club",
    band: "Musical group",
    song: "Song",
    town: "Town",
    software: "Software",
    internet: "Internet phenomenon",
    holiday: "Holiday",
    cult: "Secret society",
    appliance: "Household appliance",
    school: "Educational institution",
    transit: "Transit line",
  };

  // ---- role canon: the pools ARE the roles. a founders-pool name is a
  // person, a company-pool name is a corporation, a city is a town — so
  // clicking "founded by Tecvamp" and searching Tecvamp directly agree.
  // seeded once from the corpus into localStorage (inert in node, so the
  // smoke test's determinism checks never see it).
  const ROLE_SEEDS = [
    ["founders", "person"],
    ["directors", "person"],
    ["crackpots", "person"],
    ["companies", "corporation"],
    ["publishers", "corporation"],
    ["studios", "corporation"],
    ["cities", "town"],
  ];
  let roleSeeded = false;
  function seedRoles() {
    if (roleSeeded) return;
    roleSeeded = true;
    try {
      const store = JSON.parse(localStorage.getItem("wikish-roles") || "{}");
      let changed = false;
      for (const [pool, role] of ROLE_SEEDS) {
        const list = CORPUS[pool];
        if (!Array.isArray(list)) continue;
        for (const n of list) {
          const k = String(n).toLowerCase();
          if (!store[k]) {
            store[k] = role;
            changed = true;
          }
        }
      }
      if (changed) localStorage.setItem("wikish-roles", JSON.stringify(store));
    } catch (e) {
      /* node / disabled storage: canon simply doesn't apply */
    }
  }
  function roleCanon(w) {
    try {
      seedRoles();
      const r = JSON.parse(localStorage.getItem("wikish-roles") || "{}")[w];
      return r === "person" || r === "corporation" || r === "town" ? r : null;
    } catch (e) {
      return null;
    }
  }

  function build(word) {
    const w = normalizeWord(word);
    const rng = PRNG.makeRng(w);
    // preset lookup lives up here now (moved from below): presets keep
    // their hand-written identity and are never re-typed by role canon
    const presetKey =
      typeof PRESETS !== "undefined" && PRESETS[w]
        ? w
        : typeof PRESETS !== "undefined" &&
            typeof PRESET_ALIASES !== "undefined" &&
            PRESET_ALIASES[w] &&
            PRESETS[PRESET_ALIASES[w]]
          ? PRESET_ALIASES[w]
          : null;
    const preset = presetKey ? PRESETS[presetKey] : null;
    // the rng pick is ALWAYS consumed (stream stays byte-identical), the
    // canon only decides which type object downstream facts draw from
    const picked = rng.pick(CORPUS.types);
    const canon = preset ? null : roleCanon(w);
    const type = canon ? CORPUS.types.find((t) => t.id === canon) || picked : picked;
    const pron = fakePron(w, rng);

    // ---- facts registry: every entity value is picked ONCE, here, before any
    // text is generated. lead, history, infobox and references all resolve
    // these keys, so the article can never contradict itself. timeline is
    // monotonic: founded < rise < fate.
    const year = rng.int(1950, 2015);            // founded / born
    const year2 = year + rng.int(3, 15);         // rebrand / merger / peak
    const fateYear = year2 + rng.int(2, 12);     // defunct / last seen
    const city = rng.pick(CORPUS.cities);
    const mag = rng.pick(CORPUS.mags);
    const founder = rng.pick(CORPUS.founders);
    const fate = rng.pick([
      "Acquired by " + rng.pick(CORPUS.companies),
      "Defunct (allegedly, " + fateYear + ")",
      "Still operating from a basement",
      "Merged into " + rng.pick(CORPUS.companies),
      "Lost in the mail (" + fateYear + ")",
    ]);
    const isDead = /Defunct|Lost/.test(fate);
    const employees = rng.int(1, 99999);
    const facts = {
      Y: year,
      Y2: year2,
      Y3: fateYear,
      City: city,
      City2: rng.pick(CORPUS.cities),
      Country: rng.pick(CORPUS.countries),
      Founder: founder,
      Founder2: rng.pick(CORPUS.founders),
      Other: rng.pick(CORPUS.companies),
      Mega: rng.pick(CORPUS.companies),
      Plaintiff: rng.pick(CORPUS.plaintiffs),
      Mag: mag,
      Studio: rng.pick(CORPUS.studios),
      Publisher: rng.pick(CORPUS.publishers),
      Director: rng.pick(CORPUS.directors),
      Crackpot: rng.pick(CORPUS.crackpots),
      Nick: rng.pick(CORPUS.nicknames),
      quote: rng.pick(CORPUS.quotes),
      date: rng.pick(CORPUS.dates),
      year: rng.int(1998, 2024), // release / occurrence year (the "{year}-year-old" joke)
      score: rng.int(3, 10),
      kernel: rng.pick(["Linux", "BSD", "ghost of Unix", "cousin-compiled mystery"]),
      employees,
      fate,
      ceo: isDead
        ? "Nobody since " + fateYear
        : rng.pick([...CORPUS.founders, "Unknown (see CEO disappearance)", "A cat (unconfirmed)"]),
    };
    // every array pool on the type def becomes a fact too ({genre}, {occ},
    // {league}, {stadium}, ...) — picked once, same value everywhere
    for (const tk of Object.keys(type)) {
      if (Array.isArray(type[tk]) && tk !== "lead" && tk !== "sections") {
        facts[POOL_ALIAS[tk] || tk] = rng.pick(type[tk]);
      }
      if (tk === "sub" && typeof type.sub === "string") facts.sub = type.sub;
    }
    // a type's lead may name the origin entity itself (manufacturer, studio,
    // first documenter) — history and infobox must tell the SAME origin
    // story, so {Founder} re-points at that entity ("appliance manufactured
    // by X" => "founded by X", never a second random name)
    if (type.originFrom && facts[type.originFrom]) {
      facts.Founder = facts[type.originFrom];
    }
    // mashup: "bread + obj" → fusion article, {A} and {B} are the halves
    const mashParts = w.split("+").map((s) => s.trim()).filter(Boolean);
    const isMash = w.includes("+") && mashParts.length === 2;
    if (isMash) {
      facts.A = titleCase(mashParts[0]);
      facts.B = titleCase(mashParts[1]);
    }
    // fact VALUES may themselves hold placeholders ({sub} holds "{Nick}",
    // {notable} holds "{Y}") — expand them against the other facts so the
    // returned registry never contains a raw brace. keys that are NOT facts
    // ({disaster} in a holiday tradition, {N} in a software plat) resolve
    // through the same pools/fallbacks path fill() uses, numbers stay
    // numbers — a fact must never smuggle a raw brace into the article.
    const factResolver = makeResolver(facts, rng);
    const factKey = (m, k) => {
      if (k in facts) return String(facts[k]);
      if (k === "N") return String(rng.int(2, 9999));
      if (k === "N2") return String(rng.int(1, 999));
      if (k === "N3") return String(rng.int(1, 12));
      if (k === "N4") return String(rng.int(10, 500));
      // fill()-only built-ins: prose inside a POOL VALUE runs through this
      // facts path, so it must reach the same defaults a template gets.
      if (k === "W") return w;
      if (k === "Wc") return titleCase(w);
      if (k === "adj") return rng.pick(CORPUS.types[0].adj);
      if (k === "thing" || k === "thing0") return rng.pick(CORPUS.types[0].things);
      if (k === "pron") return pron;
      return factResolver(k);
    };
    // resolving one fact can INSERT another fact (makeResolver caches into the
    // same object we are iterating), so a single Object.keys() snapshot misses
    // it and the new value is stored raw — that is how a {City} inside a pool
    // entry leaked into the article. re-scan until stable instead.
    // existing corpus is already stable on pass 1, so this costs no extra rng
    // draws and changes no shipped article.
    for (let pass = 0; pass < 8; pass++) {
      let changed = false;
      for (const fk of Object.keys(facts)) {
        const v = facts[fk];
        if (typeof v === "string" && v.indexOf("{") >= 0) {
          const nv = v.replace(/\{(\w+)\}/g, factKey);
          if (nv !== v) { facts[fk] = nv; changed = true; }
        }
      }
      if (!changed) break;
    }

    const extra = { type, w, pron, facts };
    const sections = [];

    let lead;
    if (preset) {
      // hand-written prose wins; furniture (see also/refs/categories) still generated
      lead = preset.lead;
      for (const s of preset.sections) {
        sections.push({ title: s.title, html: s.paras.map((p) => "<p>" + p + "</p>") });
      }
    } else {
      // type-specific lead (string, or array of variants — rng picks one)
      const leadTpl = isMash
        ? rng.pick(CORPUS.mashleads)
        : Array.isArray(type.lead)
          ? rng.pick(type.lead)
          : type.lead;
      lead = fill(leadTpl, w, rng, extra);

      for (const sid of type.sections) {
        if (CORPUS.sections[sid]) {
          const def = CORPUS.sections[sid];
          sections.push({
            title: def.title,
            html: paras(def.paras, w, rng, extra),
          });
        }
      }
    }

    // wikipedia furniture — deterministic per word (same word = same banners)
    const title = titleCase(w);
    const hatnote = rng.chance(0.35)
      ? 'For other uses, see <a href="?q=' +
        encodeURIComponent(w.split(" ")[0] + " (disambiguation)") +
        '">' + esc(title) + " (disambiguation)</a>."
      : null;
    const banner = rng.chance(0.3)
      ? rng.pick(CORPUS.banners || ["This article needs additional citations for verification."])
      : null;
    const stub = rng.chance(0.25);
    if (rng.chance(0.3)) {
      const seriesPicks = rng.sample(CORPUS.seealso, 4);
      sections.push({
        title: "",
        isNavbox: true,
        html: [
          '<div class="navbox"><div class="navbox-title">Part of a series on <a href="?q=' +
            encodeURIComponent(w) + '">' + esc(title) + "</a></div><p class=\"navbox-links\">" +
            seriesPicks.map((t) => `<a href="?q=${encodeURIComponent(t.split(" ")[0])}">${t}</a>`).join(" · ") +
            "</p></div>",
        ],
      });
    }

    // see also (always, generated links) + one honest interwiki link out
    const alsoCount = rng.int(4, 7);
    const picks = rng.sample(CORPUS.seealso, alsoCount);
    sections.push({
      title: "See also",
      isFurniture: true,
      html: [
        '<p class="seealso">' +
          picks
            .map((t) => `<a href="?q=${encodeURIComponent(t.split(" ")[0])}">${t}</a>`)
            .join(" · ") +
          "</p>",
        '<p class="interwiki">elsewhere: <a href="https://en.wikipedia.org/w/index.php?search=' +
          encodeURIComponent(title) +
          '" target="_blank" rel="noopener">Wikipedia</a> — the real encyclopedia, for comparison</p>',
      ],
    });

    // references (always) — same magazine as the lead cites (facts.Mag)
    const refCount = rng.int(3, 6);
    const refs = [];
    for (let i = 0; i < refCount; i++) {
      refs.push(
        `<li>${facts.Mag}, "${fill("{quote}", w, rng, extra)}" (${rng.int(Math.max(1990, year), 2026)}).</li>`
      );
    }
    sections.push({
      title: "References",
      isFurniture: true,
      html: ['<ol class="refs">' + refs.join("") + "</ol>"],
    });

    // further reading (sometimes) — real books from the pool
    if (rng.chance(0.4) && Array.isArray(CORPUS.books)) {
      const bookPicks = rng.sample(CORPUS.books, rng.int(2, 4));
      sections.push({
        title: "Further reading",
        isFurniture: true,
        html: ['<ul class="refs">' + bookPicks.map((b) => `<li>${b}</li>`).join("") + "</ul>"],
      });
    }

    // categories (always) — each one is a link to its category page
    const cats = rng.sample(CORPUS.categories, rng.int(3, 5)).map((c) =>
      fill(c, w, rng, extra)
    );
    const escAttr = (s) =>
      String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    sections.push({
      title: "Categories",
      html: [
        '<p class="cats">' +
          cats.map((c) => `<a href="#" class="cat" data-cat="${escAttr(c)}">${c}</a>`).join("") +
          "</p>",
      ],
      isCategories: true,
    });
    // presets may append a tail AFTER all furniture (the wikish glitch lives here)
    if (preset && preset.tail) sections.push(preset.tail);

    // type-specific infobox rows — the info should match what the thing
    // actually IS (a band shows members/label, a transit line shows
    // termini/ridership), built from the same facts as the prose
    const extras = [];
    let base = []; // per-type base rows (see below) — corporations get the
    // corporate set, people get born/years-active, etc.
    if (!preset) {
    const ex = (k, v) => {
      if (v != null && v !== "") extras.push([k, String(v)]);
    };
    const fx = (k) => fill("{" + k + "}", w, rng, extra);
    switch (type.id) {
      case "person":
        ex("Occupation", facts.occ);
        ex("Known for", facts.notable);
        ex("Nationality", facts.Country);
        ex("Aliases", facts.Nick);
        break;
      case "videogame":
        ex("Genre", facts.genre);
        ex("Platform", facts.plat);
        ex("Game mode", fx("mode"));
        ex("Score", facts.score + "/10");
        break;
      case "os":
        ex("Kernel", fx("kernel"));
        ex("Platform", fx("plat"));
        ex("License", fx("license"));
        break;
      case "food":
        ex("Serving", facts.serving);
        ex("Main ingredient", fx("ingredient1"));
        ex("Origin", facts.City + ", " + facts.Country);
        break;
      case "conspiracy":
        ex("Claim", facts.claim);
        ex("Adherents", facts.employees);
        ex("Region", facts.Country);
        break;
      case "sportsclub":
        ex("League", facts.league);
        ex("Stadium", facts.stadium);
        ex("Honours", rng.int(1, 99) + " " + facts.trophy);
        break;
      case "band":
        ex("Genre", facts.genre);
        ex("Members", facts.Founder + ", " + facts.Founder2);
        ex("Label", facts.Publisher);
        break;
      case "town":
        ex("Population", facts.employees);
        ex("Mayor", facts.Founder2);
        ex("Landmark", facts.landmark);
        break;
      case "software":
        ex("License", fx("license"));
        ex("Platform", facts.plat);
        ex("Users", facts.employees);
        break;
      case "internet":
        ex("Platform", facts.platform);
        ex("Peak reach", facts.employees + " accounts");
        ex("Operator", facts.Founder);
        break;
      case "holiday":
        ex("Date", facts.date);
        ex("Observed in", facts.Country);
        ex("Tradition", facts.tradition);
        break;
      case "cult":
        ex("Leader", facts.Founder);
        ex("Members", facts.employees);
        ex("Last seen", facts.City2);
        break;
      case "appliance":
        ex("Power", fx("power"));
        ex("Also known as", facts.Nick);
        ex("Availability", facts.City);
        break;
      case "school":
        ex("Mascot", facts.mascot);
        ex("Students", facts.employees);
        ex("Motto", facts.quote);
        break;
      case "transit":
        ex("Stations", facts.employees);
        ex("Termini", facts.endpoint + " \u2013 " + facts.endpoint2);
        ex("Ridership", rng.int(1, 999) + "k daily");
        break;
      case "song": {
        const sm = typeof SONG !== "undefined" ? SONG.meta(word) : null;
        ex("Artist", facts.artist);
        ex("Genre", facts.genre);
        ex("Label", facts.Publisher);
        ex("Length", rng.int(2, 4) + ":" + String(rng.int(10, 59)).padStart(2, "0"));
        if (sm) ex("Tempo", sm.bpm + " BPM (" + sm.key + ")");
        break;
      }
      default: // corporation
        ex("Industry", facts.thing);
        ex("Key person", facts.Founder2);
        ex("Nickname", facts.Nick);
    }
    // base infobox rows per type — the corporate set (founded / founder /
    // headquarters / CEO / revenue / employees) only fits ORGANIZATIONS.
    // a person article must not claim a CEO, a song must not have staff.
    // same facts as the prose, just the labels that actually apply.
    const baseFor = {
      person: () => [
        ["Born", year + ", " + facts.City],
        ["Years active", year + "\u2013" + (isDead ? fateYear : "present")],
        ["Net worth", "$" + rng.int(1, 999) + "." + rng.int(0, 9) + "M"],
      ],
      videogame: () => [
        ["Developer", facts.Studio],
        ["Publisher", facts.Publisher],
        ["Released", String(year)],
      ],
      os: () => [["Developer", facts.Founder], ["Released", String(year)]],
      food: () => [["Cuisine", facts.Country], ["First served", String(year)]],
      conspiracy: () => [["Proposed by", facts.Founder], ["First posted", String(year)]],
      sportsclub: () => [["Founded", String(year)], ["Chairman", facts.Founder2]],
      band: () => [["Formed", String(year)], ["Origin", facts.City]],
      town: () => [["Founded", String(year)], ["Founder", facts.Founder], ["Country", facts.Country]],
      software: () => [["Developer", facts.Studio], ["Released", String(year)]],
      internet: () => [["First seen", String(year)], ["Origin", facts.City]],
      holiday: () => [["First observed", String(year)], ["Significance", fx("event")]],
      cult: () => [["Founded", String(year)], ["Founder", facts.Founder]],
      appliance: () => [["Manufacturer", facts.Other], ["Released", String(year)]],
      school: () => [["Founded", String(year)], ["Founder", facts.Founder], ["Location", facts.City]],
      transit: () => [["Opened", String(year)], ["Operator", facts.Other], ["Locale", facts.City]],
      song: () => [["Released", String(year)], ["Songwriter", facts.Founder]],
    };
    base = (baseFor[type.id] || function () {
      return [
        ["Founded", String(year)],
        ["Founder(s)", facts.Founder],
        ["Headquarters", facts.City2],
        ["CEO", facts.ceo],
        ["Revenue", "$" + rng.int(1, 999) + "." + rng.int(0, 9) + "M"],
        ["Employees", employees.toLocaleString()],
      ];
    })();
    }

    // ---------- wiki-feel furniture (v3.13): did-you-know, internal links,
    // maintenance templates — all deterministic from the article's own rng ----------

    // did-you-know: 3 trivia items built from the SAME facts registry as the
    // prose, so the trivia can never contradict the article (presets opt out
    // — hand-written articles get no generated trivia)
    let dyk = null;
    if (!preset) {
      const dykPool = [
        "... that " + title + " was founded in " + year + " in " + facts.City + "?",
        "... that " + facts.Mega + " once offered $" + rng.int(2, 999) + "." + rng.int(0, 9) + "M to acquire " + title + "?",
        "... that the company's CEO is " + facts.ceo + "?",
        "... that the official nickname, " + facts.Nick + ", predates the company itself?",
        "... that the " + facts.City2 + " headquarters has " + rng.int(2, 40) + " doors, none of which open outward?",
        "... that " + facts.Crackpot + " blames " + title + " for " + rng.pick(CORPUS.disaster || ["a server room flooded with lukewarm soup"]) + "?",
        "... that " + title + " survived " + rng.int(3, 17) + " attempts to " + rng.pick(["rebrand", "move headquarters", "delete the bread", "file for bankruptcy"]) + "?",
        '... that its cover story in ' + facts.Mag + ' — "' + facts.quote + '" — won nothing?',
        "... that " + facts.employees.toLocaleString() + " people work there, give or take " + rng.int(1, 90) + "?",
      ];
      dyk = rng.sample(dykPool, 3).map(fixArticle);
    }

    // maintenance templates: [citation needed] etc. dropped inline where they
    // belong — after the first sentence of a body paragraph
    if (!preset) {
      const bodySecs = sections.filter((s) => s.title && !s.isCategories && !s.isNavbox && !s.isFurniture);
      const maintTags = ["[citation needed]", "[cleanup]", "[original research]", "[update this]", "[who?]"];
      if (bodySecs.length && rng.chance(0.45)) {
        const nTags = rng.chance(0.35) ? 2 : 1;
        for (let t = 0; t < nTags; t++) {
          const s = rng.pick(bodySecs);
          const hi = rng.int(0, s.html.length - 1);
          const tag = rng.pick(maintTags);
          const p = s.html[hi];
          const dot = p.indexOf(". ");
          if (dot >= 0) {
            s.html[hi] =
              p.slice(0, dot + 2) +
              '<span class="maint-tag" title="someone should really deal with this">' + tag + "</span> " +
              p.slice(dot + 2);
          } else {
            s.html[hi] = p + '<span class="maint-tag">' + tag + "</span>";
          }
        }
      }
    }

    // internal links: wrap real entity names in the body prose as blue links
    // to their own generated articles — the wiki web, assembled from facts.
    // sections only: the lead's exact wording is what the consistency
    // checks parse ("founded by X in Y"), so prose there stays untouched.
    const linkNames = [];
    for (const ln of [
      facts.Founder, facts.Founder2, facts.Other, facts.Mega, facts.City,
      facts.City2, facts.Publisher, facts.Studio, facts.Director, facts.Crackpot,
    ]) {
      if (
        typeof ln === "string" && ln.length > 3 && ln.indexOf("{") < 0 &&
        ln.toLowerCase() !== w && linkNames.indexOf(ln) < 0
      ) {
        linkNames.push(ln);
      }
    }
    const wrapLink = (html, name) => {
      const idx = html.indexOf(name);
      if (idx < 0) return html;
      const before = html.slice(Math.max(0, idx - 80), idx);
      if (before.lastIndexOf("<a") > before.lastIndexOf(">")) return html; // already inside a link
      return (
        html.slice(0, idx) +
        '<a href="?q=' + encodeURIComponent(name) + '">' + name + "</a>" +
        html.slice(idx + name.length)
      );
    };
    let linkWant = Math.min(linkNames.length, rng.int(2, 5));
    for (const s of sections) {
      if (linkWant <= 0) break;
      if (s.isCategories || s.isNavbox || s.isFurniture || !s.title) continue;
      for (let hi = 0; hi < s.html.length && linkWant > 0; hi++) {
        for (let ni = 0; ni < linkNames.length && linkWant > 0; ni++) {
          const name = linkNames[ni];
          const wrapped = wrapLink(s.html[hi], name);
          if (wrapped !== s.html[hi]) {
            s.html[hi] = wrapped;
            linkNames.splice(ni, 1);
            linkWant--;
            break; // one name per paragraph keeps it readable
          }
        }
      }
    }

    // infobox — built from the SAME facts as the prose
    const infobox = {
      logoSeed: rng.seed,
      letter: title.charAt(0),
      word: w.split(" ")[0],
      type: preset ? preset.kind : TYPE_LABEL[type.id] || "Corporation",
      founded: year,
      fate,
      hq: facts.City2,
      founder: facts.Founder,
      ceo: facts.ceo,
      revenue: "$" + rng.int(1, 999) + "." + rng.int(0, 9) + "M",
      employees,
      website:
        rng.pick(["www.", "intranet.", "old.", "definitely-not-a-virus."]) +
        w.replace(/\s+/g, "") +
        rng.pick([".com", ".inc", ".net", ".bread"]),
      color: rng.int(0, 360),
      num: rng.int(1, 99),
      photoCaption: preset
        ? "The subject of this article, photographed under questionable lighting."
        : fill(
            rng.pick([
              "The {Wc} {City} offices, {Y2}.",
              "Founder {Founder} in {Y}.",
              "Artists' impression of {Wc}; the real thing {disaster}.",
              "{Wc} as it appeared in {Y}, before {disaster}.",
              "The {Wc} in its natural habitat: {City}.",
              "A {Wc} enthusiast in the wild, {City}.",
            ]),
            w,
            rng,
            extra
          ),
      extras,
      base,
      fateRow: !preset && type.id !== "person", // "Fate: Acquired by X" is not a person thing
    };
    if (preset) infobox.presetRows = preset.info;

    return {
      word: w,
      title,
      type: type.id,
      isPreset: !!preset,
      presetPhoto: preset ? preset.photo : null,
      lead,
      sections,
      infobox,
      pron,
      hatnote,
      banner,
      stub,
      facts,
      dyk,
      editorNote: rng.pick([
        "This page was last edited by " + rng.pick(CORPUS.founders) + " at 3:47 AM.",
        "This article may contain traces of bread.",
        "Content is available under the Do What You Want Public License.",
        "This page is in a constant state of becoming.",
      ]),
    };
  }

  // ---------- quality assessment (deterministic, wikipedia-ish ladder) ----------
  // same seed → same class forever. FA articles get the gold star treatment,
  // everyone else gets honest tags about their flaws.
  const RATE_LADDER = ["Stub", "Stub", "Stub", "Start", "C", "C", "B", "B", "GA", "FA"];
  const RATE_TAGS = [
    "unreferenced", "orphan", "notability disputes", "original research",
    "peacock tone", "overly long", "vandalism-prone", "lists as prose",
  ];
  function rating(word) {
    const rng = PRNG.makeRng("rate:" + normalizeWord(word));
    const cls = rng.pick(RATE_LADDER);
    const tags = cls === "FA" ? [] : rng.sample(RATE_TAGS, rng.int(1, 2));
    return { cls, tags, isFA: cls === "FA", isGA: cls === "GA" };
  }

  // ---------- page protection (deterministic, ~1 in 6 articles) ----------
  // wikipedia's favourite badge: locked because of what happened here.
  // the protection log, naturally, is also protected.
  function protection(word) {
    const rng = PRNG.makeRng("protect:" + normalizeWord(word));
    if (!rng.chance(0.16)) return null;
    const reason = rng.pick([
      "repeated vandalism",
      "an ongoing edit war",
      "the bread line incident",
      "persistent spam from new accounts",
      'someone keeps replacing the intro with "no"',
      "a very determined fan of the CEO (missing)",
    ]);
    const by = rng.pick(["NeutralityPolice", "UndoWarChampion", "bread", "TheCEO (missing)", "FilingClerk42"]);
    return { level: "semi-protected", reason, by };
  }

  // ---------- article of the day (date-seeded: everyone gets the same one) ----------
  // single source of truth — the landing box AND the featured-article badge
  // both call this, so "featured" can never drift from what the box shows
  function aotd(now) {
    const d = now || new Date();
    const key = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    const rng = PRNG.makeRng("aotd:" + key);
    const A = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile"];
    const B = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive", "machine", "number"];
    return { key, word: rng.pick(A) + " " + rng.pick(B) };
  }

  return { build, titleCase, fill, unknownKeys, rating, aotd, protection };
})();
