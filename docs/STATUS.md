# Status

Where it stands (2026-11-05)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is live at `https://abhizbankar.com/`, on Vercel since 2026-11-05. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare Email Routing, and replies go out from Gmail. `scripts/check.mjs` passes on all eight pages. The last Lighthouse run, on 2026-11-05 on a local Vercel-like server, gave 99 or 100 for performance on every page, mobile and desktop, and 100 for accessibility, best practices and SEO. Home on a phone varies, with one 96 among otherwise 99 to 100 runs. Rerun it after deploying, because that run has no real network.

Waiting on him:

- Say whether "51 of 72 drawing types" still holds beside the 90% accuracy figure, and whether Take-off reached its goal of more than 300 supports in a few hours.
- Add the Vercel token and IDs from `docs/DEPLOY.md` to GitHub, so the Deploy workflow can run. The live site shows the old pages until then, including the old project name.
- After the first deploy, submit `/sitemap.xml` to Google Search Console and Bing Webmaster Tools, and check the security headers on the live site. They can't be tested on Vercel from here.
- Decide on Vercel Pro. The Hobby plan is for non-commercial use, and this site advertises his services.
- The real questions clients ask. The answers under "Before you ask" on the service pages are drafts.
- Confirm three promises on the Websites page: clients can edit their own site, every screen is checked before launch, and care plans cover backups, updates and uptime checks.
- Confirm the wording "You get a link to the real thing as it's built" on the first promise card.

Not done or not tested: the deploy steps in `docs/DEPLOY.md`, real phones, Safari, tapping the real WhatsApp link, live link previews and a real 4K monitor.

Hosting: Vercel Hobby plan, his choice on 2026-11-05.
