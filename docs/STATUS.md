# Status

Where it stands (2026-11-04)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is not deployed. `scripts/check.mjs` passes. The last Lighthouse run, on a local Vercel-like server, gave home 98 mobile and 100 desktop for performance and 100 for the case studies, with accessibility and SEO at 100. Home best practices was 96, only because `images/photo.jpg` was missing then. That run was before the portrait, the six promise cards and the screen viewer move, so rerun it after deploying.

Waiting on him:

- A typical timeline, if he wants it on the site.
- Confirm the wording "You get a link to the real thing as it's built" and "two years" on the production support card.
- The trail lists 2024 (Masters) before Jan 2024 (Capgemini). Confirm the order.

Not done or not tested: the deploy steps in `docs/DEPLOY.md`, SEO service pages, real phones, Safari, tapping the real WhatsApp link, live link previews and a real 4K monitor.
