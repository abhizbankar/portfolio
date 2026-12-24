# Status

Where it stands (2026-12-24)

The whole site is in the "Stack" design (see `docs/decisions/0005-stack-redesign.md`) and is **live** at `https://abhizbankar.com/`, last released from `56e1d5c` on 2026-12-24 as Cloudflare version `d2292ffb` (`npx wrangler@4.152.0 deployments list` shows any smaller deploys since). Every `docs/DEPLOY.md` live check passed, and the live `site.js` matches the repo. The contact address `hello@abhizbankar.com` forwards to his Gmail through Cloudflare.

## Later on 2026-12-24

- Case study screens show whole on phones again. The close-ups from the day's first release looked odd, his call.

## In the 2026-12-24 release

- The looping pictures on home and Experience look the same but use about a fifth of the processor time while on screen; `regressions.mjs` guards it.
- Night mode switches in every open tab at once.
- The Web apps card shows Helpdesk's activity feed, so the hero's dashboard no longer repeats right under it, and Helpdesk is its only example: IT Service Desk stays on the case studies list.
- "I want something built" goes to "What should we build?", and the AI agents card has new words.
- Layout fixes from a look at every page from 320 to 3840px: the role bars and SysAdmin fit on 320px phones, the AI agents chat no longer cuts off a message from 601 to 740px, the Web apps icon shows at night, and Take-off's title sits by its text beside the AI card.
- Search: About says "freelance full stack developer in Pune", case pages carry `Article` data naming him as author, and Google may show large pictures.

## Later on 2026-12-22

- The contact section is a list: the ask beside WhatsApp, Email, LinkedIn and GitHub rows with each brand's logo, short on 320px phones. The chat card is gone, and so is the "Designed and built with ♥ by Abhinav" credit band, his call: every page ends with the contact card, and back to top lines up with the card's right edge.
- `npm run lint` (Biome) runs locally and in CI.
- Each example under a kind of work on home is a panel with Example, the status and an arrow on top; Experience's three case study links use the same panel. Vivah Spot reads "Website live" until the app is on the Play Store.
- Hero boxes show their number on the back only; Experience's role boxes count 1 to 4 down the page. Pressing either kind of box shows an outline and no longer shrinks it (the shake).
- The page keeps a 320px layout below 320px, and the check's narrowest runs are 320px.
- Smaller fixes: a held key or a right-click no longer turns a hero box, the Web apps panels are readable at night from 1001px, and the case study screens note is centred.

## In the 2026-12-22 release

- Home's hero: the 3D stack, its still pictures and layer picking are gone. Four flip boxes take their place, Business 1 to Software 4, that turn on a tap, click, key or drag, and on their own in a wave while on screen, with a Pause motion button (`docs/decisions/0006-hero-boxes.md`). `three` is no longer a dependency. Only `public/images/stack-light.webp` is kept, for the link preview card.
- Experience: "Which layer are you hiring for?" is four role boxes (Full Stack Developer, Application Support Engineer, TechOps Engineer, Also open to) that turn over, or drop open on phones, to show the role's line and skills, with a "Learning" row. The AI section is four short checks and a seven-stage "How a change ships" list tagged Me, AI or Automated; the separate monitoring section ("If it goes down, the team knows in minutes.") is folded into its Watched check.
- Structured data: one `Person` in `src/person.js` for home and Experience (jobTitle "Full Stack Developer"), and `Base` builds each page's breadcrumbs from `crumbs`.
- `design/revamp/`, the mockups the Stack design was built from, is deleted.
- Smaller fixes: controls can't be text-selected, home's "What should we build?" cards line up across a row from 601px, the WhatsApp contact card is centred on phones, and a reading-width paragraph sits centred under its centred heading on stacked layouts.
- To do: read the new Experience copy (role lines, "Learning" rows, the AI section) once. Screenshots and Lighthouse were redone on 2026-12-21 after these changes: 100 on all four scores for home and Experience, phone and desktop.

## What is live

Done and checked locally (`npm run build`, then `npm run check` passes, including the regression tests):

- Home (the flip-box hero, What should we build?, About, the contact list), How I work, Experience for hiring teams, the case studies list, the five case studies and the 404 page, in light and night.
- A full-screen menu on phones and tablets, a press effect on every link and button, a contact list with each brand's logo as the last thing on every page, and bright card colours at night.
- The old service pages are gone, and `/services/*` 301 to `/how-i-work/`. Old `case-studies.html?project=` links still work.
- Chrome 79 support (flex gap fallbacks, no `?.` in scripts), the strict CSP with hashed inline scripts, no outside requests, 320px up to 3840px with a 24 to 28px root font, and no JavaScript needed to read any page.
- Lighthouse against the local build on 2026-12-21: home and Experience score 100 on desktop, and all nine pages score 98 to 99 on phone (home 98, LCP 2.3 s, on simulated slow 4G, because the stack picture shares the first requests with two preloaded fonts). Accessibility, best practices and SEO are 100 everywhere except the 404 page's SEO, 54 on purpose since it is `noindex`. On a throttled phone profile (150 ms RTT, 1.6 Mbps, 4x CPU) home's LCP was 988 ms with no layout shift, and the first screen weighs 118 KB.
- Screenshots and the link preview card retaken for the new design.

Not tested: a real phone (an iPhone above all), the real LG TV and a real Chrome 79.

## Waiting on him

Copy to approve (it came from the mockups, so he has not seen all of it on the real pages):

- The six How I work steps' copy.
- "Manual work eating your time? Tell me the task. An AI agent can take it off your hands." on the AI agents card, and the HR assistant chat example around it.
- "Tell me what you want built. I'll reply with my questions, then a quote." in the contact section.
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

- After the 2026-12-21 launch: request indexing again in Search Console for the changed pages, and watch it for the old `/services/*` pages (they 301 to `/how-i-work/`).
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
- 2026-12-21: the Stack design, then the Experience page, the full-screen menu and the WhatsApp contact card.
- 2026-11-30: WhatsApp moved to his new number; Helpdesk became "Custom Helpdesk Portal"; Medhrix and Vivah Spot joined with case studies; Android mobile apps joined the offer.
- Hosting: Cloudflare Workers static assets, free plan, his choice on 2026-11-06. Each live deploy was checked with the `docs/DEPLOY.md` addresses, and `site.js` was compared with the repo's copy.
