# Abhinav Bankar, portfolio

Personal portfolio for a freelance full stack developer in Pune: what I build, three project case studies and how to get in touch.

![The home page hero](images/share.jpg)

It will live at `https://abhizbankar.com/` on Vercel. It is not deployed yet.

## Features

- Read what I build, with a real-world example for each service
- Browse three projects and open a case study for each one, with screens and feature tiles
- Follow my work history on a short timeline
- Get in touch by email or WhatsApp
- Switch between light and night mode
- Use the whole site on a phone, with its own layouts
- Read every section with JavaScript off or the animation library blocked

## Tech stack

| Part | Built with |
| --- | --- |
| Pages | Plain HTML, CSS and JavaScript, with no build step |
| Animation | GSAP 3.12.5 and ScrollTrigger, from cdnjs |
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
case-studies.html     one paper folder per project
styles.css            shared styling, light and night colours, phone rules
tape.css, tape.js     the animated tech stack tape
site.js               night mode, smooth scrolling and reveal animations
case-studies.js       folder tabs and the screen viewer
fonts/                self-hosted fonts
images/               product screens and the link preview
scripts/check.mjs     browser check at six screen widths
vercel.json           cache rules for images and fonts
docs/                 architecture, development notes, deploy steps and decisions
```

## License

Proprietary. All rights reserved.
