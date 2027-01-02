// wikish page history — deterministic fake revision history for an article.
// reuses Article.build(word)'s facts so the edits reference the real
// founder/year/fate the article states (vandalism about the bread line, etc.)
const HISTORY = (function () {
  const USERS = [
    "BreadEnjoyer87", "TheRealCelsius", "NotAJbo", "FilingClerk42",
    "VoidCorrespondent", "MangoPipelineFan", "SidewaysStan", "ObjWasRight",
    "A Guy Named Steve", "ThreeRaccoons", "please_stop_editing", "bread",
    "NeutralityPolice", "TheCEO (missing)", "WikiGoblin42", "UndoWarChampion",
  ];

  const VANDALS = [
    "Xx_BreadBoy_xX", "Mangoz_69", "definitely_not_jbo", "Sir_RVV",
    "BreadPhreak1998", "void_fan_2007", "N0Scope_Edit0r",
  ];

  const VANDAL_SUMMARIES = [
    "rvv rvv rvv",
    "LOL",
    "removed the boring parts (everything)",
    "bread is a slur",
    "THIS PAGE IS WRONG",
    "replaced the intro with \"no\"",
    "vandalism (i am the drama)",
    "800 exclamation marks added",
    "deleted the truth (it was embarrassing)",
  ];

  const SUMMARIES = [
    "added bread (again)",
    "undid vandalism by {vandal}",
    "reverted to last known good bread",
    "fixed a typo (the typo WAS the content)",
    "intro copyedit, mostly vibes",
    "removed the {Nick} fan club section",
    "replaced spaces with existential dread",
    "cited {Mag} four times for one claim",
    "restored the founding year after edit war #{N}",
    "undid edit by {vandal} (round {N})",
    "added {{citation needed}} to everything",
    "merged double spaces, created triple feelings",
    "removed personal fanfiction about {Founder}",
    "the {disaster} story basically wrote itself",
    "bot edit: standardized bread capitalization",
    "reverted {vandal} — we do NOT say that here",
    "fixed link to {seealsoish} (it was broken, like us)",
    "expanded the controversy section (it expanded itself)",
  ];

  function build(word, viewer) {
    const art = Article.build(word);
    const rng = PRNG.makeRng("history:" + art.word);
    const fill = (s) =>
      s
        .replace(/\{vandal\}/g, rng.pick(USERS))
        .replace(/\{Nick\}/g, art.facts.Nick || "the Big One")
        .replace(/\{Mag\}/g, art.facts.Mag || "PC Gamer")
        .replace(/\{Founder\}/g, art.facts.Founder || "Half a Braincell")
        .replace(/\{N\}/g, String(rng.int(2, 17)))
        .replace(/\{disaster\}/g, rng.pick(CORPUS.disaster))
        .replace(/\{seealsoish\}/g, rng.pick(CORPUS.seealso).split(" ")[0]);

    const months = ["Jan", "Mar", "May", "Jul", "Sep", "Nov", "Feb", "Oct", "Apr", "Dec"];
    const count = rng.int(4, 9);
    const baseYear = art.facts.Y2 || 2020;
    //1-2 revisions are actual vandalism (never the current one — that's
    // what the revert button is FOR). history remembers the war crimes.
    const vandalSpots = new Set();
    const nVand = rng.int(1, 2);
    while (vandalSpots.size < nVand) vandalSpots.add(rng.int(1, count - 1));
    const revs = [];
    for (let i = count - 1; i >= 0; i--) {
      const isV = vandalSpots.has(i);
      const user = isV ? rng.pick(VANDALS) : i === 0 && viewer ? viewer : rng.pick(USERS);
      revs.push({
        current: i === 0,
        vandal: isV,
        date: `${rng.int(1, 28)} ${rng.pick(months)} ${baseYear + (count - 1 - i)} ${String(rng.int(0, 23)).padStart(2, "0")}:${String(rng.int(0, 59)).padStart(2, "0")}`,
        user,
        size: rng.int(1200, 48000),
        delta: isV ? -rng.int(500, 9000) : rng.int(-900, 4200),
        minor: isV ? false : rng.chance(0.4),
        summary: isV ? rng.pick(VANDAL_SUMMARIES) : fill(rng.pick(SUMMARIES)),
      });
    }
    // built oldest → newest; reverse so current revision is first
    revs.reverse();

    return {
      title: art.title,
      revs,
      viewer: viewer || null,
      stat: count + " edits · " + rng.int(2, 14) + " editors · edit war intensity: " + rng.pick(["low", "medium", "the bread line incident", "historically violent"]),
    };
  }

  // ---------- revision text bodies (for diffs) ----------
  // deterministic prose for an article: same base for every revision,
  // then each revision applies ITS OWN seeded edits on top. diffs between
  // neighbouring revisions therefore show small, believable changes —
  // and vandal revisions show the carnage.
  function baseLines(word) {
    const art = Article.build(word);
    const rng = PRNG.makeRng("revbase:" + art.word);
    const f = art.facts || {};
    const who = f.Founder || f.CEO || f.Nick || "the founder";
    const city = f.City || f.city || "an unnamed city";
    const y1 = f.Y1 || f.year || 1978;
    const lines = [
      art.title + " is a " + art.type + " based in " + city + ", founded in " + y1 + " by " + who + ".",
      "it began as a small operation and grew into something nobody planned for.",
      'the early years were rough: funding was thin, the idea was thinner, and ' + who + ' has described the period as "a series of expensive lessons".',
      "by the mid-" + String(y1).slice(2, 4) + "s it had expanded into adjacent markets, mostly by accident.",
      "critics point to the incident as the turning point; defenders say it was fine.",
      "today it operates quietly, files its paperwork, and refuses to comment on any of this.",
    ];
    if (rng.chance(0.5)) {
      lines.splice(3, 0, "a " + rng.pick(["local", "trade", "regional"]) + " profile in " + (y1 + 4) + ' called it "promising, in a worrying way".');
    }
    return lines;
  }

  // what revision #idx's body looks like: benign edits tweak a line or
  // two, vandal revisions replace whole lines with the classics
  function revLines(word, idx, rev) {
    const art = Article.build(word);
    const lines = baseLines(art.word);
    const rng = PRNG.makeRng("revlines:" + art.word + ":" + idx);

    if (rev && rev.vandal) {
      const n = rng.int(2, 3);
      for (let i = 0; i < n; i++) {
        lines[rng.int(0, lines.length - 1)] = rng.pick([
          "no",
          "bread is a slur",
          "LOL",
          "THIS PAGE IS WRONG",
          "800 exclamation marks added!!!!!!!!!!!!!!!!",
          "replaced the intro with \"no\"",
        ]);
      }
      if (rng.chance(0.5)) lines.unshift("removed the boring parts (everything)");
      return lines;
    }

    const n = rng.int(1, 2);
    for (let i = 0; i < n; i++) {
      const at = rng.int(0, lines.length - 1);
      const mode = rng.int(0, 2);
      if (mode === 0) {
        lines[at] += " " + rng.pick([
          "this sentence was added later.",
          "a footnote was appended here, then removed, then appended again.",
          "someone cited the same magazine four times for this claim.",
          "the wording was softened after a complaint.",
        ]);
      } else if (mode === 1) {
        lines[at] = lines[at].replace(/\.$/, ", allegedly.");
      } else {
        lines.splice(at, 0, rng.pick([
          "an editor inserted this line during an edit war and nobody noticed for six months.",
          "this paragraph exists because someone lost a bet.",
          "citation needed, obviously.",
        ]));
      }
    }
    return lines;
  }

  function revText(word, idx, rev) {
    return revLines(word, idx, rev).join("\n");
  }

  // ---------- diff engine ----------
  // word-level LCS. tokens keep their whitespace so both sides rejoin
  // into the exact original text. returns aligned rows for rendering:
  //   {kind:"same", text}          both columns plain
  //   {kind:"del",  text}          left only (removed)
  //   {kind:"ins",  text}          right only (added)
  //   {kind:"chg",  old:[], new:[]} changed line, word-marked segments
  // segments are {t: token, mark: "same"|"del"|"ins"}
  function markWords(a, b) {
    const aw = String(a).split(/(\s+)/);
    const bw = String(b).split(/(\s+)/);
    const n = aw.length, m = bw.length;
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Int32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = aw[i] === bw[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const oldSegs = [], newSegs = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (aw[i] === bw[j]) {
        oldSegs.push({ t: aw[i], mark: "same" });
        newSegs.push({ t: bw[j], mark: "same" });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        oldSegs.push({ t: aw[i], mark: "del" });
        i++;
      } else {
        newSegs.push({ t: bw[j], mark: "ins" });
        j++;
      }
    }
    while (i < n) oldSegs.push({ t: aw[i++], mark: "del" });
    while (j < m) newSegs.push({ t: bw[j++], mark: "ins" });
    return { old: oldSegs, new: newSegs };
  }

  function diff(oldText, newText) {
    const A = String(oldText == null ? "" : oldText).split("\n");
    const B = String(newText == null ? "" : newText).split("\n");
    const n = A.length, m = B.length;
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Int32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    // walk the LCS table into raw ops
    const ops = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { ops.push({ t: "=", a: A[i], b: B[j] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: "-", a: A[i] }); i++; }
      else { ops.push({ t: "+", b: B[j] }); j++; }
    }
    while (i < n) ops.push({ t: "-", a: A[i++] });
    while (j < m) ops.push({ t: "+", b: B[j++] });

    // merge each del/ins run: a two-sided run becomes one word-marked row
    const rows = [];
    let k = 0;
    while (k < ops.length) {
      if (ops[k].t === "=") {
        rows.push({ kind: "same", text: ops[k].a });
        k++;
        continue;
      }
      const dels = [], inss = [];
      while (k < ops.length && ops[k].t !== "=") {
        if (ops[k].t === "-") dels.push(ops[k].a);
        else inss.push(ops[k].b);
        k++;
      }
      if (dels.length && inss.length) {
        const mk = markWords(dels.join(" "), inss.join(" "));
        rows.push({ kind: "chg", old: mk.old, new: mk.new });
      } else if (dels.length) {
        for (const d of dels) rows.push({ kind: "del", text: d });
      } else {
        for (const s of inss) rows.push({ kind: "ins", text: s });
      }
    }
    return rows;
  }

  // ---------- NPC identities: the named editors actually get to be someone ----------
  // one true bio per pool name (users + vandals), shown on User: pages instead
  // of the generic random line. canon-flavored: these people live in wikish.
  const NPC_BIOS = {
    BreadEnjoyer87: "Owns forty percent of the bread-related articles and has never once cited a source that wasn't a bakery receipt.",
    TheRealCelsius: "Weather terrorist, retired. Claims the3-degree incident was 'atmospheric conditions' despite the confession in the talk pages.",
    NotAJbo: "Insists they are not jbo. Has never met jbo. jbo does not confirm or deny anything from inside the reactor.",
    FilingClerk42: "Files everything. Articles, complaints, people. Once filed a redirect to a redirect and called it a career peak.",
    VoidCorrespondent: "Reports live from the void. Their dispatches are mostly static, but the ones that decode are excellent.",
    MangoPipelineFan: "Unpaid hype department for the mango-powered pipelines. Will tell you about them. Will tell you again.",
    SidewaysStan: "First believer in sidewaysloading. Still waiting for the third direction to be recognized by the standards bodies.",
    ObjWasRight: "Historian of obj's various correct opinions. Keeps a running tally. The tally is long.",
    "A Guy Named Steve": "There is nothing more to say. That is the whole bio. He insisted.",
    ThreeRaccoons: "A single, normal user who is absolutely not three raccoons in a trench coat. The badge 'definitely not three raccoons' was self-awarded.",
    please_stop_editing: "Their username is a plea addressed to everyone else. They edit anyway. So does everyone else.",
    bread: "The ingredient itself holds an account here. Treats the bread articles as autobiography and takes the reviews personally.",
    NeutralityPolice: "Enforces point-of-view neutrality with extreme prejudice. Has been flagged for bias against having no bias.",
    "TheCEO (missing)": "CEO of a company that is reportedly liquidating brains. Last seen becoming the subject of breaking news. Again.",
    WikiGoblin42: "Lives in the back pages of the wiki, hoards citations, emerges only to fix a typo you made in2019.",
    UndoWarChampion: "Undefeated in edit wars nobody asked for. Their revert history reads like a war diary with spellcheck.",
    Xx_BreadBoy_xX: "Menace to bread-adjacent articles. Banned three times, each time under a slightly different bread name.",
    Mangoz_69: "Here for mango chaos and nothing else. Their edits are technically vandalism but emotionally celebratory.",
    definitely_not_jbo: "Definitely not jbo. Currently inside the reactor. Hates nyarch with a heat that predates this wiki. Will edit your article to say so.",
    Sir_RVV: "Knight of the revert button. Sir RVV because typing it three times is a tradition, not a typo.",
    BreadPhreak1998: "Bread-era phone phreaker. Claims they once made the bread foundation's switchboard play the national anthem. Cannot be disproven.",
    void_fan_2007: "Young, loud, deeply into the void. Posts cryptic warnings in article bodies that are somehow always on topic.",
    N0Scope_Edit0r: "Edits without previewing. Ever. Accuracy is for people who read their own work.",
  };

  return { build, revText, diff, USERS, VANDALS, NPC_BIOS };
})();
