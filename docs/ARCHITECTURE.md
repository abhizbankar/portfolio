# Architecture

## Overview

A static site of eight pages, built with Astro, with no server code. `npm run build` writes plain HTML to `dist/`, and no framework code reaches the browser. The main idea is that **the HTML is complete on its own**. JavaScript only improves it. With no JavaScript, or if `site.js` fails to load, every section, project and screen still shows in order.

## Components

| Component | Responsibility | Lives in |
| --- | --- | --- |
| Home page | The stack hero, What should we build?, About, contact | `src/pages/index.astro`, `src/components/Hero.astro`, `Build.astro`, `Made.astro` |
| Home's 3D stack | The hero's opened app, drawn with three.js over its still picture on devices that can afford it | `src/scenes/stack.js`, `src/scenes/lib.js`, `scripts/stack-still.mjs` |
| Service pages | What each service does, real cases with sources, proof, and what makes it cost more | `src/pages/services/`, `src/components/` |
| How I work | The six steps every project follows, then contact | `src/pages/how-i-work.astro` |
| Case studies | A list of the five projects, then one page per project: header screen, the problem, the numbers, more screens, features (past six they fold under Show more) and a Next link. Each page's copy lives in its own file; names, pills, tints, list order and Next links come from the project list | `src/pages/case-studies/`, `src/layouts/CaseStudy.astro`, `src/projects.js` |
| Old case study links | `case-studies.html?project=` from the first site gets a 301 to the case studies list, which sends it on to the project's page | `public/_redirects`, `src/pages/case-studies/index.astro` |
| Page shell | Head tags, the speculation rules, nav, back-to-top and the shared scripts, once | `src/layouts/Base.astro` |
| Shared data and parts | The three projects and the Helpdesk real case, shown on two service pages; the made-up job example (`kind` auto, ai, web or app) used on home's cards and the three service heroes | `src/projects.js`, `src/components/Example.astro` |
| Styling | Fonts, light and night colours, layout, phone rules, print rules | `src/styles.css` |
| Tech tape | The animated police-tape tech stack on the home page, with a pause button | `src/styles.css`, `src/scripts/tape.js` |
| Site behaviour | Night mode, smooth scrolling, back-to-top, the phone menu (open and close, focus, Services fold, marking where you are, the tap-for-another sticker), the full-screen screen viewer, swipe progress bar, slider tabs and their one-time nudge, phone folds, opening the next page early, reveal animations | `src/scripts/site.js` |
| Assets | Self-hosted fonts, product screens and `share.jpg`, the link preview card drawn by `scripts/share-card.html` | `public/fonts/`, `public/images/` |
| Hosting rules | What is served and on which domain, security headers, 30-day cache on `/images` and `/fonts`, a one-year immutable cache on `/_astro/*`, and 301s for addresses without a trailing slash | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, and `scripts/csp.mjs`, which adds the inline script hashes to the CSP after each build |
| Deploy | Runs by hand, after the checks | `.github/workflows/deploy.yml` |
| Not found page | Served by Cloudflare for any unknown address, with a 404 status | `src/pages/404.astro` |
| Search files | Search engine rules and the page list | `public/robots.txt`, `public/sitemap.xml` |
| Browser check | Catches what can quietly break the site, on every page at eight screen widths from 320 to 3840px, plus a no-flex-gap pass for old TV browsers | `scripts/check.mjs` |
| Regression tests | One test per bug found in an audit or bug report since 2026-11-06, each failing before its fix. `check.mjs` runs them | `scripts/regressions.mjs` |

## How a page loads

