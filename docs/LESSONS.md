# Lessons

Things learned the hard way in this repo. One line each, newest first: `- YYYY-MM-DD: what to do or avoid, and why`.
Keep it under ~50 lines; merge or remove lines that no longer apply.
- 2026-11-05: Preloading Figtree cut home's layout shift to 0.003 but raised the case study page's to 0.196 in Lighthouse, while a plain browser run showed 0.003. Preload it on home only, and judge each hint by rerunning Lighthouse.
- 2026-11-05: A stylesheet can fail alone while the script that needs it runs, which spilled raw tape text over the page. Keep such styles in `styles.css`.
- 2026-11-05: GSAP reads the CSS `rotate` and `scale` properties and bakes them into `transform`. Keep scroll-animated items out of its targets, or they freeze mid-animation.
- 2026-11-05: CSS scroll snap misreads sticky or scroll-animated items, and settling on `scrollend` let a small flick coast past cards then jump back. Snap to still `.stop` markers instead. Test sliders with real touch events: a slider that passes on `scrollLeft` can still fail a swipe.
- 2026-11-05: Reveal animations must end where the CSS rests. Animating to `y: 0` then `clearProps` made cards with a CSS offset snap at the end, so use relative `+=`/`-=` moves.
- 2026-11-05: Playwright element and full-page screenshots drop touch emulation, so phone sliders look stacked. Scroll, then take a viewport screenshot, and check layout from computed styles.
