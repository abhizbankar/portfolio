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
- Regression tests alone: `node scripts/regressions.mjs`. One test per bug found in an audit or a bug report since 2026-11-06 (Back landing high on phone home, the hero flash on a first visit, a page switch landing on home's top first, and others). `npm run check` runs them too, so CI does.

It reads the reveal selector out of `src/scripts/site.js`, so renaming `reveal` there breaks the check. It runs every page. It looks for reveal items stuck hidden, sideways scroll, broken images, failed requests, section links stopping short, folders a mouse can't reach, phone sliders that don't slide or whose tabs don't work, frozen fan cards, uneven case study buttons, a tape that won't pause, nav items running past the bar, phone tabs that don't reach their card, the phone menu (opening, Esc, the X, focus moving in, wrapping and coming back, a link closing it and going there, the Services fold, where you are marked, and the artwork never touching the links at 320x568, 390x844 and 740x360), folds that don't open, and requests to any other site, at eight screen widths from 320 to 3840px. At 1280 and 1920 it also turns flex `gap` off, as Chrome 79 on older smart TVs does, and fails if any row's items touch: give that row a `.no-fgap` margin in `styles.css`. It fails if `site.js`, `tape.js` or an inline script uses `?.`, `??`, `||=`, `.at()` or an ARIA property such as `el.ariaExpanded`, which Chrome 79 can't run. It also confirms nothing stays hidden with scripts off or `site.js` blocked, tests the calculator and the real-case buttons, follows an old `?project=` link, and checks each page's title, canonical link and sitemap entry. It loads every page under the built CSP (the local server sends no headers, so the check adds them) and fails on any blocked script, flips night mode and checks it survives a reload, and fails if a built page is missing from its `PAGES` list.

Before a release, also run Lighthouse on each page, on phone and desktop: `npx lighthouse http://127.0.0.1:8123/services/automation/ --view`, adding `--preset=desktop` for desktop. Aim for 100 on all four scores, and test any shared CSS change by eye at 390px, because `npm run check` can't see a layout that merely looks wrong.

| Variable | Purpose | Default |
| --- | --- | --- |
| `BASE` | address the check opens | `http://127.0.0.1:8123/` |
| `PLAYWRIGHT_FROM` | a `package.json` that already has `playwright-core` | `package.json` |

## Add a page

Add a file in `src/pages/`, wrapped in `Base`, with its own `title`, `description` and `schema`. `Base` writes the canonical link and `og:` tags. Then add the page to `public/sitemap.xml`, `public/_redirects` and `PAGES` in `scripts/check.mjs`. The check fails if a built page is missing from `PAGES`.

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

Home's still stack pictures (`stack-light`, `stack-dark`) come from the 3D scene, not a screenshot: after changing `src/scenes/stack.js`, run `npm run build`, start `npm run serve`, then `node scripts/stack-still.mjs <folder>`, and encode both PNGs with the recipe above but `{ quality: 40, chromaSubsampling: "4:2:0" }` for AVIF and `{ quality: 75, alphaQuality: 90 }` for WebP. They are art with no readable text, and at q70 4:4:4 the 800px file was 57 KB instead of 25 KB.

`npm run screenshots` also renders `public/favicon.ico`, `icon-192.png` and `apple-touch-icon.png` from `public/favicon.svg`, so edit the SVG and rerun it. `public/images/share.jpg` is the 1200x630 link preview card (JPEG, quality 88), drawn by `scripts/share-card.html` with the site's fonts and a real product screen. `npm run screenshots` retakes it with the screenshots. Use a machine with an emoji font, or the hero chips in the screenshots lose their emoji.

## Screenshots

`Screenshots/` holds every screen of the site at 1440x900, in night mode and at 390 wide on a phone. Retake them with `npm run screenshots` when a screen changes visibly, with the server running. Use a machine with an emoji font, or the hero chips lose their emoji.

## Troubleshooting

- **The check says `playwright-core` can't be found:** run `npm ci`.
- **The check can't find a browser:** run `npx playwright-core install --only-shell chromium`.
- **Every page fails in the check:** run `npm run build`, then `npm run serve`. The check tests `dist/`, so rebuild after every change.
- **A changed image still shows the old one on the live site:** images and fonts are cached for 30 days, so give the file a new name.
