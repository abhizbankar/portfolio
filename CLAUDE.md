# Portfolio

Abhinav Bankar's public portfolio, in the Paper design he picked on 2026-11-04. Static site: `index.html`, three service pages in `services/`, the case studies in `case-studies/`, `styles.css`, `tape.js` and `site.js` (night mode, animations, phone sliders). No build step, so every page carries its own copy of the nav and contact block. GSAP 3.12.5 and ScrollTrigger are in `vendor/`, fonts in `fonts/`. The pages load nothing from other sites.

@docs/LESSONS.md

## Setup and checks

- Fresh clone, or dependencies missing: follow **Setup** in `docs/DEVELOPMENT.md` first.
- Before every commit, run the checks under **Tests and checks** there. They are the same as CI.

## Layout

- Repo root: the pages, stylesheets and scripts that go live.
- `fonts/`, `images/`: self-hosted fonts, product screens and the link preview.
- `services/`, `case-studies/`: one folder per page, each with an `index.html`. `case-studies.html` only sends old links on.
- `Screenshots/`: every screen of the site, for the README. Not on the public site. Retake a shot when its screen changes visibly.
- `scripts/check.mjs`: the browser check.
- `docs/`: `ARCHITECTURE.md` (how it fits together), `DEVELOPMENT.md` (setup, running, testing, the image recipe), `DEPLOY.md` (going live), `SITE-RULES.md` (design and copy rules), `STATUS.md` (what is done and what is waiting on him), `decisions/` (why things are the way they are).

## Rules for this repo

- Commit only when asked, and tell him before every push. Stage explicit paths, never `git add -A`.
- No AI credit anywhere: no co-author or session trailers, no "Generated with" lines, no mention of AI tools in commits, PRs, tags, the README or code comments.
- Verify by running, and look at screenshots yourself, before saying something works.
- His public GitHub is `abhizbankar`, and the site links there. The old public repo on `old-account` is not this repo's remote.
- Never invent facts or numbers, and don't strengthen a claim. If a line needs a number you don't have, ask him. The confirmed numbers and client facts are in `CLAUDE.local.md` (git-ignored, on this machine only).
- No client names in the site's copy except those he has approved (see `CLAUDE.local.md`). Names inside the app screenshots are fictional demo data.
- Read `docs/SITE-RULES.md` before changing the site, and update `docs/STATUS.md` when something on it changes.
