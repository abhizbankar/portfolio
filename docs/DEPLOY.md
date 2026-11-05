# Deploying

The site is live, but a push never deploys: `vercel.json` turns off Vercel's Git deployments, and `.github/workflows/deploy.yml` runs by hand only, after the checks pass.

The site's address is `https://abhizbankar.com/`, hosted on Vercel. Vercel runs `npm run build` and serves `dist/`, as set in `vercel.json`. `vercel.json` caches images and fonts for 30 days, so replace a file under a new name if it must change at once. Only `dist/` is served, so docs, scripts and repo files stay off the public site. `.vercelignore` keeps them out of the upload. Canonical links, `og:` tags, the Person data in `src/pages/index.astro`, `robots.txt` and `sitemap.xml` all use that address. Update `lastmod` in `sitemap.xml` after real content changes.

## Checklist

1. In Vercel, create the project with framework preset "Astro". `vercel.json` sets the build command and output folder, and overrides an older project set to "Other". Add the domain.
2. Copy the DNS records Vercel shows into Cloudflare, with the proxy turned off.
3. Set the GitHub repo variables:

   | Variable | Value |
   | --- | --- |
   | `SITE_URL` | the live address with no trailing slash, like `https://example.com` |

4. Set the GitHub repo secrets:

   | Secret | Value |
   | --- | --- |
   | `VERCEL_TOKEN` | a token from your Vercel account settings |
   | `VERCEL_ORG_ID` | the team or user ID from Vercel |
   | `VERCEL_PROJECT_ID` | the project ID from the Vercel project settings |

5. Set the repo variable `DEPLOY_ENABLED` to `true`, then run **Deploy** from the Actions tab. It runs the checks, deploys, then confirms the live `site.js` matches this commit.
6. Check that the live `/README.md` gives a 404 and shows the site's own 404 page.
7. Run PageSpeed Insights on the live address.
8. Submit `/sitemap.xml` to Google Search Console and Bing Webmaster Tools.

After real content changes, update `lastmod` in `sitemap.xml`.

## Rollback

In the Vercel dashboard, open **Deployments**, pick the last good one and choose **Promote to Production**.

## Troubleshooting

- **Deploy is skipped:** the repo variable `DEPLOY_ENABLED` isn't `true`.
- **Images or fonts look stale:** they are cached for 30 days. Give the file a new name and update the HTML.
- **The domain shows a certificate or proxy error:** turn the Cloudflare proxy off for those records.
