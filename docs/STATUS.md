# Status

Where it stands (2026-12-21)

The whole site is rebuilt in the "Stack" design on the `revamp` branch (see `docs/decisions/0005-stack-redesign.md`). It is **not live yet**: it waits on his review and on a deploy he asks for. The live site at `https://abhizbankar.com/` is still the old cut-paper design, last deployed from `fba31c2` on 2026-11-30 as Cloudflare version `e69b7c01`. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare.

## On `revamp`

Done and checked locally (`npm run build`, then `npm run check` passes, including the regression tests):

- Home (the stack hero with its 3D scene on capable devices, What should we build?, About, the contact card), How I work, the case studies list, the five case studies and the 404 page, in light and night.
- The old service pages are gone, and `/services/*` 301 to `/how-i-work/`. Old `case-studies.html?project=` links still work.
- Chrome 79 support (flex gap fallbacks, no `?.` in scripts, the scene skipped without `WeakRef`), the strict CSP with hashed inline scripts, no outside requests, 280px up to 3840px with a 24 to 28px root font, and no JavaScript needed to read any page.
- Lighthouse 13.6 against the local build: every page scores 100 on desktop, and 99 to 100 on phone (home 99, LCP 2.2 s, on simulated slow 4G, because the stack picture shares the first requests with two preloaded fonts). Accessibility, best practices and SEO are 100 everywhere except the 404 page's SEO, 54 on purpose since it is `noindex`. On a throttled phone profile (150 ms RTT, 1.6 Mbps, 4x CPU) home's LCP was 988 ms with no layout shift, and the first screen weighs 118 KB.
- Screenshots and the link preview card retaken for the new design.

Not tested: a real phone (an iPhone above all), the real LG TV, a real Chrome 79, and the 3D scene in a browser with a real GPU (headless Chrome draws WebGL in software).

## Waiting on him

Copy to approve (it came from the mockups, so he has not seen all of it on the real pages):

- The six How I work steps' copy.
- "Not sure you need one? Tell me the task. If a simpler fix will do, I'll say so." on the AI agents card, and the HR assistant chat example around it.
- "Tell me what you want built. I'll reply with my questions, then a quote." on the contact card.
- "Four are live, and one is in progress." on the case studies list.
- The case pages now use the mockups' wording, including the Medhrix and Support Take-off text restored from the live pages. Read each case page once.

Visual calls made during review, to confirm or undo:

1. On portrait screens 1001px and wider (an upright iPad Pro, a portrait monitor), the hero is shorter, with the text beside the stack near the top.
2. The chat example's input placeholder grey went from `#8a93a3` to `#5b6577`, for contrast.
3. The stack label numbers' text went from `#151c2b` to `#0b1220`, for contrast.
4. On stacked layouts the case list's heading and its "Four are live..." line are centred.
5. An odd third screen in "A look inside" is centred from 601px.
6. Every control presses in with `scale(.97)`, including back to top (was .94) and the contact send button (was .98).
7. With a large phone font the nav text shrinks to stay on one line.

Other:

- Deploy `revamp` when he is happy: merge, let CI pass, then follow `docs/DEPLOY.md` (its live checks now expect `/services/*` to 301 to `/how-i-work/`). After going live, request indexing again for the changed pages, and watch Search Console for the old `/services/*` pages.
- Optional: add the Cloudflare token and account ID from `docs/DEPLOY.md` to GitHub, so the Deploy button in Actions works. Until then deploys run by hand with Wrangler.
- His resume on the site. Check the PDF for his phone number first, which the site shows only inside the WhatsApp link.
- Open the site on his phone and the LG TV (note its webOS version: Settings, General, About This TV). Automated phone profiles are not the same as a real phone.
- Check that Cloudflare Web Analytics shows his own visit.

Planned later, his call on when:

- An old-browser notice for this site (asked 2026-11-10): it already works on Chrome 79, so it should not block those visitors; at most a hint they can close.
- A blog under `/blog/`, Markdown posts in an Astro content collection, each in the sitemap. Only facts he confirms.

## History of the live site

- 2026-11-05: first live on Vercel (Hobby) by hand with the CLI.
- 2026-11-06: hosting moved to Cloudflare Workers static assets, free plan, because Services links sometimes hung on Vercel (`docs/decisions/0003-move-to-cloudflare.md`). Search Console and Bing verify through DNS records that didn't change. The same day: the Cobalt & lemon redesign (0004), then a CSP without `'unsafe-inline'` (`scripts/csp.mjs`), `X-Frame-Options: DENY`, and an audit's fixes with `scripts/regressions.mjs`. Google showed a globe beside the site, because it only had an SVG icon; `favicon.ico`, `icon-192.png` and `apple-touch-icon.png` were added, and Google refreshes icons on its own schedule.
- 2026-11-07: true black night mode, a hamburger menu, and copy rechecked against sources.
- 2026-11-09: Chrome 79 support after photos of the site on his LG TV (CSS lowered at build, fallbacks, scripts without `?.`), and the whole page zooming up on big screens. On 2026-11-10 he reported the TV looked right.
- 2026-11-14: the hero fits its content on screens taller than wide.
- 2026-11-30: WhatsApp moved to his new number; Helpdesk became "Custom Helpdesk Portal"; Medhrix and Vivah Spot joined with case studies; Android mobile apps joined the offer.
- Hosting: Cloudflare Workers static assets, free plan, his choice on 2026-11-06. Each live deploy was checked with the `docs/DEPLOY.md` addresses, and `site.js` was compared with the repo's copy.
