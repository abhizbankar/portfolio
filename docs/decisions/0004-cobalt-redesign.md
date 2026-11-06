# 0004: Cobalt & lemon redesign, and real cases on service pages

## Context

The first Paper design used soft pastel sheets. On 2026-11-06 he asked for a redesign with Fraunces kept. A graphite and teal version was built first and rejected: washed-out colours, and a night mode so dark that cards and borders read as heavy black trim. He wanted medium-bright colours, a night mode that stays light enough to read the cards, and the original yellow tape with its police lights.

The service pages had quizzes ("Do you need AI for this?", "Not sure which step?"). He found them unhelpful, because visitors won't have the same questions. Surveys of small business owners put data security, trust in AI's accuracy and not seeing the value at the top of their worries, so the page should show what changed for real companies.

## Decision

- Colours are Cobalt & lemon, picked from six palettes in a live preview: navy ink, a cobalt accent, bright mid-tone sheets, yellow tape and pieces. Night is mid navy (`#233066`), not black, and the yellow sheet turns teal there, because dark yellow reads as brown. Screenshot and photo frames stay white in both modes.
- Each service page has a "What ... changed" section instead of its quiz: real companies' results, each with a titled link to its source, and one case from his own work. Only figures the source states, no vendor blog numbers. The buttons switch cases with CSS alone (`:has`), so the section works without JavaScript.
- Every state change glides briefly, and reduced motion keeps it instant.
- The link preview is its own card, `scripts/share-card.html`, centred and symmetric, instead of a crop of the hero.

## Consequences

- Other companies' names and figures now appear on the site, with sources. That replaces the earlier rule of examples only.
- Seven outside source links can go stale, and nothing checks them. Look at them now and then.
- A new colour goes in the `:root` and `:root[data-theme="dark"]` blocks, and `theme-color` in `Base.astro` and `site.js` must match `--bg`.
