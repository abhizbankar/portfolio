# Abhinav Bankar, portfolio

The code behind abhizbankar.com, my portfolio as a full stack developer in Pune: what I build, how I work, my experience, five real projects with case studies, and how to get in touch.

![The home page](Screenshots/01-home.jpg)

It is live at `https://abhizbankar.com/` on Cloudflare, in the "Stack" design launched on 2026-12-21 ([why](docs/decisions/0005-stack-redesign.md)).

## Pages

- **Home:** four boxes for the layers of an app I build, from the business to the software, that turn over to say what each one is; then what I build, a short About and the contact list
- **Experience:** the roles I do (each a box that turns over to show its skills), work history, how I ship with AI tools, for hiring teams
- **How I work:** the six steps every project follows
- **Case studies:** a list, then a page for each of the five projects with its screens, numbers and features.
- **404:** a plain page for unknown addresses

## Features

- **Contact:** WhatsApp, email, LinkedIn and GitHub, with no form to fill in
- **Menu:** on phones and tablets the links open full screen, one layer of the stack each
- **Touch:** every link and button reacts the moment it is pressed
- **Share preview:** links shared on WhatsApp, LinkedIn and others show a card with the headline, my name and role, and the four layer colours
- **Night mode:** opens in day mode, has a switch, remembers the choice, and changes in every open tab at once
- **Readable screens:** on phones, case studies show close-ups of each screen, so the text can be read
- **Look:** the "Stack" design: Mona Sans Expanded, Geist and Geist Mono, four layer colours, and light and night looks from the same tokens
- **Instant pages:** Chrome and Edge get the next page ready as a link is hovered, and a refresh or Back shows the page as it was left
- **Light hero:** the hero's boxes are plain HTML and CSS, the same on every device, with nothing heavy to download; they stay still with reduced motion and have a Pause button
- **No JavaScript needed:** every section, project and screen still reads with scripts off or `site.js` blocked
- **Almost no JavaScript shipped:** pages build to plain HTML, with no framework code in the browser
- **Old and big screens:** works from 320px wide, in browsers as old as Chrome 79 (older smart TVs), and scales the whole page up on 4K screens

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

| What I build | How I work |
| --- | --- |
| ![What I build](Screenshots/02-what-i-build.jpg) | ![How I work](Screenshots/04-how-i-work.jpg) |
| **Case study** | **Night mode** |
| ![A case study](Screenshots/07-case-study-helpdesk.jpg) | ![Night mode](Screenshots/10-night-home.jpg) |
| **Experience** | **The phone menu** |
| ![Experience](Screenshots/18-experience.jpg) | ![The full-screen menu on a phone](Screenshots/19-phone-menu.jpg) |
| **On a phone** | **Contact** |
| ![Home on a phone](Screenshots/13-phone-home.jpg) | ![The contact list](Screenshots/06-contact.jpg) |

## Tech stack

| Part | Built with |
| --- | --- |
| Pages | Astro 7, built to static HTML |
| Animation | CSS and the Web Animations API in `src/scripts/site.js`, no library |
| Fonts | Mona Sans Expanded, Geist and Geist Mono, self-hosted |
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
src/components/       nav, hero, what I build, contact, screens
src/projects.js       the five projects, shared by several pages
src/person.js         the one Person description for structured data, used by home and Experience
src/styles.css        shared styling, light and night colours, narrow and big screens
src/scripts/          site.js, shipped with a hashed name
public/               fonts, images, sitemap, headers and redirects
scripts/check.mjs     browser check at eight screen widths, 320 to 3840px
scripts/regressions.mjs  one test per bug found since 2026-11-06, run by check.mjs
scripts/csp.mjs       adds the inline script hashes to the CSP after each build
scripts/screenshots.mjs  retakes everything in Screenshots/, and the link preview
scripts/share-card.html  the link preview card, share-card.jpg
Screenshots/          every screen of the site, for this README
wrangler.jsonc        Cloudflare settings: what is served, the domain, the 404 page
docs/                 architecture, development notes, deploy steps and decisions
```

## License

Proprietary. All rights reserved.