1. A small inline script sets `data-theme` on `<html>` before paint, so night mode never flashes white. It also adds `js`, `intro` on a first visit with motion allowed (it hides home's decorative hero pieces until `site.js` pops them in), and `no-fgap` where flex rows ignore `gap` (it measures two empty items), so the nav shows the night mode switch and the Services pill from the first frame instead of jumping when `site.js` runs.
2. The HTML renders in full, with the plain tech list and every folder and screen in order. An inline script before the page scripts jumps to the address's `#section` on a fresh visit, because Chrome would scroll there only after those scripts load. On phones the rows `site.js` fills with slider tabs keep their height from the first frame.
3. `tape.js` swaps the plain list for the moving tape strips, with only as many copies of each list as the window needs, and adds more if the font swap or a wider window leaves a strip short.
4. The Automation page has a small inline script for its calculator, which unhides that section. With no JavaScript the calculator stays hidden and the rest of the page reads in full.
5. `site.js` builds the phone tabs, and shuts the `details.fold` sections on phones. With no JavaScript they stay open.
6. Home only, from `site.js`: on a first visit with motion allowed, it drops `intro` and pops the hero's decorative pieces in, in the same task, with the Web Animations API (the hero text is not animated, and a 3 s CSS fallback shows the pieces if `site.js` never runs). It then hides the reveal items with `.unseen` and lets each batch rise in as its resting place reaches the screen, checked by vertical position on scroll, so items off the side of a phone slider aren't left hidden. It skips the reveals on a refresh or Back, and does nothing for people who prefer reduced motion. The About trail draws itself in CSS from a scroll timeline, with no script; browsers without scroll timelines show it drawn. No animation library loads.

Moving between pages uses the browser's own view transition: the old page goes at once and the new one rises in over the same background, with the nav held still and not faded. Phones (under 768px) skip it and change page plainly, because mobile Brave and Chrome drew the old bottom tab bar below the screen during the fade. The Services slip closes on `pageswap`, before the old page is captured, so it doesn't fade over the next one. In Chrome and Edge, the speculation rules in the head of `Base.astro` (static, so `scripts/csp.mjs` hashes them) prepare a page when its link is hovered (eagerness "moderate"); Brave usually turns this off, so there each page loads as you tap. Browsers without either simply change page. `html` has `overflow-anchor: none`, because Chrome restores a phone page from an anchor element and the animated cards near the top put Back far off. After Back from the bfcache, `site.js` re-reads the theme on `pageshow`. The night mode switch changes the theme in one frame: `.theme-swap` turns off colour transitions (except the switch's knob) while the new colours apply, so nothing fades on its own. The back-to-top button and the slider tabs get their transitions only once the visitor taps, scrolls by wheel or presses a key (`.moved`), so the browser's scroll restore after a refresh doesn't animate them. Below 768px the nav is a hamburger that opens a full-screen `dialog` (`#menu` in `Nav.astro`) as a modal, so the browser keeps focus inside it and Esc closes it; `site.js` adds the Tab wrap, returns focus to the hamburger, closes it on any link, on `pagehide` and when the window grows past 767px, and marks the current page or section with `aria-current`. Its artwork sits in a flex item that is a size container, so a container query hides it when the room runs out, with no script. With scripts off the dialog never opens and the top bar keeps its links. Night mode colours are tokens under `:root` and `:root[data-theme="dark"]` in `src/styles.css`. Each screen is a `<picture>` that offers AVIF first, with WebP as the fallback.

### Home's 3D stack

The hero first paints a still picture of the opened stack (`public/images/stack-light.*` and `stack-dark.*`, lit for day and night, rendered from the scene by `scripts/stack-still.mjs`). It is the LCP element: eager, `fetchpriority="high"`, never hidden. The `<picture>` with class `pa` follows the device's colour setting; `pb` (lazy) shows only when the night switch disagrees with the device, so normally one picture downloads.

`Hero.astro` imports `src/scenes/stack.js?worker&url`: Vite bundles the scene and three.js into one ES module with a hashed name under `/_astro/` (`vite.worker.format: "es"` in `astro.config.mjs`; it is never run as a worker), and the URL goes into `.stage`'s `data-scene`. A plain `import()` of the scene from an Astro script was tried first, but Vite wraps it in a preload helper that uses `?.`, which Chrome 79 can't parse. After `load` and idle, `site.js` (`loadStack`) imports the module only when the screen is 601px or wider, WebGL 2 works, motion is allowed, Save-Data is off, `deviceMemory` is 4 or more where known, and the hero is on screen. A failed import (an old browser that can't parse the bundle) is caught, so the picture stays with no console error.

The scene appends a canvas laid exactly over the picture's box (`.pic3d`), starts at its settled frame, and fades in only once the Helpdesk screen and fonts are drawn into it, so the swap shows no change and no layout shift; then the picture hides, so a picked layer can fade the others. The still is the scene's narrow view (7 by 9.6 units) and `object-fit: contain` puts it where the camera would draw the stack; at 1001px and up it takes 7/10.6 of the width, left-aligned, as the wide camera does. The labels are plain boxes until the scene gives them the button role, so without it nothing pretends to be a control; at 1001px and up CSS places each beside its layer, and the scene then pins them from its projection.

## Screens and browsers

The site must look right from a 320px phone to an 8K cinema screen, and in older browsers such as smart TVs from about 2021, which run Chrome 79.

- Old browsers: `astro.config.mjs` sets `build.cssTarget: "chrome79"`, so Lightning CSS rewrites what it can (`inset`, logical shorthands, `:is()`) as it minifies. What it can't rewrite has a fallback in `styles.css`: a plain colour before each `color-mix()` a desktop visitor sees (the phone bar's button rings, the swipe bar and the Services slip hover have none), padding spacers where `aspect-ratio` is missing, and margins under `.no-fgap` for flex rows, whose `gap` Chrome 79 ignores. That browser also gets a solid nav bar instead of the blurred glass, because TV chips are slow. The scripts avoid `?.`, `??`, `||=` and `.at()`, because Chrome 79 rejects a whole script over one of them, and set ARIA states with `setAttribute`, because properties such as `el.ariaExpanded` arrived in Chrome 81; the check fails if any come back. The Services slip is a popover (Chrome 114); without popovers `site.js` opens it with an `.open` class and closes it on a click outside or Escape, and the check tests that path with popovers removed.
- Big screens: up to 2400px wide the layout grows to its 1560px content width. Past 2400px the whole page is zoomed in steps (`--z`, 1.25 to 4, at the end of `styles.css`), so a 4K, ultrawide or cinema screen shows the same design larger instead of a small island. `zoom` also multiplies `vw` and `vh`, so the few rules that use them bare divide by `--z`, and `Screen.astro` asks for full-size images from 2400px, because `srcset` ignores zoom.

## Data

None. There is no database or form backend, and all content is in the HTML. Cloudflare Web Analytics counts visits: Cloudflare adds its script to each page as it serves it, and `public/_headers` allows that one outside script.

## External services

| Service | Used for | Configuration |
| --- | --- | --- |
| Cloudflare | Hosting, the domain, DNS, email forwarding, and the www and https redirects | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, [DEPLOY.md](DEPLOY.md) |

Why it is built this way: see [decisions/](decisions/).
