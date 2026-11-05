# Status

Where it stands (2026-11-05)

All his design and copy requests so far are done. The site is in the private GitHub repo `abhizbankar/portfolio` and is live at `https://abhizbankar.com/`. Commit `4d510e3` went live on 2026-11-05 by hand with the Vercel CLI (see `docs/DEPLOY.md`), and was checked through Vercel: all 8 pages, the 404, the slash redirect and the security headers. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare.

Later on 2026-11-05, `f9d16bb` went live the same way (new "abhi." logo, back arrows, phone polish, the For you slider, Q&A and step notes, calculator limits), after passing the full check locally and in CI. Checked through Vercel: all 8 pages, the 404, the slash redirect, the security headers, and `site.js` matching the repo. The first try failed during a Vercel incident (`403 Reached the max retries per request limit`): when a deploy fails like that, check vercel-status.com before changing anything.

Then `dd6e834` went live the same way, after the full check passed locally and in CI: smooth page changes (the old page fades out, the new one rises in), a refresh or Back that shows the page as it was left, a Home tab in place of the back arrows, a full-screen screen viewer with pinch zoom, peeking and nudging phone sliders, no text selection except the email and form fields, eased hover and Services slip on desktop, and Take-off copy that reads as one example of his work. Checked on the live site from home: all 8 pages, the 404, the slash redirect, the security headers, `site.js` matching the repo, and the tab bar, viewer and Home tab in Chromium and WebKit. Lighthouse on the live Websites page, mobile: 98 to 99.

Waiting on him:

- Say whether Take-off reached its goal of more than 300 supports in a few hours.
- Optional: add the Vercel token and IDs from `docs/DEPLOY.md` to GitHub, so the Deploy button in Actions works. Until then deploys run by hand with the Vercel CLI.
- Open the live site on his phone (an iPhone if he can): tab bar, Services, the project slider and night mode. The office network blocks the domain, so it was only checked through Vercel.
- Check that Vercel Analytics shows his own visit. It only counts visits on `abhizbankar.com`, which can't be opened from here.
- Decide on Vercel Pro. The Hobby plan is for non-commercial use, and this site advertises his services.
- The real questions clients ask, when he has them. The answers under "Before you ask" on the service pages are drafts.

Planned later, his call on when:

- A blog under `/blog/`, Markdown posts in an Astro content collection, each in the sitemap. Ideas from 2026-11-05: website, web app or PWA; 5 office jobs a small tool can take over; when you don't need AI; what makes a website cost more or less (no prices); who should own the domain and logins; turning a college project into a portfolio piece; building Helpdesk alone; measuring CAD drawings offline; what fixing servers taught him. Start with 1, 2 and the Helpdesk one. Only facts he confirms.
- His resume on the site. Check the PDF for his phone number first, which the site shows only inside the WhatsApp link.

Tested here on 2026-11-05 (local build): Chromium, Firefox and WebKit (Safari's engine) at 26 sizes, phone tab bar, Services pill and slip, sliders and swipes, stress and failure cases, Lighthouse 99 to 100 on all 8 pages. After the later changes: a layout sweep of 24 sizes from 280px to 2560px in light and dark, and Chromium and WebKit stress runs (fast taps, theme and menu spam, slider tabs with resizing, live resizing, 200% text, keyboard focus, back arrow, calculator at its limits). Not tested: real phones (an iPhone above all), tapping the real WhatsApp link, live link previews and a real 4K monitor.


Hosting: Vercel Hobby plan, his choice on 2026-11-05.
