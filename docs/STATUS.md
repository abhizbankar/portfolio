# Status

Where it stands (2026-11-06)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is live at `https://abhizbankar.com/`. Commit `4d510e3` went live on 2026-11-05 by hand with the Vercel CLI (see `docs/DEPLOY.md`), and was checked through Vercel: all 8 pages, the 404, the slash redirect and the security headers. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare.

Later on 2026-11-05, `f9d16bb` went live the same way (new "abhi." logo, back arrows, phone polish, the For you slider, Q&A and step notes, calculator limits), after passing the full check locally and in CI. Checked through Vercel: all 8 pages, the 404, the slash redirect, the security headers, and `site.js` matching the repo. The first try failed during a Vercel incident (`403 Reached the max retries per request limit`): when a deploy fails like that, check vercel-status.com before changing anything.

Then `dd6e834` went live the same way, after the full check passed locally and in CI: smooth page changes (the old page fades out, the new one rises in), a refresh or Back that shows the page as it was left, a Home tab in place of the back arrows, a full-screen screen viewer with pinch zoom, peeking and nudging phone sliders, no text selection except the email and form fields, eased hover and Services slip on desktop, and Take-off copy that reads as one example of his work. Checked on the live site from home: all 8 pages, the 404, the slash redirect, the security headers, `site.js` matching the repo, and the tab bar, viewer and Home tab in Chromium and WebKit. Lighthouse on the live Websites page, mobile: 98 to 99.

On 2026-11-06 hosting moved from Vercel to Cloudflare (`1cc25c2` and the commit after it), because Services links sometimes hung on Vercel: see `docs/decisions/0003-move-to-cloudflare.md`. The site is a Cloudflare Worker with static assets on the free plan, deployed with Wrangler, and the Vercel project and its domain entry are deleted. Checked live: all 8 pages identical to the build apart from the analytics script Cloudflare adds, a 301 for http, www, every address without its slash and old `case-studies.html` links, the 404 with noindex, `robots.txt`, the sitemap, the security headers with HSTS, no `workers.dev` copy, and no console errors on Pixel 7 and iPhone 14 profiles. Search Console and Bing verify through DNS records that didn't change, so nothing there needs redoing. On his weak mobile signal one page change in about 31 still hung on Cloudflare, so a weak network is part of the cause.

Later on 2026-11-06, `5f83220` and `0c8bf89` went live with Wrangler: the Android tab bar no longer slides up and settles on load (`viewport-fit=cover`), and the tab bar keeps the tab of the section you are in, lighting Home only at the top of home. Checked in a local phone-sized Chromium: the tab marking on home, a service page and the case studies list. Checked live: `viewport-fit=cover` in the page and `site.js` matching the repo. Not checked on a real Android phone.

On 2026-11-06 the redesign was merged into `main` (see `docs/decisions/0004-cobalt-redesign.md`): Cobalt & lemon colours, Fraunces headings, the original yellow tape and police lights, real cases with sources on the service pages in place of the quizzes, a phone pop for the project folders, lazy pictures that load in the background once the page is up, smooth open and close everywhere, and a new link preview card. The full check passed on the merged build. `3ecce92` went live with Wrangler the same day (version `a2c0bd56`). The office network blocks the domain, so the live checks in `docs/DEPLOY.md` still need running from home.

Later on 2026-11-06, an audit's fixes went live with Wrangler in `ea51a3c` (version `cd27b3db`), after the full check passed locally: inline scripts run by hash instead of `'unsafe-inline'` (`scripts/csp.mjs`), with the speculation rules moved from `site.js` into `Base` so they can be hashed; `X-Frame-Options: DENY`; night-mode mint darkened to `#1b7250` for contrast (5.41:1); home uses the shared `Steps` component; sitemap dates bumped; `.npmrc` enforces the Node version on install; and the check now covers the CSP, night mode and pages missing from its list. Still to do from home: the live checks in `docs/DEPLOY.md`, and a look at night mode and the animations, since a script the CSP blocks would show there.

Waiting on him:

- Say whether Take-off reached its goal of more than 300 supports in a few hours.
- Optional: add the Cloudflare token and account ID from `docs/DEPLOY.md` to GitHub, so the Deploy button in Actions works. Until then deploys run by hand with Wrangler.
- Open the live site on his phone (an iPhone if he can): tab bar, Services, the project slider and night mode. Automated phone profiles are not the same as a real phone.
- Check that Cloudflare Web Analytics shows his own visit.
- The real questions clients ask, when he has them. The answers under "Before you ask" on the service pages are drafts.

Planned later, his call on when:

- A blog under `/blog/`, Markdown posts in an Astro content collection, each in the sitemap. Ideas from 2026-11-05: website, web app or PWA; 5 office jobs a small tool can take over; when you don't need AI; what makes a website cost more or less (no prices); who should own the domain and logins; turning a college project into a portfolio piece; building Helpdesk alone; measuring CAD drawings offline; what fixing servers taught him. Start with 1, 2 and the Helpdesk one. Only facts he confirms.
- His resume on the site. Check the PDF for his phone number first, which the site shows only inside the WhatsApp link.

Tested here on 2026-11-05 (local build): Chromium, Firefox and WebKit (Safari's engine) at 26 sizes, phone tab bar, Services pill and slip, sliders and swipes, stress and failure cases, Lighthouse 99 to 100 on all 8 pages. After the later changes: a layout sweep of 24 sizes from 280px to 2560px in light and dark, and Chromium and WebKit stress runs (fast taps, theme and menu spam, slider tabs with resizing, live resizing, 200% text, keyboard focus, back arrow, calculator at its limits). Not tested: real phones (an iPhone above all), tapping the real WhatsApp link, live link previews and a real 4K monitor.


Hosting: Cloudflare Workers static assets, free plan, his choice on 2026-11-06 (it was Vercel Hobby from 2026-11-05).

Later on 2026-11-06, from his phone video and notes: the home word "everything" was invisible since the redesign (a fade for the viewer's `.big` hid it, now `dialog.big`); the Services slip jumped to mid-screen in a pale box as it faded shut, now it fades in place; the real cases heading centres on phones, and the case labels are coloured chips with the result highlighted; phones change page without the fade, because the tab bar dropped and slid back during it in mobile Brave. He chose to keep separate case study pages, which load one by one in Brave because Brave turns off prerendering. On arrival there, the project screens painted as empty white frames for a moment: screens on the first screen no longer decode async, and all six on the case studies page load at once.

Google showed a globe beside the site in results, because it only had an SVG tab icon. Added `favicon.ico` (48px), `icon-192.png` and `apple-touch-icon.png`, linked from `Base` on every page, and recoloured the icon Cobalt & lemon. Google refreshes icons on its own schedule, often days to weeks after a recrawl.

He deployed `baf784f` and `7c6f83f` (the two batches above) with Wrangler on 2026-11-06, version `fee167be`, after CI passed. Checked live: every address check in `docs/DEPLOY.md`, the CSP with hashes and `X-Frame-Options`, `site.js` matching, the new icons served, and all 9 pages at phone and desktop size with no console errors, "everything" showing and night mode switching. Still to see on his phone: the tab bar holding still on a page change.

From his desktop recording (2026-11-06): the Services slip jumped right as it faded shut, because `site.js` cleared the position it set under the pill as soon as closing began. It now keeps it until the slip is gone, and the check tests it. `801c3e8` went live with Wrangler after CI passed (version `e4d87e11`); checked live: `site.js` matches, and the slip holds its place at 1440px as it fades.
