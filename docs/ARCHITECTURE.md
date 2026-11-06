# Architecture

## Overview

A static site of eight pages, built with Astro, with no server code. `npm run build` writes plain HTML to `dist/`, and no framework code reaches the browser. The main idea is that **the HTML is complete on its own**. JavaScript only improves it. With no JavaScript, or if GSAP fails to load, every section, project and screen still shows in order.

## Components

| Component | Responsibility | Lives in |
| --- | --- | --- |
| Home page | Hero, What I build, Projects, how it works, About, tech tape, contact | `src/pages/index.astro` |
| Service pages | What each service does, real cases with sources, proof, and what makes it cost more | `src/pages/services/`, `src/components/` |
| Case studies | A list of folders, then one page per project, with link tabs, screens and feature tiles. Tabs, folder colours and Next links come from the project list | `src/pages/case-studies/`, `src/layouts/CaseStudy.astro`, `src/projects.js` |
| Old case study links | `case-studies.html?project=` from the first site gets a 301 to the case studies list, which sends it on to the project's page | `public/_redirects`, `src/pages/case-studies/index.astro` |
| Page shell | Head tags, the speculation rules, nav, back-to-top and the shared scripts, once | `src/layouts/Base.astro` |
| Shared data and parts | The three projects and the Helpdesk real case, shown on two service pages; the made-up job example (`kind` auto, ai, web or app) used on home's cards and the three service heroes | `src/projects.js`, `src/components/Example.astro` |
| Styling | Fonts, light and night colours, layout, phone rules, print rules | `src/styles.css` |
| Tech tape | The animated police-tape tech stack on the home page, with a pause button | `src/styles.css`, `public/tape.js` |
| Site behaviour | Night mode, smooth scrolling, back-to-top, the Home tab, the full-screen screen viewer, swipe progress bar, slider tabs and their one-time nudge, phone folds, opening the next page early, reveal animations | `public/site.js` |
| Assets | Self-hosted fonts, product screens and `share.jpg`, the link preview card drawn by `scripts/share-card.html` | `public/fonts/`, `public/images/` |
| Hosting rules | What is served and on which domain, security headers, 30-day cache on `/images` and `/fonts`, a one-year immutable cache on `/_astro/*`, and 301s for addresses without a trailing slash | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, and `scripts/csp.mjs`, which adds the inline script hashes to the CSP after each build |
| Deploy | Runs by hand, after the checks | `.github/workflows/deploy.yml` |
| Not found page | Served by Cloudflare for any unknown address, with a 404 status | `src/pages/404.astro` |
| Search files | Search engine rules and the page list | `public/robots.txt`, `public/sitemap.xml` |
| Browser check | Catches what can quietly break the site, on every page at seven screen widths | `scripts/check.mjs` |
| Regression tests | One test per bug found in the 2026-11-06 audit, each failing before its fix. `check.mjs` runs them | `scripts/regressions.mjs` |

## How a page loads

1. A small inline script sets `data-theme` on `<html>` before paint, so night mode never flashes white. It also adds `js`, `intro` on a first visit with motion allowed (it hides home's decorative hero pieces until `site.js` pops them in), and `pop` where the browser has popovers, so the nav shows the night mode switch and the Services pill from the first frame instead of jumping when `site.js` runs.
2. The HTML renders in full, with the plain tech list and every folder and screen in order.
3. `tape.js` swaps the plain list for the moving tape strips.
4. An inline script on each case study page builds the screen viewer straight after the folder, so the screens don't flash. The Automation page has a small inline script for its calculator, which unhides that section. With no JavaScript the calculator stays hidden and the rest of the page reads in full.
5. `site.js` builds the phone tabs, and shuts the `details.fold` sections on phones. With no JavaScript they stay open.
6. Home only: GSAP and ScrollTrigger load from `public/vendor/`. `site.js` hides content for its reveal animations only after GSAP has loaded, and skips them for people who prefer reduced motion. The hero text is not animated. The `intro` pieces are the one thing hidden earlier, and a 3 s CSS fallback shows them if `site.js` never runs. The other pages leave GSAP out, because they have nothing for it to reveal.

Moving between pages uses the browser's own view transition: the old page goes at once and the new one rises in over the same background, with the nav held still and not faded. Phones (under 768px) skip it and change page plainly, because mobile Brave and Chrome drew the tab bar below the screen during the fade. The Services slip closes on `pageswap`, before the old page is captured, so it doesn't fade over the next one. In Chrome and Edge, the speculation rules in the head of `Base.astro` (static, so `scripts/csp.mjs` hashes them) prepare a page when its link is hovered (eagerness "moderate"); Brave usually turns this off, so there each page loads as you tap. Browsers without either simply change page. `html` has `overflow-anchor: none`, because Chrome restores a phone page from an anchor element and the animated cards near the top put Back far off. After Back from the bfcache, `site.js` re-reads the theme on `pageshow`. Night mode colours are tokens under `:root` and `:root[data-theme="dark"]` in `src/styles.css`. Each screen is a `<picture>` that offers AVIF first, with WebP as the fallback.

## Data

None. There is no database or form backend, and all content is in the HTML. Cloudflare Web Analytics counts visits: Cloudflare adds its script to each page as it serves it, and `public/_headers` allows that one outside script.

## External services

| Service | Used for | Configuration |
| --- | --- | --- |
| Cloudflare | Hosting, the domain, DNS, email forwarding, and the www and https redirects | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, [DEPLOY.md](DEPLOY.md) |

Why it is built this way: see [decisions/](decisions/).
