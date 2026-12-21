# Architecture

## Overview

A static site of ten pages (home, How I work, Experience, the case studies list, five case studies and the 404 page), built with Astro, with no server code. `npm run build` writes plain HTML to `dist/`, and no framework code reaches the browser. The main idea is that **the HTML is complete on its own**. JavaScript only improves it. With no JavaScript, or if `site.js` fails to load, every section, project and screen still shows in order.

## Components

| Component | Responsibility | Lives in |
| --- | --- | --- |
| Home page | The stack hero, What should we build?, About, contact | `src/pages/index.astro`, `src/components/Hero.astro`, `Build.astro`, `Made.astro` |
| Home's 3D stack | The hero's opened app, drawn with three.js over its still picture on devices that can afford it | `src/scenes/stack.js`, `src/scenes/lib.js`, `scripts/stack-still.mjs` |
| How I work | The six steps every project follows, then contact | `src/pages/how-i-work.astro` |
| Experience | For recruiters: roles, work history, skills by stack layer, monitoring, three projects, then contact. Home's "I'm hiring" button and About link here | `src/pages/experience.astro` |
| Case studies | A list of the five projects, then one page per project: header screen, the problem, the numbers, more screens, features (past six they fold under Show more) and a Next link. Each page's copy lives in its own file; names, pills, tints, list order and Next links come from the project list | `src/pages/case-studies/`, `src/layouts/CaseStudy.astro`, `src/projects.js` |
| Old addresses | `/services/*` get a 301 to How I work; `case-studies.html?project=` from the first site gets a 301 to the case studies list, which sends it on to the project's page | `public/_redirects`, `src/pages/case-studies/index.astro` |
| Page shell | Head tags, the speculation rules, nav, back-to-top and the shared scripts, once | `src/layouts/Base.astro` |
| Shared data | The five projects, read by the case list, home and each case page's Next link | `src/projects.js` |
| Styling | Fonts, light and night colours, layout, narrow-screen and big-screen rules | `src/styles.css` |
| Site behaviour | Night mode, back-to-top, the contact line typing in, reveal on scroll, opening the next page early, and loading home's 3D stack when the device can afford it | `src/scripts/site.js` |
| Assets | Self-hosted fonts (Mona Sans Expanded, Geist, Geist Mono), product screens, the stack pictures and `share-stack.jpg`, the link preview card drawn by `scripts/share-card.html` | `public/fonts/`, `public/images/` |
| Hosting rules | What is served and on which domain, security headers, 30-day cache on `/images` and `/fonts`, a one-year immutable cache on `/_astro/*`, and 301s for addresses without a trailing slash | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, and `scripts/csp.mjs`, which adds the inline script hashes to the CSP after each build |
| Deploy | Runs by hand, after the checks | `.github/workflows/deploy.yml` |
| Not found page | Served by Cloudflare for any unknown address, with a 404 status | `src/pages/404.astro` |
| Search files | Search engine rules and the page list | `public/robots.txt`, `public/sitemap.xml` |
| Browser check | Catches what can quietly break the site, on every page at nine screen widths from 280 to 3840px, plus large fonts, a no-flex-gap pass for old TV browsers and the 3D stack in a software WebGL browser | `scripts/check.mjs` |
| Regression tests | One test per bug found in an audit or bug report since 2026-11-06, each failing before its fix. `check.mjs` runs them | `scripts/regressions.mjs` |

## How a page loads

1. A small inline script sets `data-theme` on `<html>` before paint, so night mode never flashes white. It also adds `js`, and `no-fgap` where flex rows ignore `gap` (it measures two empty items), so rows are spaced correctly from the first frame.
2. The HTML renders in full, with every section and screen in order. An inline script before the page scripts jumps to the address's `#section` on a fresh visit, because Chrome would scroll there only after those scripts load.
3. `site.js` then runs. It keeps the night switch, the browser bar colour and storage in step; shows back-to-top; types the contact note's line once on screen; and adds `.anim`, hides items that start below the fold with `.wait` and lets each one rise in once it is reached. Reveals are checked on scrolled and resized frames rather than by an IntersectionObserver, which never fires for an item a fast scroll jumps past. It skips them on a refresh or Back, and does nothing for people who prefer reduced motion. The hero text is never hidden or animated. No animation library loads.
4. On the visitor's first pointer move, key press or scroll, `site.js` decides whether to load the 3D stack (below). It waits so the three.js work stays off the load path (desktop Total Blocking Time).

Pages change plainly: there is no view transition. In Chrome and Edge, the speculation rules in the head of `Base.astro` (static, so `scripts/csp.mjs` hashes them) prepare a page when its link is hovered (eagerness "moderate"); Brave usually turns this off, so there each page loads as you tap. Browsers without either simply change page. `html` has `overflow-anchor: none`, because Chrome restores a page from an anchor element and animated items near the top put Back far off. After Back from the bfcache, `site.js` re-reads the theme on `pageshow`. The night mode switch changes the theme in one frame: `.theme-swap` turns off colour transitions while the new colours apply, so nothing fades on its own. The back-to-top button gets its transition only once the visitor taps, scrolls by wheel or presses a key (`.moved`), so the browser's scroll restore after a refresh doesn't animate it. Night mode colours are tokens under `:root` and `:root[data-theme="dark"]` in `src/styles.css`. Each screen is a `<picture>` that offers AVIF first, with WebP as the fallback.

