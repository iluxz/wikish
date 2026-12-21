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

  return { build, USERS, VANDALS };
})();
