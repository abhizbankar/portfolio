# Architecture

## Overview

A static site of two pages with no build step and no server code. The main idea is that **the HTML is complete on its own**. JavaScript only improves it. With no JavaScript, or with the CDN blocked, every section, project and screen still shows in order.

## Components

| Component | Responsibility | Lives in |
| --- | --- | --- |
| Home page | Hero, What I build, Projects, how it works, About, tech tape, contact | `index.html` |
| Case studies | One paper folder per project, with tabs, screens and feature tiles | `case-studies.html`, `case-studies.js` |
| Styling | Fonts, light and night colours, layout, phone rules, print rules | `styles.css` |
| Tech tape | The animated police-tape tech stack on the home page | `tape.css`, `tape.js` |
| Site behaviour | Night mode, smooth scrolling, back-to-top, swipe progress bar, slider tabs, reveal animations | `site.js` |
| Assets | Self-hosted fonts, product screens and `share.jpg`, the link preview | `fonts/`, `images/` |
| Hosting rules | 30-day cache on `/images` and `/fonts`, no deploys on push, and what stays off the public site | `vercel.json`, `.vercelignore` |
| Deploy | Runs by hand, after the checks | `.github/workflows/deploy.yml` |
| Not found page | Served by Vercel for any unknown address | `404.html` |
| Search files | Search engine rules and the page list | `robots.txt`, `sitemap.xml` |
| Browser check | Catches what can quietly break the site, at six screen widths | `scripts/check.mjs` |

## How a page loads

1. A small inline script sets `data-theme` on `<html>` before paint, so night mode never flashes white.
2. The HTML renders in full, with the plain tech list and every folder and screen in order.
3. `tape.js` swaps the plain list for the moving tape strips.
4. `case-studies.js` runs straight after the folders in the HTML, so they don't flash before the tabs appear. Links open a folder with `?project=helpdesk`, `client` or `take-off`.
5. GSAP and ScrollTrigger load from cdnjs with `integrity` hashes. `site.js` hides content for its reveal animations only after GSAP has loaded, and skips them for people who prefer reduced motion.

Night mode colours are tokens under `:root` and `:root[data-theme="dark"]` in `styles.css`. Each screen is a `<picture>` that offers AVIF first, with WebP as the fallback.

## Data

None. There is no database, form backend or analytics. All content is in the HTML.

## External services

| Service | Used for | Configuration |
| --- | --- | --- |
| cdnjs | GSAP and ScrollTrigger, the only outside code | The `integrity` hashes on both pages |
| Vercel | Hosting | `vercel.json`, `.vercelignore`, [DEPLOY.md](DEPLOY.md) |
| Cloudflare | DNS for `abhizbankar.com` | [DEPLOY.md](DEPLOY.md) |

Why it is built this way: see [decisions/](decisions/).
