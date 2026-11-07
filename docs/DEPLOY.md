# Deploying

The site is live, but a push never deploys: `.github/workflows/deploy.yml` runs by hand only, after the checks pass.

The site's address is `https://abhizbankar.com/`, served by a Cloudflare Worker named `portfolio` with static assets and no Worker code. It moved from Vercel on 2026-11-06, because Vercel's connections sometimes hung on his phone and laptop. `wrangler.jsonc` points the Worker at `dist/` and the domain, and turns off the `workers.dev` address so search engines only see one copy. `public/_headers` sets the security headers and caches images and fonts for 30 days, so replace a file under a new name if it must change at once. Astro's hashed files in `/_astro/` are cached for a year as immutable, which is safe because a changed file gets a new name. `public/_redirects` sends each page address without its trailing slash, and the first site's `case-studies.html`, to the real page with a 301. Only `dist/` is uploaded, so docs, scripts and repo files stay off the public site. Unknown addresses get `404.html` with a 404 status. Canonical links, `og:` tags, the Person data in `src/pages/index.astro`, `robots.txt` and `sitemap.xml` all use that address. Update `lastmod` in `sitemap.xml` after real content changes.

The domain is registered with Cloudflare, and its DNS, email forwarding and the Google and Bing verification records are in the same Cloudflare account. Deploying never touches those.

## Checklist

1. Set the GitHub repo variables:

   | Variable | Value |
   | --- | --- |
   | `SITE_URL` | the live address with no trailing slash, like `https://example.com` |

2. Set the GitHub repo secrets:

   | Secret | Value |
   | --- | --- |
   | `CLOUDFLARE_API_TOKEN` | a Cloudflare API token from the "Edit Cloudflare Workers" template |
   | `CLOUDFLARE_ACCOUNT_ID` | the account ID from the Cloudflare dashboard's Workers page |

3. Set the repo variable `DEPLOY_ENABLED` to `true`, then run **Deploy** from the Actions tab. It runs the checks, builds, deploys, then confirms the live `site.js` matches this commit.

## Cloudflare settings that live outside the repo

Set once in the dashboard for `abhizbankar.com`. Check them after any change to the zone:

- **SSL/TLS, Edge Certificates:** Always Use HTTPS on, so `http://` gets a 301 to `https://`.
- **DNS:** `www` is a proxied record, and a Redirect Rule (template "Redirect from WWW to root") sends it to `https://abhizbankar.com/` with a 301, keeping the path.
- **Workers, portfolio, Domains:** `abhizbankar.com` is the Worker's custom domain. `wrangler deploy` adds it from `wrangler.jsonc`.

## Deploy by hand with Wrangler

Run it from a clean `main` that has passed CI.

```bash
nvm use 26.13.0
npm run build
npx wrangler@4.152.0 login
npx wrangler@4.152.0 deploy
```

- `login` opens a Cloudflare page and waits only 2 minutes for **Allow**. Sign in to the dashboard in that browser first, or the Google sign-in step loses the request and shows an auth error.
- Wrangler uploads only files that changed, and the new version is live in seconds.

After a deploy, check from a network that reaches the domain:

```bash
for p in / /services/automation/ /services/automation /case-studies.html?project=take-off /nope/; do
  curl -s -o /dev/null -w "$p %{http_code} %{redirect_url}\n" "https://abhizbankar.com$p"
done
curl -sI https://abhizbankar.com/ | grep -iE "content-security|strict-transport"
site=$(curl -fsS https://abhizbankar.com/ | grep -o '/_astro/site\.[^"]*\.js')
test "$(curl -fsS "https://abhizbankar.com$site" | sha256sum)" = "$(sha256sum < src/scripts/site.js)" && echo "site.js matches"
```

Expect 200, 200, 301 to the slash address, 301 to `/case-studies/?project=take-off`, 404, both headers, and a match.

## Rollback

`npx wrangler@4.152.0 rollback` puts the previous version back. `npx wrangler@4.152.0 deployments list` shows the versions.

## Troubleshooting

- **Deploy is skipped:** the repo variable `DEPLOY_ENABLED` isn't `true`.
- **Images or fonts look stale:** they are cached for 30 days. Give the file a new name and update the HTML.
- **`wrangler deploy` says the domain already has DNS records:** an old record for `abhizbankar.com` is in the way. Delete that A or CNAME record in Cloudflare DNS, then deploy again.
- **The office network resets the connection:** it blocks the domain. Check from home or mobile data instead.
