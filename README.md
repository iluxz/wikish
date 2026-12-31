# wikish

the free encyclopedia anyone can edit (nobody should)
its a fake wikipedia-ish page generator with fake info written by corpus.js served to article.js to make into a coherent sentence

## run it

no build step, static files only. deps are **vendored into the repo** (like the fonts in `media/fonts/`) — no CDN, no bundler, no npm — so the site still loads completely on github pages, githack and cloudflare pages:

```sh
python -m http.server 8090
```

then open `http://localhost:8090`

## test it

```sh
node test/smoke.js
```

asserts determinism, zero unfilled `{placeholders}`, a/an grammar, no junk values. prints `ALL OK` or exits non-zero.

## hosting (dual-mode: static + cloud)

wikish runs on two hosts with one codebase:

- **GitHub Pages** (default): pure static files, vendored deps only, zero servers. everything works, all data lives in localStorage. this is `iluxz.github.io/wikish`.
- **Cloudflare Pages** (backend mode): same files + `functions/` — real talk messages in KV, real global counters, cross-device login. free tier, no card, ever.

the site probes `/api/health` on load. no backend answering = silent fallback to localStorage (zero regression — that's the whole design).

**deploy to cloudflare (local, wrangler already authenticated):**

```sh
wrangler pages deploy . --project-name wikish
```

**deploy via CI:** set `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` repo secrets; `.github/workflows/deploy-cloudflare.yml` deploys on every push to main (and skips politely when the secrets aren't set).

**KV**: namespace `wikish-kv` (`5338e15dc05b4929aa85544946114a57`), binding `WIKISH_KV` — holds talk threads, global counters, users and sessions. free-tier quotas are plenty for a joke site.

**the catch (cursed, on purpose):** the server remembers your *first* password for a name. "any password works" still holds — until you try a *different* one. the toast warns you. it's that kind of site.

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
