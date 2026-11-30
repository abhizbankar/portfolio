# Portfolio

Abhinav Bankar's public portfolio, in the Paper design he picked on 2026-11-04, recoloured Cobalt & lemon on 2026-11-06. Static site built with Astro 7: pages in `src/pages/`, shared parts in `src/components/` and `src/layouts/`, styling in `src/styles.css`. `npm run build` writes plain HTML to `dist/`, and the pages ship no framework code. `src/scripts/tape.js` and `src/scripts/site.js` (night mode, animations, phone sliders) ship as files with hashed names under `/_astro/`; fonts are in `public/`; the animations use the browser's own animation APIs and CSS, with no library. The pages load nothing from other sites, except the Cloudflare Web Analytics script that Cloudflare adds when it serves them.

@docs/LESSONS.md

## Setup and checks

- Fresh clone, or dependencies missing: follow **Setup** in `docs/DEVELOPMENT.md` first.
- Before every commit, run the checks under **Tests and checks** there. They are the same as CI.
- Inline scripts in `.astro` files need `is:inline`, or Astro bundles and defers them and the page flashes.
- Only hide content from inside `site.js`, except home's `.disc` and `.piece:not(.p-main)`, which the `intro` class from Base's head script hides before first paint. Never hide the hero text. Details in `docs/SITE-RULES.md`.

## Layout

- `src/pages/`: one file per page. `src/layouts/` and `src/components/` hold everything pages share.
- `src/styles.css`: all styling. Astro minifies it and writes it into each page (`inlineStylesheets` in `astro.config.mjs`), because as a file it blocked the first paint for a round trip.
- `src/scripts/`: `site.js` and `tape.js`, loaded with `?url` imports so each build gives them a hashed, year-cached name. `astro.config.mjs` stops Vite inlining them as `data:` URLs, which the CSP would block.
- `public/`: copied to the site as is: fonts, images, `sitemap.xml`, `robots.txt`, and Cloudflare's `_headers` and `_redirects`.
- `Screenshots/`: every screen of the site, for the README. Not on the public site. Retake a shot when its screen changes visibly.
- `src/projects.js`: the five projects and the Helpdesk real case; tabs, folder colours and Next links read from it. `src/components/Example.astro`: the job example on home and the service heroes.
- `scripts/check.mjs`: the browser check, which also runs `scripts/regressions.mjs` (one test per audit bug; run alone with `node scripts/regressions.mjs`). `scripts/csp.mjs`: runs in `npm run build` and hashes inline scripts into `dist/_headers`. `scripts/screenshots.mjs`: retakes `Screenshots/`.
- `.claude/settings.json`: the build, serve, check and screenshot commands run without asking; `git push` and every Wrangler command always ask.
- `docs/`: `ARCHITECTURE.md` (how it fits together), `DEVELOPMENT.md` (setup, running, testing, the image recipe), `DEPLOY.md` (going live), `SITE-RULES.md` (design and copy rules), `STATUS.md` (what is done and what is waiting on him), `decisions/` (why things are the way they are).

## Rules for this repo

- Commit only when asked, and tell him before every push. Stage explicit paths, never `git add -A`.
- No AI credit anywhere: no co-author or session trailers, no "Generated with" lines, no mention of AI tools in commits, PRs, tags, the README or code comments.
- Verify by running, and look at screenshots yourself, before saying something works.
- His public GitHub is `abhizbankar`, and the site links there. His LinkedIn is `linkedin.com/in/abhinav-bankar`, not `abhizbankar` (that wrong address was on the site until 2026-11-06). The old public repo on `old-account` is not this repo's remote.
- Never invent facts or numbers, and don't strengthen a claim. If a line needs a number you don't have, ask him. The confirmed numbers and client facts are in `CLAUDE.local.md` (git-ignored, on this machine only).
- No client names in the site's copy except those he has approved (see `CLAUDE.local.md`). Names inside the app screenshots are fictional demo data.
- Read `docs/SITE-RULES.md` before changing the site, and update `docs/STATUS.md` when something on it changes.
