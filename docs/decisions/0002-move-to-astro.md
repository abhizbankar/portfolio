# 0002: Move to Astro

Supersedes the "no build step" approach, and the note in 0001 that each page carries its own nav and contact block.

## Context

The site grew from two pages to eight. With no build step, the nav, logo, contact block and head tags were copied into every page, so each change touched all of them. He asked for a real stack that stays as fast as plain HTML.

## Decision

Build with Astro in static mode. Shared parts live in components and layouts, and `npm run build` writes plain HTML to `dist/`. No framework code reaches the browser. `site.js`, `tape.js` and GSAP stay in `public/` as plain scripts, and page scripts stay `is:inline`, so load order and timing don't change. Next.js was rejected: it suits logins and app features this site doesn't have, and costs speed.

## Consequences

- A change to the nav or contact block is one edit, and adding a page takes one file.
- CSS is minified and gets a hashed name, so it can be cached for a year.
- The site now has a build, so a dependency upgrade can break it, and the browser check runs against `dist/`, not the source.
- A blog or a form can be added later without a rewrite.
