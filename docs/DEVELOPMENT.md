# Development

## Setup

From a fresh clone, in order. Every step is safe to repeat.

1. Runtimes: Node 26, pinned in `.node-version`, and Python 3 to serve the built site.
2. Dependencies: `npm ci`, then `npx playwright-core install --only-shell chromium` for the browser check.
3. Confirm: run the checks below. All of them pass.

There is no configuration file and no secrets.

## Moving between laptops

The repo holds everything needed: run `git pull`, then `npm ci`, then the checks. Commits on `main` are signed, so a new machine needs its own GPG key added to the `abhizbankar` GitHub account, `commit.gpgsign` set, and the repo-local name and noreply email. `docs/STATUS.md` says where the work stands.

## Running locally

`npm run dev`, then open <http://127.0.0.1:8123>. Changes show as you save.

To see exactly what goes live, stop that, then run `npm run build` and `npm run serve`.

## Tests and checks

The same commands as CI. Run `npm run build` and `npm run serve`, then in a second terminal:

- Browser check: `npm run check`. It ends with `All checks passed.`
- Regression tests alone: `node scripts/regressions.mjs`. One test per bug found in an audit or a bug report since 2026-11-06 that can still happen in the current design (Back landing high on phone home, the hero heading flashing on a first visit, a page switch landing on home's top first, back to top losing keyboard focus, and others); the file's header lists the tests dropped with the 2026-12 redesign and why. `npm run check` runs them too, so CI does.

It reads the reveal selector out of `src/scripts/site.js` (`hand` and `reveal`), so renaming them there breaks the check. It runs every page at nine screen widths from 280 to 3840px and looks for reveal items stuck hidden, sideways scroll, anything poking past the screen's edge, nav items running into each other or wrapping, words broken across lines in headings, nav links and buttons, broken images, console errors, failed requests and requests to any other site, and `/#work`, `/#about` and `#contact` landing short. It repeats the layout checks at 390 and 280px with a 24px and a 28px font, both as the browser's font setting and as a root font forced on the page. At 1280 and 1920 it turns flex `gap` off, as Chrome 79 on older smart TVs does, and fails if any row's items touch: give that row a `.no-fgap` margin in `styles.css`. It fails if `site.js` or an inline script uses `?.`, `??`, `||=`, `.at()` or an ARIA property such as `el.ariaExpanded`, which Chrome 79 can't run (`src/scenes/` is left out: only newer browsers load it). With scripts off or `site.js` blocked, at 390 and 1280, nothing may stay hidden, home must show the still stack picture and its four labels as plain text, and all five contact links must show. In a browser that draws WebGL in software it checks home's 3D stack: at 1280 the scene draws, its canvas covers the picture with no layout shift, and the labels toggle `aria-pressed` by click, Enter and Space, then stop acting as buttons below 601px; a 390px phone, a 600px window, reduced motion, Save-Data, no WebGL and a Chrome 79 TV keep the picture and never fetch the scene. It follows old `?project=` links, checks each page's title, description, structured data, canonical link and sitemap entry, that `_redirects` gives every page a 301 from its address without the slash and sends the old service addresses and `case-studies.html` to a live page, and that no redirect points at a page that doesn't exist. It loads every page under the built CSP (the local server sends no headers, so the check adds them) and fails on any blocked script, checks night mode follows the device, flips with the switch, and survives a reload and Back (including a back/forward cache restore, played as its `pageshow` event, since headless Chrome never restores from that cache), and fails if a built page is missing from its `PAGES` list.

Before a release, also run Lighthouse on each page, on phone and desktop: `npx lighthouse http://127.0.0.1:8123/how-i-work/ --view`, adding `--preset=desktop` for desktop. Aim for 100 on all four scores, and test any shared CSS change by eye at 390px, because `npm run check` can't see a layout that merely looks wrong.

| Variable | Purpose | Default |
| --- | --- | --- |
| `BASE` | address the check opens | `http://127.0.0.1:8123/` |
| `PLAYWRIGHT_FROM` | a `package.json` that already has `playwright-core` | `package.json` |

## Add a page

Add a file in `src/pages/`, wrapped in `Base`, with its own `title`, `description` and `schema` (a new case study also goes in `src/projects.js`). `Base` writes the canonical link and `og:` tags. Then add the page to `public/sitemap.xml`, `public/_redirects` and `PAGES` in `scripts/check.mjs`. The check fails if a built page is missing from `PAGES`.

## Add or change a screen

Start from a lossless PNG in the app repo's `Screenshots/` folder and look at it first: it must not show a token or real data. Names in those screens are fictional demo data. Each screen needs three files, because lower settings blur small text.

```bash
npm install --no-save sharp
```

```js
// Save as make-screen.mjs outside the repo, then run: node make-screen.mjs input.png public/images/name
import { createRequire } from "node:module";
import { resolve } from "node:path";
const sharp = createRequire(resolve("package.json"))("sharp");
const [src, out] = process.argv.slice(2);
const avif = { quality: 70, chromaSubsampling: "4:4:4", effort: 6 };
await sharp(src).avif(avif).toFile(`${out}.avif`);
await sharp(src).resize({ width: 800 }).avif(avif).toFile(`${out}-800.avif`);
await sharp(src).resize({ width: 1200 }).webp({ quality: 90 }).toFile(`${out}.webp`);
```

Home's still stack pictures (`stack-light`, `stack-dark`) come from the 3D scene, not a screenshot. `three` is a devDependency: Vite bundles it into the scene file at build (`src/scenes/stack.js?worker&url`, loaded by `site.js`, see ARCHITECTURE), and nothing from it reaches a visitor on a device that skips 3D. After changing `src/scenes/stack.js`, run `npm run build`, start `npm run serve`, then `node scripts/stack-still.mjs <folder>`, and encode both PNGs with the recipe above but `{ quality: 40, chromaSubsampling: "4:2:0" }` for AVIF and `{ quality: 75, alphaQuality: 90 }` for WebP, and keep the WebP at its full 1400px plus a `-800.webp` resized to 800, so browsers without AVIF don't fetch the big one for a small slot. They are art with no readable text, and at q70 4:4:4 the 800px file was 57 KB instead of 25 KB.

`npm run screenshots` also renders `public/favicon.ico`, `icon-192.png` and `apple-touch-icon.png` from `public/favicon.svg`, so edit the SVG and rerun it. `public/images/share-stack.jpg` is the 1200x630 link preview card (JPEG, quality 88), drawn by `scripts/share-card.html` with the site's fonts and the still stack picture. Social sites cache previews by address, so give the file a new name when the card changes. `npm run screenshots` retakes it with the screenshots.

## Screenshots

`Screenshots/` holds every page of the site at 1440x900 (home, its sections, How I work, the case studies list and each case study), in night mode and at 390 wide on a phone. Retake them with `npm run screenshots` when a screen changes visibly, with the server running.

## Troubleshooting

- **The check says `playwright-core` can't be found:** run `npm ci`.
- **The check can't find a browser:** run `npx playwright-core install --only-shell chromium`.
- **Every page fails in the check:** run `npm run build`, then `npm run serve`. The check tests `dist/`, so rebuild after every change.
- **A changed image still shows the old one on the live site:** images and fonts are cached for 30 days, so give the file a new name.
