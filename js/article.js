// wikish article engine — assembles an article object from templates
const Article = (function () {
  // placeholder keys nothing could resolve — test/smoke.js asserts this stays
  // empty after filling every template, so a future template typo gets caught
  const unknownKeys = new Set();

  function titleCase(s) {
    return s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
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
    if (ttype) {
      if (typeof ttype.sub === "string") subs.sub = ttype.sub;
      if (Array.isArray(ttype.things)) subs.thing = rng.pick(ttype.things);
      if (Array.isArray(ttype.adj)) subs.adj = rng.pick(ttype.adj);
      if (Array.isArray(ttype.genres)) subs.genre = rng.pick(ttype.genres);
      if (Array.isArray(ttype.mechs)) subs.mech = rng.pick(ttype.mechs);
      if (Array.isArray(ttype.distros)) subs.distro = rng.pick(ttype.distros);
      if (Array.isArray(ttype.features)) subs.feature = rng.pick(ttype.features);
      if (Array.isArray(ttype.kinds)) subs.kind = rng.pick(ttype.kinds);
      if (Array.isArray(ttype.servings)) subs.serving = rng.pick(ttype.servings);
      if (Array.isArray(ttype.claims)) subs.claim = rng.pick(ttype.claims);
      if (Array.isArray(ttype.occ)) subs.occ = rng.pick(ttype.occ);
      if (Array.isArray(ttype.occ2)) subs.occ2 = rng.pick(ttype.occ2);
      if (Array.isArray(ttype.notable)) subs.notable = rng.pick(ttype.notable);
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

  function build(word) {
    const w = normalizeWord(word);
    const rng = PRNG.makeRng(w);
    const type = rng.pick(CORPUS.types);
    const year = rng.int(1965, 2025);
    const city = rng.pick(CORPUS.cities);
    const pron = fakePron(w, rng);
    const extra = { year, city, type, w, pron };

    const sections = [];

    // type-specific lead is the type's own template
    const lead = fill(type.lead, w, rng, extra);

    for (const sid of type.sections) {
      if (CORPUS.sections[sid]) {
        const def = CORPUS.sections[sid];
        sections.push({
          title: def.title,
          html: paras(def.paras, w, rng, extra),
        });
      }
    }

    // see also (always, generated links)
    const alsoCount = rng.int(4, 7);
    const picks = rng.sample(CORPUS.seealso, alsoCount);
    sections.push({
      title: "See also",
      html: [
        '<p class="seealso">' +
          picks
            .map((t) => `<a href="?q=${encodeURIComponent(t.split(" ")[0])}">${t}</a>`)
            .join(" · ") +
          "</p>",
      ],
    });

    // references (always)
    const refCount = rng.int(3, 6);
    const refs = [];
    for (let i = 0; i < refCount; i++) {
      refs.push(
        `<li>${rng.pick(CORPUS.mags)}, "${fill("{quote}", w, rng, extra)}" (${rng.int(1990, 2026)}).</li>`
      );
    }
    sections.push({
      title: "References",
      html: ['<ol class="refs">' + refs.join("") + "</ol>"],
    });

    // categories (always)
    const cats = rng.sample(CORPUS.categories, rng.int(3, 5)).map((c) =>
      fill(c, w, rng, extra)
    );
    sections.push({
      title: "Categories",
      html: [
        '<p class="cats">' +
          cats.map((c) => `<span class="cat">${c}</span>`).join("") +
          "</p>",
      ],
      isCategories: true,
    });

    // infobox
    const infobox = {
      logoSeed: rng.seed,
      type: type.id === "person" ? "Person" : type.id === "videogame" ? "Video game" : type.id === "os" ? "Operating system" : type.id === "food" ? "Food" : type.id === "conspiracy" ? "Conspiracy theory" : "Corporation",
      founded: rng.int(1950, 2024),
      fate: rng.pick([
        "Acquired by " + rng.pick(CORPUS.companies),
        "Defunct (allegedly)",
        "Still operating from a basement",
        "Merged into " + rng.pick(CORPUS.companies),
        "Lost in the mail",
      ]),
      hq: rng.pick(CORPUS.cities),
      founder: rng.pick(CORPUS.founders),
      ceo: rng.pick([...CORPUS.founders, "Unknown (see CEO disappearance)", "A cat (unconfirmed)", "Nobody since 1987"]),
      revenue: "$" + rng.int(1, 999) + "." + rng.int(0, 9) + "M",
      employees: rng.int(1, 99999),
      website: rng.pick(["www.", "intranet.", "old.", "definitely-not-a-virus."]) + w.replace(/\s+/g, "") + rng.pick([".com", ".inc", ".net", ".bread"]),
      color: rng.int(0, 360),
      num: rng.int(1, 99),
    };

    return {
      word: w,
      title: titleCase(w),
      type: type.id,
      lead,
      sections,
      infobox,
      pron,
      editorNote: rng.pick([
        "This page was last edited by " + rng.pick(CORPUS.founders) + " at 3:47 AM.",
        "This article may contain traces of bread.",
        "Content is available under the Do What You Want Public License.",
        "This page is in a constant state of becoming.",
      ]),
    };
  }

  return { build, titleCase, fill, unknownKeys };
})();
