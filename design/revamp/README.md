# Revamp design draft

The home page and case study pages for the redesign, as one-file HTML mockups. This is design work to build from later, not part of the live site: Astro doesn't read this folder.

Status on 2026-12-21: design "Stack" is the chosen direction (`out/stack.html`). `peaks.html` and `strands.html` are earlier alternatives. Copy and decisions behind it are in `../../PRODUCT.md`.

## Build the pages

Requirements: Node 26, and the main repo's `npm ci` done (the images and case study copy come from `../../public/images/` and `../../src/pages/case-studies/`).

```bash
cd design/revamp/three
npm ci
for s in stack peaks strands; do node_modules/.bin/esbuild src/$s.js --bundle --minify --format=iife --target=es2020 --outfile=dist/$s.js; done
cd ..
node build.mjs          # writes out/
python3 -m http.server 8765 --directory out
```

Then open `http://127.0.0.1:8765/stack.html`.

## What's here

- `build.mjs`: builds every page. `copy.mjs` holds the project copy, `contact.mjs` the contact card.
- `three/src/`: the 3D scenes. `stack.js` is the hero (one app opened into its layers); `art.js` rendered the still pictures in `art/`.
- `fonts/`, `icons/` (brand logos from Simple Icons), `art/`.

## Open before building it into the site

- Pick the final landing page layout (a further redesign was requested on 2026-12-21).
- An accessibility pass with an automated checker and keyboard only.
- Real-device checks (phones, Safari, the 2021 TV), and moving the 3D and fonts to real files with the CSP.
