// wikish domain lookup — deterministic cursed WHOIS for any domain.
// same engine as articles: the domain string IS the seed, so bread.com
// always returns the same cursed registry record.
const DOMAIN = (function () {
  const REGISTRARS = [
    "Void Registrar LLC (unlicensed)",
    "Big Domains Inc.",
    "the Bread Registry",
    "Panicking Registrar Corp",
    "GoDaddy (a legally distinct clone)",
    "Sideways Domains & Foam",
    "the Basement Registrar",
  ];
  const STATUSES = [
    "ok (lying)",
    "clientTransferProhibited (and clientHappinessProhibited)",
    "active (allegedly)",
    "pending (since forever)",
    "redemption period (emotional)",
    "auto-renewed by something that never sleeps",
  ];
  const NS_TEMPLATES = [
    "ns1.{W}.void",
    "ns2.please-panic.{W}",
    "ns1.bread.thevoid",
    "ns3.sideways.{W}",
    "ns1.{W}.internally-conflicted",
    "ns4.do-not-reply.{W}",
  ];
  const TXT = [
    "please panic",
    "v=spf1 include:bread -all",
    "the void was here",
    "this domain is a hologram",
    "v=DKIM; k=bread; p=trustme",
    "do not look directly at this record",
  ];
  const MX = [
    "10 mail.{W} (routes to a fax machine)",
    "0 the void (bounces everything)",
    "50 bread.thevoid (nobody emptying it)",
    "100 the CEO's inbox (missing)",
  ];
  const IPS = [
    "42.42.42.42",
    "127.0.0.1 (the soul's loopback)",
    "0.0.0.0",
    "999.999.999.999 (invalid, spiritually valid)",
    "10.0.0.bread",
    "6.6.6.6 (the sixth sixth)",
    "203.0.113.7 (reserved for nonsense)",
  ];
  const TLS = [
    "expired spiritually",
    "valid until someone looks at it",
    "issued by the Bread CA (unaccredited)",
    "self-signed by the void",
    "revoked for vibes",
  ];
  const HEALTH_NOTES = [
    "the domain is fine. YOU are the problem.",
    "score held back by one (1) unpatched regret",
    "would be higher but the DNS argues with itself",
    "certified bread-free, which is bad for bread",
    "the health inspector was the void all along",
  ];
  const REGISTRAR_NOTES = [
    "whois history shows the domain was {disaster} in {Y}.",
    "the registered owner is listed as \"{Nick}\", which {respout}.",
    "last WHOIS query was filed by {Crackpot} at 3am; {Crackpot} has not been seen since.",
    "the registry record ends with a note reading \"do not open\". it was opened.",
  ];
  const ORGS = [
    "Brain Liquidation Inc. (subsidiary)",
    "The Bread Foundation (offshore)",
    "Sidewaysloading Logistics",
    "Potato Computing (shell company)",
    "a P.O. box in Tabula Mines",
    "whoever registered this at 4am",
  ];
  const MONTHS = ["January", "March", "May", "July", "September", "November", "February", "October"];

  function lookup(raw) {
    const d = String(raw || "").trim().toLowerCase();
    const rng = PRNG.makeRng("domain:" + d);
    const fill = (s) => Article.fill(s, d, rng, { w: d });
    const day = rng.int(1, 28);
    const mon = rng.pick(MONTHS);
    const year = rng.int(1987, 2024);
    const year2 = year + rng.int(3, 30);
    const ns = [fill(rng.pick(NS_TEMPLATES)), fill(rng.pick(NS_TEMPLATES))].filter(
      (v, i, a) => a.indexOf(v) === i
    );
    while (ns.length < 2) ns.push("ns" + (ns.length + 1) + ".bread.thevoid");

    return {
      domain: d,
      registrar: rng.pick(REGISTRARS),
      registered: `${day} ${mon} ${year}`,
      expires: rng.chance(0.4)
        ? "never (auto-renewed by something that never sleeps)"
        : `${day} ${mon} ${year2}`,
      status: rng.pick(STATUSES),
      owner: rng.pick(CORPUS.founders) + " <" + (d.split(".")[0] || "root") + "@" + d + ">",
      org: rng.pick(ORGS),
      ip: rng.pick(IPS),
      nameServers: ns,
      records: [
        ["A", rng.pick(IPS)],
        ["MX", fill(rng.pick(MX))],
        ["TXT", '"' + rng.pick(TXT) + '"'],
        ["CNAME", rng.chance(0.5) ? "your mother" : "the void (canonical name of everything)"],
        ["AAAA", "the IPv6 nobody asked for"],
      ],
      tls: rng.pick(TLS),
      health: rng.int(1, 99) + "/100 — " + rng.pick(HEALTH_NOTES),
      abuse: "abuse@" + d + " (nobody reads it)",
      note: fill(rng.pick(REGISTRAR_NOTES)),
      queried: rng.chance(0.5)
        ? "queried by " + rng.pick(CORPUS.founders) + " just now (you)"
        : "queried by " + rng.pick(CORPUS.crackpots) + ", earlier today, suspiciously",
    };
  }

  return { lookup };
})();
