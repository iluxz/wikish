// wikish talk pages — generated discussion threads about the article.
// reuses Article.build(word)'s facts, so the arguments reference the SAME
// founder/year/fate the article states (cursed meta-consistency).
const TALK = (function () {
  const USERS = [
    "BreadEnjoyer87", "TheRealCelsius", "NotAJbo", "FilingClerk42",
    "VoidCorrespondent", "MangoPipelineFan", "SidewaysStan", "ObjWasRight",
    "A Guy Named Steve", "ThreeRaccoons", "please_stop_editing", "bread",
    "NeutralityPolice", "TheCEO (missing)",
  ];

  const TOPICS = [
    {
      title: "Founding year — which is it?",
      posts: [
        "The infobox says founded {Y}, the lead says founded {Y}, and yet three of you keep changing it to {Y2}. The sources say {Y}. Stop.",
        "I changed it to {Y2} because it LOOKED better. That is research.",
        "Retired. The {Y} citation is a fax from {Founder} and honestly that is the best source this article has ever had.",
      ],
    },
    {
      title: "This article is an advertisement",
      posts: [
        "Every section reads like {Founder} paid for it. Which, to be fair, {Founder} probably did.",
        "It does not read like an ad. It reads like an ad written by someone who has never seen an ad.",
        "NPOV tags added. Removed them. Added them again. This is my life now.",
      ],
    },
    {
      title: "Merge proposal: into {Nick}",
      posts: [
        "Per WP:NOT, this page should be merged into {Nick}. The topics are identical (I have not read either page).",
        "Oppose. Merging would create a super-article and we all know how the last super-article ended ({disaster}).",
        "Closed as too confusing. The proposer then merged their own user page into a sandwich.",
      ],
    },
    {
      title: "Fate section is unsourced",
      posts: [
        "The fate field literally says \"{fate}\". Who sourced this? Who CONFIRMED this?",
        "Source: it happened. Everyone saw it. {Mag} wrote about it and everything.",
        "Adding {{citation needed}} to a section about a company that may or may not exist feels redundant but I did it anyway.",
      ],
    },
    {
      title: "Vandalism report: the bread line",
      posts: [
        "Someone added \"and also bread\" to the History section again. It has been reverted {N} times this week.",
        "That was me. It is true. Bread is historically relevant to {Wc}.",
        "Reverted. The bread line is not coming back. (The bread line came back.)",
      ],
    },
    {
      title: "Username change request",
      posts: [
        "I would like to be recognized as an official editor of {Wc}. My current username does not reflect my commitment.",
        "Your commitment is {N} edits, {N2} of which were undoing your own edits.",
        "Granted, under protest, and the protest is also under protest.",
      ],
    },
    {
      title: "The pronunciation is wrong",
      posts: [
        "The IPA says {pron} and I refuse to pronounce it that way. I will not be corrected by a wiki about {Wc}.",
        "It is OUR pronunciation now. That is how language works. That is how it has always worked.",
        "Locked. The pronunciation war of {Y} took enough.",
      ],
    },
    {
      title: "Can someone add the {City} office",
      posts: [
        "The headquarters section lists {City2} but everyone KNOWS the {City} office is the real one. Adding a map, a photo, and a apology.",
        "The {City} office burned down in {Y} (it was {disaster}). Please stop adding it back.",
        "Added it back. It is a spiritually standing building now.",
      ],
    },
  ];

  function build(word, viewer) {
    const art = Article.build(word); // deterministic — same facts as the article
    const rng = PRNG.makeRng("talk:" + art.word);
    const extra = { facts: art.facts, w: art.word, pron: art.pron, type: null };
    const months = ["January", "March", "May", "July", "September", "November"];
    const fill = (s) => Article.fill(s, art.word, rng, extra);

    const count = rng.int(3, 5);
    const picks = rng.sample(TOPICS, count);
    const threads = picks.map((t) => {
      const day = rng.int(1, 28);
      const year = rng.int(2016, 2026);
      const posts = t.posts.map((p, i) => {
        const u = i === 0 ? rng.pick(USERS) : rng.pick(USERS);
        return {
          user: u,
          text: fill(p),
          stamp:
            String(rng.int(0, 23)).padStart(2, "0") +
            ":" +
            String(rng.int(0, 59)).padStart(2, "0") +
            ", " +
            day +
            " " +
            rng.pick(months) +
            " " +
            (year + i) +
            " (UTC)",
          indent: i === 0 ? 0 : rng.int(1, 2),
        };
      });
      return { title: fill(t.title), posts };
    });

    // when logged in, the viewer gets one thread of their own history
    let mine = null;
    if (viewer) {
      mine = {
        title: "Your talk page",
        posts: [
          {
            user: viewer,
            text:
              "Welcome to your talk page. Nobody has written here yet, which is either respect or indifference.",
            stamp: "03:14, 1 January 2026 (UTC)",
            indent: 0,
          },
        ],
      };
    }

    return {
      title: art.title,
      threads,
      mine,
      viewer: viewer || null,
      stat: rng.int(2, 97) + " edits · " + rng.int(1, 40) + " watchers · last edited by " + rng.pick(USERS),
    };
  }

  return { build };
})();
