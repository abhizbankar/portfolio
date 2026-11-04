# Portfolio

Abhinav Bankar's public portfolio, in the Paper design he picked on 2026-11-04. Static site: `index.html`, `case-studies.html`, `styles.css`, `tape.css`, `tape.js`, `case-studies.js` and `site.js` (night mode, animations). No build step. GSAP 3.12.5 and ScrollTrigger load from cdnjs. Fonts are self-hosted in `fonts/`.

@docs/LESSONS.md

## Setup and checks

- Fresh clone, or dependencies missing: follow **Setup** in `docs/DEVELOPMENT.md` first.
- Before every commit, run the checks under **Tests and checks** there. They are the same as CI.

## Layout

- Repo root: the pages, stylesheets and scripts that go live.
- `fonts/`, `images/`: self-hosted fonts, product screens and the link preview.
- `Screenshots/`: every screen of the site, for the README. Not on the public site. Retake a shot when its screen changes visibly.
- `scripts/check.mjs`: the browser check.
- `docs/`: `ARCHITECTURE.md` (how it fits together), `DEVELOPMENT.md` (setup, running, testing, the image recipe), `DEPLOY.md` (going live), `decisions/` (why things are the way they are).

## Rules for this repo

- Commit only when asked, and tell him before every push. Stage explicit paths, never `git add -A`.
- No AI credit anywhere: no co-author or session trailers, no "Generated with" lines, no mention of AI tools in commits, PRs, tags, the README or code comments.
- Verify by running, and look at screenshots yourself, before saying something works.
- His public GitHub is `abhizbankar`, and the site links there. The old public repo on `old-account` is not this repo's remote.

## Where it stands (2026-11-04)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is not deployed. `scripts/check.mjs` passes. The last Lighthouse run, on a local Vercel-like server, gave home 98 mobile and 100 desktop for performance and 100 for the case studies, with accessibility and SEO at 100. Home best practices was 96, only because `images/photo.jpg` is missing. That run was before the six promise cards and the screen viewer move, so rerun it after deploying.

Waiting on him:

- Adding his portrait as `images/photo.jpg`. He confirmed the photo on 2026-11-05: `file_000000003d9482119c5f4cb80bd5480f.png` in his Windows Downloads. Crop it for the frame, then retake `Screenshots/05-about.png`.
- Prices and a typical timeline, if he wants them on the site.
- Confirm the wording "You get a link to the real thing while it's being built" and "two years" on the incident card.
- The trail lists 2024 (Masters) before Jan 2024 (Capgemini). Confirm the order.

Not done or not tested: the deploy steps in `docs/DEPLOY.md`, SEO service pages, real phones, Safari, tapping the real WhatsApp link, live link previews and a real 4K monitor.

## Deploy

The site's address is `https://abhizbankar.com/`, hosted on Vercel with no build step. `vercel.json` caches images and fonts for 30 days, so replace a file under a new name if it must change at once. `.vercelignore` keeps the docs, scripts and repo files off the public site. Canonical links, `og:` tags, the Person data in `index.html`, `robots.txt` and `sitemap.xml` all use that address. Update `lastmod` in `sitemap.xml` after real content changes.

## Easy to break

