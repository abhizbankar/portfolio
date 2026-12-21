# 0005: The Stack redesign, and no service pages

Supersedes the look in 0004 (Cobalt & lemon cut paper) and the service pages in 0001 and 0004.

## Context

The cut-paper site carried too much at once: yellow tape, police lights, folders, sliders, a hamburger menu with stickers, an About trail, three service pages and a calculator. On 2026-12-21 he asked for a site that is aesthetic, minimalist and less loaded, that introduces him as a person first and sells what he can build in short, human lines. The idea he settled on in mockups: the visitor sees the app, and he builds everything under it.

Three hero ideas were mocked up. The stack of labelled layers was picked. A lens that looks through a screen and a hero that peels back on scroll were tried and rejected. The stack opens on load and highlights a layer on hover or tap; it does not open on scroll.

## Decision

- The hero is a stack of four layers, top to bottom the screen, app support, the servers and the business, labelled Business first and numbered 1 to 4. A still picture is the default and the LCP element. On wide, capable devices a three.js scene replaces it and lets a visitor pick a layer. Phones under 601px, reduced motion, Save-Data, no WebGL 2 or `WeakRef`, and scripts off keep the picture.
- Fonts are Mona Sans Expanded, Geist and Geist Mono; colours are tokens for light and night.
- No service pages. The six steps that apply to every project are one page, `/how-i-work/`, and home's "What should we build?" ends with one button to it. The old `/services/*` addresses 301 to it, and `case-studies.html?project=` links keep working. The calculator, the real-cases-with-sources sections and the hamburger menu went with them.
- The contact card has no topic buttons: a line about the work, the email, WhatsApp, LinkedIn and GitHub.
- Case pages keep their five projects, with status as coloured pills under the button, and use the mockups' wording.
- The page never narrows below 280px, and from 1800px wide it scales with `--z`.
- The scene loads through `?worker&url`, so Vite bundles three.js into one hashed file that `site.js` imports only when the device can afford it. A plain dynamic `import()` adds a preload helper with `?.`, which Chrome 79 can't parse.

## Consequences

- The site is smaller and simpler: one script, no sliders or menu, nine pages. Lighthouse on every page is 99 to 100 on phone and 100 on desktop (the 404 page's SEO score is lower on purpose, since it is `noindex`).
- Other companies' names and figures with sources (0004) are gone from the site. Bring them back only as a new decision.
- The still pictures must be rendered again with `scripts/stack-still.mjs` whenever the scene changes, or the swap from picture to scene shows a jump.
- Old search results for `/services/*` follow the 301s, so they may take time to be replaced.
- Chrome 79 TVs keep the still picture and never fetch the scene, so check them on the picture, not the 3D.
