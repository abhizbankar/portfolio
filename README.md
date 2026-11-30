# Abhinav Bankar, portfolio

The code behind abhizbankar.com, my portfolio as a freelance full stack developer in Pune: what I build, a page for each service, five real projects with case studies, and how to get in touch.

![The home page](Screenshots/01-home.jpg)

It is live at `https://abhizbankar.com/` on Cloudflare.

## Features

- **What I build:** automation, AI agents, websites, web apps and mobile apps, each with a small real-world example and its own page
- **Service pages:** what each service does, real results from other companies with their sources, proof, and what makes it cost more
- **Projects:** five real products, each opening a case study with its screens, numbers and features. Tap a screen to see it full screen and pinch to zoom
- **About:** a short timeline of my work so far
- **Contact:** email and WhatsApp, with no form to fill in
- **Night mode:** follows the device, and remembers the choice
- **Phones:** their own short layouts, with a hamburger that opens a full-screen menu of coloured strips (Home, Services, Work, About, Contact, and a meme sticker that changes when tapped), card sets that peek at the next card so they read as swipeable, and sections that open with a tap, so nothing is cut
- **Look:** bright cut-paper sheets in cobalt, navy and lemon, with yellow barrier tape, Fraunces headings and a true black night mode
- **Smooth everywhere:** questions slide open and shut, night mode fades every colour at once, menus and the screen viewer fade in and out, and reduced motion keeps all of it instant
- **Smooth page changes:** on laptops the old page fades out and the new one rises in while the bars stay put (phones change page plainly), and a refresh or Back shows the page as it was left
- **Almost no JavaScript shipped:** pages build to plain HTML, with no framework code in the browser
- **No JavaScript needed:** every section, project and screen still reads with scripts off or `site.js` blocked
- **Old and big screens:** works in browsers as old as Chrome 79, as on older smart TVs, and scales the whole page up on screens wider than 2400px

## Projects

| Project | What it does |
| --- | --- |
| Custom Helpdesk Portal | Support emails turn into tickets. Clients see only their own, and meetings get booked from inside the ticket. |
| IT Service Desk | In progress for a client: one IT desk for 5 companies. Employees will say what's broken or what they need, and one team will handle it. |
| Support Take-off | Reads structural drawings of pipe supports, calculates the lengths and fills an Excel sheet for an engineer to confirm. If it can't prove a number, it says why. |
| Medhrix | A live landing page for an architecture software startup: a 3D house builds itself as you scroll, and the waitlist emails each sign-up to the team. |
| Vivah Spot | In progress for a client: a wedding app where families plan every function together and local vendors get enquiries with the date, slot and guests filled in. |

## Screenshots

All 19 screens are in [Screenshots/](Screenshots/). Product screens show placeholder names, test data or redacted client data.

| What I build | Projects |
| --- | --- |
| ![What I build](Screenshots/02-what-i-build.jpg) | ![Projects](Screenshots/03-projects.jpg) |
| **Case study** | **Night mode** |
| ![A case study](Screenshots/07-case-study-helpdesk.jpg) | ![Night mode](Screenshots/10-night-home.jpg) |

## Tech stack

| Part | Built with |
| --- | --- |
| Pages | Astro 7, built to static HTML |
| Animation | CSS (a scroll timeline for the About trail) and the Web Animations API in `src/scripts/site.js`, no library |
| Fonts | Fraunces, Figtree and Anton, self-hosted |
| Images | AVIF with a WebP fallback |
| Hosting | Cloudflare Workers static assets |
| Checks | Playwright, GitHub Actions |

## Getting started

Requirements: Node 26, and Python 3 to serve the built site.

```bash
git clone https://github.com/abhizbankar/portfolio.git
cd portfolio
npm ci
npm run dev     # then open http://127.0.0.1:8123
```

Full setup and the checks CI runs: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). How it is built: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Going live: [docs/DEPLOY.md](docs/DEPLOY.md).

## Project structure

```
src/pages/            one file per page
src/layouts/          the page shell, and the case study page
src/components/       nav, contact, folders, service sections, the job example
src/projects.js       the five projects and the Helpdesk real case, shared by several pages
src/styles.css        shared styling, light and night colours, phone rules
src/scripts/          site.js and tape.js, shipped with hashed names
public/               fonts, images, sitemap, headers and redirects
scripts/check.mjs     browser check at eight screen widths, 320 to 3840px
scripts/regressions.mjs  one test per bug found since 2026-11-06, run by check.mjs
scripts/csp.mjs       adds the inline script hashes to the CSP after each build
scripts/screenshots.mjs  retakes everything in Screenshots/, and the link preview
scripts/share-card.html  the link preview card, share.jpg
Screenshots/          every screen of the site, for this README
wrangler.jsonc        Cloudflare settings: what is served, the domain, the 404 page
docs/                 architecture, development notes, deploy steps and decisions
```

## License

Proprietary. All rights reserved.