- The look is coloured cut paper, not an engineering theme. Don't bring back graph paper, drawings, stamps or title blocks.
- The page must stay readable with no JavaScript or a blocked CDN: only hide content from inside `site.js` once GSAP has loaded, and keep the reduced-motion guard. The tape follows the same rule: the plain stack list is the default, and tape.js swaps the strips in.
- Screens are AVIF at quality 70 with 4:4:4 colour, because lower settings or WebP blur small text: `name.avif` (full size) and `name-800.avif`, with a 1200px `name.webp` fallback in a `<picture>`. Add all three for a new screen, from a lossless original. `images/share.jpg` is the link preview, a screenshot of the hero: retake it if the hero changes.
- Bumping GSAP means updating both `integrity` hashes on both pages, or the scripts stop loading.
- Glass is only on the floating nav. Keep it off the paper sheets, and keep `--glass` opaque enough for text to read over the dark tape band.
- Night mode tokens are the `:root[data-theme="dark"]` block. Service cards keep their pastel colours on purpose.
- Fonts are Fraunces (soft, wonky cut) for headings, Figtree for text and Anton for the tape and EVERYTHING, all latin-only woff2 files. Fraunces is pinned to SOFT 100 and WONK 1 in the file, so changing those means downloading it again. He picked this pairing on 2026-11-04.
- `case-studies.html` opens one paper folder per project, with tabs, a screen viewer whose caption and named buttons sit in the left column (each `figure` needs `data-label` and a `figcaption`) and feature tiles, built in `case-studies.js`, which runs straight after the folders so they never flash. Links use `?project=name`, not `#name`, so the page opens at its top. With no JavaScript every folder and screen shows in order, so keep the HTML complete.
- Content stops at 1560px through `--gutter`, and the nav lines up with it at every width. Check 1920 and 2560 as well as phones.
- No black icon art. The hero shows real product screens with real features pinned on, and each service card shows a small real-world example. Those examples are made up, so they stay labelled "Example:" and never name a client.
- His portrait goes at `images/photo.jpg`. The empty frame is intentional until then, and `onerror` removes the image so nothing shows broken.
- He is in Pune, and page titles target "freelance full stack developer in Pune". Keep Pune in the home title, description and hero. New pages go in `sitemap.xml`.
- Copy reads like a working freelancer: name the deliverables and keep the process concrete. Vague or clever lines were rejected ("why are we generalising"). Stock phrases such as "passionate" or "scalable solutions" stay out.
- What he offers: automation for repeated tasks, AI agents, websites and apps. He also takes college projects and anything feasible, and sells on shipping fast and secure with no long delays. The six promise cards under "Yes, that too" sell him to clients and recruiters: each needs proof from his real work, or his say-so. The "What I build" sheet is the home for that range, and it is allowed to be eccentric (torn-paper ransom words, joke scraps); the three projects stay as proof.
- About me is a treasure trail timeline in a small card, not paragraphs. Education is one stop only, his Masters in Computer Applications with 8.9 CGPA in 2024, with no universities. Marvel-style branding stays out.
- Never invent facts or numbers, and don't strengthen a claim. If a line needs a number you don't have, ask him. The confirmed numbers and client facts are in `CLAUDE.local.md` (git-ignored, on this machine only).
- Claim wording: Helpdesk is the company's in-house support platform, not SaaS. Email intake polls "on a 2-minute schedule", which is not a two-minute guarantee. The SonarQube result came from a single backend scan. Say "low escalation rate", not lowest on the team. The knowledge base is internal, not part of email intake.
- Experience is infra, then development: Capgemini Jan 2024 to Jun 2026 was Infrastructure Engineer work, and developer work starts at Inventive Business Solutions in Jun 2026. Never word it as about 3 years of development.
- `helpdesk.inventivebizsol.co.in` is UAT. The link label "Check live" is his choice; don't call it "live" or "production" anywhere else.
- client screens come from the local app, seeded with `.test` placeholders. Open it at `localhost:5185`, not `127.0.0.1` (the dev server blocks its scripts there). Keep its WhatsApp screen out: it shows a verify token. Most Helpdesk ticket and knowledge screens show client names, so `images/` only holds screens checked by eye.
- Project text is a brief overview of what it does for people. No counts, internals or jargon like "types" or "REST APIs"; that detail belongs in `case-studies.html`.
- Projects have no tag line above the name, and no completion percentages: he removed both.
- On stacked layouts, headings, buttons and short standalone items are centred, and buttons run full width on phones. Paragraphs, lists, the trail and step text stay left on purpose.
- Phones have their own layouts in the `max-width: 560px` block: short nav (AB, three links), swiped folders with a progress bar set by `--p` in `site.js`, one-line steps and a straight dotted trail. Check 320px and 390px after any change there.
- Exactly three projects: Inventive Helpdesk, client IT Service Desk, Support Take-off. The other projects stay off on purpose.
- No client names, except FootLocker Corporation on the Capgemini stop, which he asked for by name. Look at every screenshot before adding it; most Helpdesk ticket screens show one.
- His number is on the site only inside the WhatsApp link (he asked for it on 2026-11-04). Don't print it as text. The resume PDF stays off.
