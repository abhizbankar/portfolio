# Architecture

## Overview

A static site of eight pages, built with Astro, with no server code. `npm run build` writes plain HTML to `dist/`, and no framework code reaches the browser. The main idea is that **the HTML is complete on its own**. JavaScript only improves it. With no JavaScript, or if GSAP fails to load, every section, project and screen still shows in order.

## Components

| Component | Responsibility | Lives in |
| --- | --- | --- |
| Home page | Hero, What I build, Projects, how it works, About, tech tape, contact | `src/pages/index.astro` |
| Service pages | What each service does, real cases with sources, proof, and what makes it cost more | `src/pages/services/`, `src/components/` |
| Case studies | A list of folders, then one page per project, with link tabs, screens and feature tiles | `src/pages/case-studies/`, `src/layouts/CaseStudy.astro` |
| Old case study links | `case-studies.html?project=` from the first site gets a 301 to the case studies list, which sends it on to the project's page | `public/_redirects`, `src/pages/case-studies/index.astro` |
| Page shell | Head tags, nav, back-to-top and the shared scripts, once | `src/layouts/Base.astro` |
| Styling | Fonts, light and night colours, layout, phone rules, print rules | `src/styles.css` |
| Tech tape | The animated police-tape tech stack on the home page, with a pause button | `src/styles.css`, `public/tape.js` |
| Site behaviour | Night mode, smooth scrolling, back-to-top, the Home tab, the full-screen screen viewer, swipe progress bar, slider tabs and their one-time nudge, phone folds, opening the next page early, reveal animations | `public/site.js` |
| Assets | Self-hosted fonts, product screens and `share.jpg`, the link preview card drawn by `scripts/share-card.html` | `public/fonts/`, `public/images/` |
| Hosting rules | What is served and on which domain, security headers, 30-day cache on `/images` and `/fonts`, and 301s for addresses without a trailing slash | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, and `scripts/csp.mjs`, which adds the inline script hashes to the CSP after each build |
| Deploy | Runs by hand, after the checks | `.github/workflows/deploy.yml` |
| Not found page | Served by Cloudflare for any unknown address, with a 404 status | `src/pages/404.astro` |
| Search files | Search engine rules and the page list | `public/robots.txt`, `public/sitemap.xml` |
| Browser check | Catches what can quietly break the site, on every page at seven screen widths | `scripts/check.mjs` |

## How a page loads

1. A small inline script sets `data-theme` on `<html>` before paint, so night mode never flashes white. It also adds `js`, and `pop` where the browser has popovers, so the nav shows the night mode switch and the Services pill from the first frame instead of jumping when `site.js` runs.
2. The HTML renders in full, with the plain tech list and every folder and screen in order.
3. `tape.js` swaps the plain list for the moving tape strips.
4. An inline script on each case study page builds the screen viewer straight after the folder, so the screens don't flash. Each service page has a small inline script for its tool, which unhides that section. With no JavaScript the tool stays hidden and the rest of the page reads in full.
5. `site.js` builds the phone tabs, and shuts the `details.fold` sections on phones. With no JavaScript they stay open.
6. Home only: GSAP and ScrollTrigger load from `public/vendor/`. `site.js` hides content for its reveal animations only after GSAP has loaded, and skips them for people who prefer reduced motion. The other pages leave GSAP out, because they have nothing for it to reveal.

Moving between pages uses the browser's own view transition: the old page goes at once and the new one rises in over the same background, with the nav held still and not faded. Phones (under 768px) skip it and change page plainly, because mobile Brave and Chrome drew the tab bar below the screen during the fade. The Services slip closes on `pageswap`, before the old page is captured, so it doesn't fade over the next one. In Chrome and Edge, speculation rules in the head of `Base.astro` prepare a page as its link is pressed; Brave usually turns this off, so there each page loads as you tap. Browsers without either simply change page. Night mode colours are tokens under `:root` and `:root[data-theme="dark"]` in `src/styles.css`. Each screen is a `<picture>` that offers AVIF first, with WebP as the fallback.

## Data

None. There is no database or form backend, and all content is in the HTML. Cloudflare Web Analytics counts visits: Cloudflare adds its script to each page as it serves it, and `public/_headers` allows that one outside script.

## External services

| Service | Used for | Configuration |
| --- | --- | --- |
| Cloudflare | Hosting, the domain, DNS, email forwarding, and the www and https redirects | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, [DEPLOY.md](DEPLOY.md) |

Why it is built this way: see [decisions/](decisions/).
