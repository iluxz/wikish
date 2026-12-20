# wikish

the free encyclopedia anyone can edit (nobody should)

type any word → get an instant fake wikipedia-style article, fully cursed.

- **deterministic** — the same word always generates the same article (`?q=bread` is shareable forever)
- **seeded prng** — xmur3 + mulberry32, zero randomness on reload
- **6 article types** — corporation, video game, person, operating system, food, conspiracy theory
- **infobox** with a procedurally drawn logo, a fake CEO who is probably missing, and a fate like "lost in the mail"
- **sections** — history, controversy (always exists), references citing *The Breadening: A Memoir*, categories like `Articles written at 3am`
- **dark mode** — in settings, saved to localStorage, no white flash
- **lore-drenched** — brain liquidation inc., sidewaysloading, the bread foundation, jbo in the reactor, tabula mines

## run it

no build step, no dependencies, static files only:

```sh
python -m http.server 8090
```

then open `http://localhost:8090`

## test it

```sh
node test/smoke.js
```

asserts determinism, zero unfilled `{placeholders}`, a/an grammar, no junk values. prints `ALL OK` or exits non-zero.

## structure

```
index.html      page shell + settings
style.css       wikipedia skin + dark mode
js/prng.js      seeded prng (xmur3 hash + mulberry32)
js/corpus.js    sentence templates, word pools, lore
js/article.js   template assembly + placeholder filling
js/app.js       search, render, url sync, toasts
test/smoke.js   engine smoke test (node)
```

content is available under the Do What You Want Public License.
