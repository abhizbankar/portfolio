# 0003: Move hosting from Vercel to Cloudflare

Supersedes the Vercel hosting in 0001 and 0002, and the browser-side redirect for old `case-studies.html` links in 0001.

## Context

On his phone and laptop, at home and on mobile data, tapping a Services link sometimes left the page hanging as if the request never came back. On 2026-11-06 the pages tested clean locally in Chromium, Firefox and WebKit, at phone and laptop sizes and on slow 4G, so the code was not the cause. On the live site, phone profiles (Pixel 7, Galaxy S9+, iPhone 14, iPhone SE) hung 3 times in about 165 taps on Vercel. Each hang was a request sent with no answer until it timed out (`net::ERR_TIMED_OUT`, `net::ERR_HTTP2_PING_FAILED`), and it happened with Chrome's early page loading turned off too. The same site copied to Cloudflare loaded 75 of 75 taps on the same network at the same time. Pages answered in about the same time on both: a median of 0.5 to 0.8 s per tap.

The domain was already registered with Cloudflare, and its DNS, email forwarding and search verification records were already there. Vercel's free Hobby plan is also for non-commercial use, and this site advertises his services.

## Decision

Serve `dist/` from a Cloudflare Worker with static assets and no Worker code, on Cloudflare's free plan, at `abhizbankar.com`. Headers move to `public/_headers` and redirects to `public/_redirects`. Addresses without a trailing slash, and `case-studies.html`, get a real 301. The case studies list now forwards old `?project=` links, because Cloudflare would otherwise serve `case-studies.html` at `/case-studies`. The `workers.dev` copy is off. Vercel Web Analytics is replaced by Cloudflare Web Analytics, which is switched on for the zone: Cloudflare adds its script to each page as it serves it, and the security policy allows `static.cloudflareinsights.com` and `cloudflareinsights.com` for it.

## Consequences

- Hosting, domain, DNS and email are in one Cloudflare account, on a plan that allows commercial use.
- Cloudflare served his tests from Singapore or Hong Kong, while Vercel served from Mumbai. That adds about 0.1 s per page, which nobody notices; a hang was the real problem.
- Visit history from Vercel is gone with the Vercel project, and counting starts again in Cloudflare Web Analytics.
- The pages now load one outside script, Cloudflare's analytics beacon. Turning Web Analytics off in the dashboard removes it; the two policy entries can go then too.
- Always Use HTTPS and the www redirect are dashboard settings, not files. `docs/DEPLOY.md` lists them.
- Three hangs in 165 taps is a small sample. Right after the move, on his weak mobile signal, one page change in about 31 also hung on Cloudflare for over 30 s, so the network between his devices and the host is part of the cause, and moving hosts does not remove every hang on a weak signal.
