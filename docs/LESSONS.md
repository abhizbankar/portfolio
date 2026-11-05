# Lessons

Things learned the hard way in this repo. One line each, newest first: `- YYYY-MM-DD: what to do or avoid, and why`.
Keep it under ~50 lines; merge or remove lines that no longer apply.
- 2026-11-05: A popover placed by script on open stays put when the window is resized, and slid off screen. Place it again on `resize` while it is open, and test resizing with it open.
- 2026-11-05: `.jobs` could scroll a few pixels up and down inside itself, which trapped a thumb swiping the page. Give horizontal sliders `overflow: auto hidden`, and test vertical swipes that start on every slider.
- 2026-11-05: A test that clicks the first matching link broke once a hidden menu held the same link. Click `:visible` links in browser tests.
- 2026-11-05: `.s4` styles the lilac sheet on every page, so a phone layout written for About squeezed the service page proof sections, and no check saw it. Scope one section's layout to its id, and look at every page after a shared rule changes.
- 2026-11-05: Astro bundles and defers any script without `is:inline`, which would flash hidden screens and tools. Keep page scripts inline, and text with double quotes in a `{"..."}` expression, because `.astro` attributes don't take escapes.
- 2026-11-05: Shortening the phone hero made its screen the page's largest element, and GSAP kept it invisible until the script loaded, doubling Lighthouse's LCP. Keep the largest first-screen element out of load animations, and rerun Lighthouse after layout changes, not only copy changes.
- 2026-11-05: GSAP's `clearProps: "all"` removes the whole style attribute, including custom properties set by script. It wiped `--i` from slider markers matched by `.steps li`, so keep markers out of reveal selectors.
- 2026-11-05: A bare `li.stop` beats `.stop`, which turned off the home sliders' snap markers. Scope such rules to their list, and rerun the tabs test on every page, not only the new ones.
- 2026-11-05: `display` set on a class overrides the `hidden` attribute, so a tool hidden for scripts-off still showed. `.sheet[hidden]` needs its own rule.
- 2026-11-05: Preloading Figtree cut home's layout shift to 0.003 but raised the case study page's to 0.196 in Lighthouse, while a plain browser run showed 0.003. Preload it on home only, and judge each hint by rerunning Lighthouse.
- 2026-11-05: A stylesheet can fail alone while the script that needs it runs, which spilled raw tape text over the page. Keep such styles in `styles.css`.
- 2026-11-05: GSAP reads the CSS `rotate` and `scale` properties and bakes them into `transform`. Keep scroll-animated items out of its targets, or they freeze mid-animation.
- 2026-11-05: CSS scroll snap misreads sticky or scroll-animated items, and settling on `scrollend` let a small flick coast past cards then jump back. Snap to still `.stop` markers instead. Test sliders with real touch events: a slider that passes on `scrollLeft` can still fail a swipe.
- 2026-11-05: Reveal animations must end where the CSS rests. Animating to `y: 0` then `clearProps` made cards with a CSS offset snap at the end, so use relative `+=`/`-=` moves.
- 2026-11-05: Playwright element and full-page screenshots drop touch emulation, so phone sliders look stacked. Scroll, then take a viewport screenshot, and check layout from computed styles.
