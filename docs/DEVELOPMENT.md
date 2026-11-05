# Development

## Setup

From a fresh clone, in order. Every step is safe to repeat.

1. Runtimes: Python 3 to serve the site, and Node 24.18, pinned in `.node-version`, for the browser check.
2. Dependencies, only needed for the check: `npm ci`, then `npx playwright-core install --only-shell chromium`.
3. Confirm: run the checks below. All of them pass.

There is no configuration file and no secrets.

## Moving between laptops

The repo holds everything needed: run `git pull`, then `npm ci`, then the checks. Commits on `main` are signed, so a new machine needs its own GPG key added to the `abhizbankar` GitHub account, `commit.gpgsign` set, and the repo-local name and noreply email. `docs/STATUS.md` says where the work stands.

## Running locally

`npm run serve`, then open <http://127.0.0.1:8123>. Opening `index.html` directly also works, but `http://` matches how the site runs on Vercel.

## Tests and checks

The same commands as CI. Leave the server running and, in a second terminal:

- Browser check: `npm run check`. It ends with `All checks passed.`

It runs every page. It looks for reveal items stuck hidden, sideways scroll, broken images, failed requests, section links stopping short, folders a mouse can't reach, phone sliders that don't slide or whose tabs don't work, frozen fan cards, uneven case study buttons, a tape that won't pause, nav items running past the bar, phone tabs that don't reach their card, folds that don't open, requests to any other site, and a logo or contact details that differ between pages, at seven screen widths. It also confirms nothing stays hidden with scripts off or GSAP blocked, tests the calculator and both quizzes, follows an old `?project=` link, and checks each page's title, canonical link and sitemap entry.

Before a release, also run Lighthouse on each page, on phone and desktop: `npx lighthouse http://127.0.0.1:8123/services/automation/ --view`, adding `--preset=desktop` for desktop. Aim for 100 on all four scores, and test any shared CSS change by eye at 390px, because `npm run check` can't see a layout that merely looks wrong.

| Variable | Purpose | Default |
| --- | --- | --- |
| `BASE` | address the check opens | `http://127.0.0.1:8123/` |
| `PLAYWRIGHT_FROM` | a `package.json` that already has `playwright-core` | `package.json` |

## Add a page

There is no build step, so copy the nearest page into a new folder as `index.html`. Use root-relative paths such as `/styles.css`, because the page sits in a folder. Give it its own title, description, canonical link and `og:` tags, then add it to `sitemap.xml` and to `PAGES` in `scripts/check.mjs`. A change to the nav or contact block has to go into every page: the check fails if they differ.

## Add or change a screen

Start from a lossless PNG in the app repo's `Screenshots/` folder and look at it first: it must not show a token or real data. Names in those screens are fictional demo data. Each screen needs three files, because lower settings blur small text.

```bash
npm install --no-save sharp
```

```js
// Save as make-screen.mjs outside the repo, then run: node make-screen.mjs input.png images/name
import { createRequire } from "node:module";
import { resolve } from "node:path";
const sharp = createRequire(resolve("package.json"))("sharp");
const [src, out] = process.argv.slice(2);
const avif = { quality: 70, chromaSubsampling: "4:4:4", effort: 6 };
await sharp(src).avif(avif).toFile(`${out}.avif`);
await sharp(src).resize({ width: 800 }).avif(avif).toFile(`${out}-800.avif`);
await sharp(src).resize({ width: 1200 }).webp({ quality: 90 }).toFile(`${out}.webp`);
```

`images/share.jpg` is a 1200x630 JPEG (quality 85) screenshot of the hero, with the nav hidden. Retake it if the hero changes. Use a machine with an emoji font, or the hero chips lose their emoji.

## Screenshots

`Screenshots/` holds every screen of the site at 1440x900, in night mode and at 390 wide on a phone. Retake them with `npm run screenshots` when a screen changes visibly, with the server running. Use a machine with an emoji font, or the hero chips lose their emoji.

## Troubleshooting

- **The check says `playwright-core` can't be found:** run `npm ci`.
- **The check can't find a browser:** run `npx playwright-core install --only-shell chromium`.
- **Every page fails in the check:** start the server first with `npm run serve`.
- **A changed image still shows the old one on the live site:** images and fonts are cached for 30 days, so give the file a new name.
