# Status

Where it stands (2026-11-04)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is live at `https://abhizbankar.com/`, on Vercel since 2026-11-05. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare Email Routing, and replies go out from Gmail. `scripts/check.mjs` passes. The last Lighthouse run, on a local Vercel-like server, gave home 98 mobile and 100 desktop for performance and 100 for the case studies, with accessibility and SEO at 100. Home best practices was 96, only because `images/photo.jpg` was missing then. That run was before the portrait, the six promise cards and the screen viewer move, so rerun it after deploying.

Waiting on him:

- Say whether "51 of 72 drawing types" still holds beside the 90% accuracy figure, and whether Take-off reached its goal of more than 300 supports in a few hours.
- Add the Vercel token and IDs from `docs/DEPLOY.md` to GitHub, so the Deploy workflow can run.
- A typical timeline, if he wants it on the site.
- Confirm the wording "You get a link to the real thing as it's built" on the first promise card.

Not done or not tested: the deploy steps in `docs/DEPLOY.md`, SEO service pages, real phones, Safari, tapping the real WhatsApp link, live link previews and a real 4K monitor.

Hosting: Vercel Hobby plan, his choice on 2026-11-05.
