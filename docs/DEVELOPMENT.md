# Development

## Setup

From a fresh clone, in order. Every step is safe to repeat.

1. Runtimes: Python 3 to serve the site, and Node 24.18, pinned in `.node-version`, for the browser check.
2. Dependencies, only needed for the check: `npm ci`, then `npx playwright-core install --only-shell chromium`.
3. Confirm: run the checks below. All of them pass.

There is no configuration file and no secrets.

## Running locally

`npm run serve`, then open <http://127.0.0.1:8123>. Opening `index.html` directly also works, but `http://` matches how the site runs on Vercel.

## Tests and checks

The same commands as CI. Leave the server running and, in a second terminal:

- Browser check: `npm run check`. It ends with `All checks passed.`

It looks for reveal items stuck hidden, sideways scroll, broken images, failed requests, section links stopping short, folders a mouse can't reach, phone sliders that don't slide or whose tabs don't work, frozen fan cards, uneven case study buttons, a tape that won't pause, nav items running past the bar, requests to any other site and contact details that differ between pages, at seven screen widths. It also confirms nothing stays hidden with scripts off or GSAP blocked.

| Variable | Purpose | Default |
| --- | --- | --- |
| `BASE` | address the check opens | `http://127.0.0.1:8123/` |
| `PLAYWRIGHT_FROM` | a `package.json` that already has `playwright-core` | `package.json` |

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

`Screenshots/` holds every screen of the site at 1440x900, in night mode and at 390 wide on a phone. Retake a shot when its screen changes visibly. Use a machine with an emoji font, or the hero chips lose their emoji.

## Troubleshooting

- **The check says `playwright-core` can't be found:** run `npm ci`.
- **The check can't find a browser:** run `npx playwright-core install --only-shell chromium`.
- **Every page fails in the check:** start the server first with `npm run serve`.
- **A changed image still shows the old one on the live site:** images and fonts are cached for 30 days, so give the file a new name.