### Home's 3D stack

The hero first paints a still picture of the opened stack (`public/images/stack-light.*` and `stack-dark.*`, lit for day and night, rendered from the scene by `scripts/stack-still.mjs`). It is the LCP element: eager, `fetchpriority="high"`, never hidden. The `<picture>` with class `pa` follows the device's colour setting; `pb` (lazy) shows only when the night switch disagrees with the device, so normally one picture downloads. For a saved theme that disagrees, a small inline script after the pictures makes `pb` eager and high priority and drops `pa` to low, so the visible picture is never the lazy one. Each has an 800px WebP beside the 1400px one for browsers without AVIF.

`Hero.astro` imports `src/scenes/stack.js?worker&url`: Vite bundles the scene and three.js into one ES module with a hashed name under `/_astro/` (`vite.worker.format: "es"` in `astro.config.mjs`; it is never run as a worker), and the URL goes into `.stage`'s `data-scene`. A plain `import()` of the scene from an Astro script was tried first, but Vite wraps it in a preload helper that uses `?.`, which Chrome 79 can't parse. After `load` and idle, `site.js` (`loadStack`) imports the module only when the browser has `WeakRef` and `replaceAll` (the bundle needs Chrome 85), the screen is 601px or wider, WebGL 2 works, motion is allowed, Save-Data is off, `deviceMemory` is 4 or more where known, and the hero is on screen. A failed import (an old browser that can't parse the bundle) is caught, so the picture stays with no console error.

The scene appends a canvas laid exactly over the picture's box (`.pic3d`), starts at its settled frame, and fades in only once the Helpdesk screen and fonts are drawn into it, so the swap shows no change and no layout shift; then the picture hides, so a picked layer can fade the others. The still is the scene's narrow view (7 by 9.6 units) and `object-fit: contain` puts it where the camera would draw the stack; at 1001px and up it takes 7/10.6 of the width, left-aligned, as the wide camera does. An SVG over the picture and canvas (`.picks` in `Hero.astro`) holds each layer's outline, worked out from the scene's boxes through its narrow camera: these are the buttons, so a whole layer answers a click. An inline script there gives them the button role, keeps the picked layer in `data-pick` on `.stage`, and marks its label; `stack.js` watches `data-pick` and fades the other layers. Without the scene, the same shapes in the page colour (`.dim`) do the fading. From 601px up CSS places each label beside its layer, and at 1001px and up the scene then pins them from its projection. Move or resize a layer in `stack.js` and the outlines and corners in `Hero.astro` must be worked out again.

## Screens and browsers

The site must look right from a 280px phone to an 8K cinema screen, and in older browsers such as smart TVs from about 2021, which run Chrome 79.

- Old browsers: `astro.config.mjs` sets `build.cssTarget: "chrome79"`, so Lightning CSS rewrites what it can (`inset`, logical shorthands, `:is()`) as it minifies. What it can't rewrite has a fallback in `styles.css`: a plain colour before each `color-mix()` a desktop visitor sees, padding spacers where `aspect-ratio` is missing, and margins under `.no-fgap` for flex rows, whose `gap` Chrome 79 ignores. The scripts avoid `?.`, `??`, `||=` and `.at()`, because Chrome 79 rejects a whole script over one of them, and set ARIA states with `setAttribute`, because properties such as `el.ariaExpanded` arrived in Chrome 81; the check fails if any come back (the 3D scene in `src/scenes/` is exempt, because `site.js` skips it without `WeakRef`).
- Narrow and big screens: `body` has `min-width: 280px`, and headings cap their size by `vw` so the longest word fits under a large phone font. From 1800px wide (and 850px tall) the whole page is zoomed in steps (`--z`, 1.18 up to 4.8, in the block that starts `:root { --z:1 }` in `styles.css`), so a 4K, ultrawide or cinema screen shows the same design larger instead of a small island. `zoom` also multiplies `vw`, `vh` and `svh`, so the few rules that use them bare divide by `--z` (the 404 page), and `Screen.astro` asks for full-size images on big screens, because `srcset` ignores zoom.

## Data

None. There is no database or form backend, and all content is in the HTML. Cloudflare Web Analytics counts visits: Cloudflare adds its script to each page as it serves it, and `public/_headers` allows that one outside script.

## External services

| Service | Used for | Configuration |
| --- | --- | --- |
| Cloudflare | Hosting, the domain, DNS, email forwarding, and the www and https redirects | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, [DEPLOY.md](DEPLOY.md) |

Why it is built this way: see [decisions/](decisions/).
