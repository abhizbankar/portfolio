# Architecture

## Overview

A static site of ten pages (home, How I work, Experience, the case studies list, five case studies and the 404 page), built with Astro, with no server code. `npm run build` writes plain HTML to `dist/`, and no framework code reaches the browser. The main idea is that **the HTML is complete on its own**. JavaScript only improves it. With no JavaScript, or if `site.js` fails to load, every section, project and screen still shows in order.

## Components

| Component | Responsibility | Lives in |
| --- | --- | --- |
| Home page | The flip-box hero, What should we build?, About, contact | `src/pages/index.astro`, `src/components/Hero.astro`, `Build.astro`, `Made.astro` |
| Home's hero boxes | Four boxes, Business 1 to Software 4, numbered on the back only, that turn over to say what each layer is; plain HTML and CSS with one inline script. Their loops move only `transform` and `opacity`, so they stay cheap | `src/components/Hero.astro`, `.hs-*` in `src/styles.css` |
| How I work | The six steps every project follows, then contact | `src/pages/how-i-work.astro` |
| Experience | For recruiters: roles, work history, four role boxes with their skills, how AI-built work is checked, three projects, then contact. Home's "I'm hiring" button and About link here | `src/pages/experience.astro` |
| Case studies | A list of the five projects, then one page per project: header screen, the problem, the numbers, more screens, features (past six they fold under Show more) and a Next link. Each page's copy lives in its own file; names, pills, tints, list order and Next links come from the project list | `src/pages/case-studies/`, `src/layouts/CaseStudy.astro`, `src/projects.js` |
| Old addresses | `/services/*` get a 301 to How I work; `case-studies.html?project=` from the first site gets a 301 to the case studies list, which sends it on to the project's page | `public/_redirects`, `src/pages/case-studies/index.astro` |
| Contact | The last section of every page: the ask beside WhatsApp, Email, LinkedIn and GitHub rows with each brand's logo; `hiring` swaps the copy for Experience | `src/components/Contact.astro` |
| Page shell | Head tags, structured data (the page's `graph`, plus a BreadcrumbList built from `crumbs`), the speculation rules, nav, back-to-top and the shared scripts, once | `src/layouts/Base.astro` |
| Shared data | The five projects, read by the case list, home and each case page's Next link; the one `Person`, read by home and Experience | `src/projects.js`, `src/person.js` |
| Styling | Fonts, light and night colours, layout, narrow-screen and big-screen rules | `src/styles.css` |
| Site behaviour | Night mode, back-to-top, reveal on scroll and opening the next page early | `src/scripts/site.js` |
| Assets | Self-hosted fonts (Mona Sans Expanded, Geist, Geist Mono), product screens, and `share-card.jpg`, the link preview card drawn by `scripts/share-card.html` | `public/fonts/`, `public/images/` |
| Hosting rules | What is served and on which domain, security headers, 30-day cache on `/images` and `/fonts`, a one-year immutable cache on `/_astro/*`, and 301s for addresses without a trailing slash | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, and `scripts/csp.mjs`, which adds the inline script hashes to the CSP after each build |
| Deploy | Runs by hand, after the checks | `.github/workflows/deploy.yml` |
| Not found page | Served by Cloudflare for any unknown address, with a 404 status | `src/pages/404.astro` |
| Search files | Search engine rules and the page list | `public/robots.txt`, `public/sitemap.xml` |
| Browser check | Catches what can quietly break the site, on every page at eight screen widths from 320 to 3840px, plus large fonts, a no-flex-gap pass for old TV browsers, and home's hero boxes turning and pausing | `scripts/check.mjs` |
| Lint | Biome on the scripts, `.astro` frontmatter and the CSS; rules that clash with Chrome 79 support are off | `biome.json` |
| Regression tests | One test per bug found in an audit or bug report since 2026-11-06, each failing before its fix. `check.mjs` runs them | `scripts/regressions.mjs` |

## How a page loads

1. A small inline script sets `data-theme` on `<html>` before paint, so night mode never flashes white. It also adds `js`, and `no-fgap` where flex rows ignore `gap` (it measures two empty items), so rows are spaced correctly from the first frame.
2. The HTML renders in full, with every section and screen in order. An inline script before the page scripts jumps to the address's `#section` on a fresh visit, because Chrome would scroll there only after those scripts load.
3. `site.js` then runs. It keeps the night switch, the browser bar colour and storage in step; shows back-to-top; and adds `.anim`, hides items that start below the fold with `.wait` and lets each one rise in once it is reached. Reveals are checked on scrolled and resized frames rather than by an IntersectionObserver, which never fires for an item a fast scroll jumps past. It skips them on a refresh or Back, and does nothing for people who prefer reduced motion. The hero text is never hidden or animated. No animation library loads.

Pages change plainly: there is no view transition. In Chrome and Edge, the speculation rules in the head of `Base.astro` (static, so `scripts/csp.mjs` hashes them) prepare a page when its link is hovered (eagerness "moderate"); Brave usually turns this off, so there each page loads as you tap. Browsers without either simply change page. `html` has `overflow-anchor: none`, because Chrome restores a page from an anchor element and animated items near the top put Back far off. `site.js` re-reads the saved theme after Back from the bfcache (`pageshow`), when another tab changes it (`storage`) and when a page prepared early is opened (`prerenderingchange`). The night mode switch changes the theme in one frame: `.theme-swap` turns off colour transitions while the new colours apply, so nothing fades on its own. The back-to-top button gets its transition only once the visitor taps, scrolls by wheel or presses a key (`.moved`), so the browser's scroll restore after a refresh doesn't animate it. Night mode colours are tokens under `:root` and `:root[data-theme="dark"]` in `src/styles.css`. Each screen is a `<picture>` that offers AVIF first, with WebP as the fallback.

### Home's hero boxes

Beside the hero text, `Hero.astro` lists four boxes (`ol.hs-boxes`), Business, Infrastructure, App support and Software, numbered 1 to 4 on the back only (`.hs-n` in the back's top-left corner), so nothing covers the pictures. Each front (`.hs-act`) shows the layer at work as a small CSS animation, or for Software the real Helpdesk screen, which is eager and `fetchpriority="high"`. Each back (`.hs-info`) says what the layer is. Both faces are in the HTML, so the text is real and indexable, and with scripts off the fronts show with nothing to press.

One `is:inline` script in `Hero.astro` (not `site.js`, so the boxes are buttons before first paint) makes each box a button: a click, tap, Enter, Space or a sideways drag turns it, and the hidden face gets `aria-hidden`. While the boxes are on screen they turn on their own in a wave, one every 2 s, never under the pointer or focus or in a hidden tab. The turning runs past 5 s, so a Pause motion button stops it (WCAG 2.2.2). With reduced motion nothing turns on its own and the button stays hidden. The script must parse in Chrome 79.

Experience's "Which layer are you hiring for?" uses the same idea (`ol.hb`, with its own inline script): four role boxes whose back holds the role's line and its skills in labelled rows. One real `<button class="go">` lies over each box. From 601px a press turns the box; at 600px and under the back drops open under the front instead. With scripts off every skill shows.

## Screens and browsers

The site must look right from a 320px phone to an 8K cinema screen, and in older browsers such as smart TVs from about 2021, which run Chrome 79.

- Old browsers: `astro.config.mjs` sets `build.cssTarget: "chrome79"`, so Lightning CSS rewrites what it can (`inset`, logical shorthands, `:is()`) as it minifies. What it can't rewrite has a fallback in `styles.css`: a plain colour before each `color-mix()` a desktop visitor sees, padding spacers where `aspect-ratio` is missing, and margins under `.no-fgap` for flex rows, whose `gap` Chrome 79 ignores. The scripts avoid `?.`, `??`, `||=` and `.at()`, because Chrome 79 rejects a whole script over one of them, and set ARIA states with `setAttribute`, because properties such as `el.ariaExpanded` arrived in Chrome 81; the check fails if any come back.
- Narrow and big screens: `body` has `min-width: 320px`, and headings cap their size by `vw` so the longest word fits under a large phone font. From 1800px wide (and 850px tall) the whole page is zoomed in steps (`--z`, 1.18 up to 4.8, in the block that starts `:root { --z:1 }` in `styles.css`), so a 4K, ultrawide or cinema screen shows the same design larger instead of a small island. `zoom` also multiplies `vw`, `vh` and `svh`, so the few rules that use them bare divide by `--z` (the 404 page), and `Screen.astro` asks for full-size images on big screens, because `srcset` ignores zoom.

## Data

None. There is no database or form backend, and all content is in the HTML. Cloudflare Web Analytics counts visits: Cloudflare adds its script to each page as it serves it, and `public/_headers` allows that one outside script.

## External services

| Service | Used for | Configuration |
| --- | --- | --- |
| Cloudflare | Hosting, the domain, DNS, email forwarding, and the www and https redirects | `wrangler.jsonc`, `public/_headers`, `public/_redirects`, [DEPLOY.md](DEPLOY.md) |

Why it is built this way: see [decisions/](decisions/).
