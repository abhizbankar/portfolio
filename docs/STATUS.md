# Status

Where it stands (2026-11-05)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is live at `https://abhizbankar.com/`, on Vercel since 2026-11-05. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare Email Routing, and replies go out from Gmail. `scripts/check.mjs` passes on all eight pages. The last Lighthouse run, on 2026-11-05 on a local Vercel-like server, gave 99 or 100 for performance on every page, mobile and desktop, and 100 for accessibility, best practices and SEO. Home on a phone varies, with one 96 among otherwise 99 to 100 runs. Rerun it after deploying, because that run has no real network.

Waiting on him:

- Say whether Take-off reached its goal of more than 300 supports in a few hours.
- Optional: add the Vercel token and IDs from `docs/DEPLOY.md` to GitHub, so the Deploy button in Actions works. Until then deploys run by hand with the Vercel CLI.
- After the first deploy, submit `/sitemap.xml` to Google Search Console and Bing Webmaster Tools, and check the security headers on the live site. They can't be tested on Vercel from here.
- After the first deploy, set up an UptimeRobot monitor on `https://abhizbankar.com/`, with email and phone alerts.
- Decide on Vercel Pro. The Hobby plan is for non-commercial use, and this site advertises his services.
- The real questions clients ask, when he has them. The answers under "Before you ask" on the service pages are drafts.
- Confirm the wording "You get a link to the real thing as it's built" on the first promise card.

Planned later, his call on when:

- A blog under `/blog/`, Markdown posts in an Astro content collection, each in the sitemap. Ideas from 2026-11-05: website, web app or PWA; 5 office jobs a small tool can take over; when you don't need AI; what makes a website cost more or less (no prices); who should own the domain and logins; turning a college project into a portfolio piece; building Helpdesk alone; measuring CAD drawings offline; what fixing servers taught him. Start with 1, 2 and the Helpdesk one. Only facts he confirms.
- His resume on the site. Check the PDF for his phone number first, which the site shows only inside the WhatsApp link.

Tested here on 2026-11-05 (local build): Chromium, Firefox and WebKit (Safari's engine) at 26 sizes, phone tab bar, Services pill and slip, sliders and swipes, stress and failure cases, Lighthouse 99 to 100 on all 8 pages. Not tested: real phones (an iPhone above all), tapping the real WhatsApp link, live link previews and a real 4K monitor.

Hosting: Vercel Hobby plan, his choice on 2026-11-05.
