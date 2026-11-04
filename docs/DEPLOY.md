# Deploying

The site goes out through Vercel's GitHub integration, so there is no deploy workflow in this repo. Nothing here is live yet.

## Checklist

1. Commit and push the site.
2. In Vercel, import the GitHub repo with framework preset "Other", no build command and no output directory.
3. Add the domain `abhizbankar.com` in Vercel.
4. Copy the DNS records Vercel shows into Cloudflare, with the proxy turned off.
5. Run PageSpeed Insights on the live address.
6. Submit `https://abhizbankar.com/sitemap.xml` to Google Search Console and Bing Webmaster Tools.

`.vercelignore` keeps the docs, scripts and repo files off the public site. Check that `https://abhizbankar.com/README.md` gives a 404 after the first deploy.

After real content changes, update `lastmod` in `sitemap.xml`.

## Rollback

In the Vercel dashboard, open **Deployments**, pick the last good one and choose **Promote to Production**.

## Troubleshooting

- **Images or fonts look stale:** they are cached for 30 days. Give the file a new name and update the HTML.
- **Animations stop working after a GSAP bump:** update both `integrity` hashes on both pages.
- **The domain shows a certificate or proxy error:** turn the Cloudflare proxy off for those records.
