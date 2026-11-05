# Abhinav Bankar, portfolio

Personal portfolio of a freelance full stack developer in Pune: what I build, a page for each service, three real projects with case studies, and how to get in touch.

![The home page](Screenshots/01-home.png)

It is live at `https://abhizbankar.com/` on Vercel.

## Features

- **What I build:** automation, AI agents, websites and apps, each with a small real-world example and its own page
- **Service pages:** what each service does, a tool to try on the page, proof, and what makes it cost more
- **Projects:** three real products, each opening a case study with its screens, numbers and features
- **About:** a short timeline of my work so far
- **Contact:** email and WhatsApp, with no form to fill in
- **Night mode:** follows the device, and remembers the choice
- **Phones:** their own short layouts, with swiped cards, tabbed steps and sections that open with a tap, so nothing is cut
- **No JavaScript needed:** every section, project and screen still reads with scripts off or the animation library blocked

## Projects

| Project | What it does |
| --- | --- |
| Inventive Helpdesk | Support emails turn into tickets. Clients see only their own, and meetings get booked from inside the ticket. |
| IT Service Desk | In progress for a client: one IT desk for a parent company and its 7 child companies. Employees will say what's broken or what they need, and one team will handle it. |
| Support Take-off | Reads each pipe-support drawing, works out the lengths and writes the client report. If it can't prove a number, it says why. |

## Screenshots

All 19 screens are in [Screenshots/](Screenshots/). Product screens show placeholder names, test data or redacted client data.

| What I build | Projects |
| --- | --- |
| ![What I build](Screenshots/02-what-i-build.png) | ![Projects](Screenshots/03-projects.png) |
| **Case study** | **Night mode** |
| ![A case study](Screenshots/07-case-study-helpdesk.png) | ![Night mode](Screenshots/10-night-home.png) |

## Tech stack

| Part | Built with |
| --- | --- |
| Pages | Plain HTML, CSS and JavaScript, with no build step |
| Animation | GSAP 3.12.5 and ScrollTrigger, in `vendor/` |
| Fonts | Fraunces, Figtree and Anton, self-hosted |
| Images | AVIF with a WebP fallback |
| Hosting | Vercel |
| Checks | Playwright, GitHub Actions |

## Getting started

Requirements: Python 3 to serve the site, and Node 24.18 for the browser check.

```bash
git clone https://github.com/abhizbankar/portfolio.git
cd portfolio
npm run serve   # then open http://127.0.0.1:8123
```

Full setup and the checks CI runs: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). How it is built: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Going live: [docs/DEPLOY.md](docs/DEPLOY.md).

## Project structure

```
index.html            home page
services/             one page per service: automation, websites and apps, AI agents
case-studies/         the list of projects, then one page per project
case-studies.html     sends old links to the new pages
404.html              page for unknown addresses
styles.css            shared styling, light and night colours, phone rules
tape.js               the animated tech stack tape
site.js               night mode, smooth scrolling, phone sliders and reveal animations
fonts/                self-hosted fonts
vendor/               GSAP and ScrollTrigger
images/               product screens and the link preview
Screenshots/          every screen of the site, for this README
scripts/check.mjs     browser check at seven screen widths
scripts/screenshots.mjs  retakes everything in Screenshots/
vercel.json           security headers, cache rules, and no deploys on push
docs/                 architecture, development notes, deploy steps and decisions
```

## License

Proprietary. All rights reserved.
