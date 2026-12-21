# wikish

the free encyclopedia anyone can edit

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

content is available under the Do What The Fuck You Want To Public License.
