# Lessons

Things learned the hard way in this repo. One line each, newest first: `- YYYY-MM-DD: what to do or avoid, and why`.
Keep it under ~50 lines; merge or remove lines that no longer apply.
- 2026-11-05: Scroll reveals ran again on a refresh or Back, so what the visitor had on screen went blank and rebuilt itself. Skip them when the navigation type is `reload` or `back_forward`; don't decide by scroll position, because Safari restores the scroll after `site.js` runs.
- 2026-11-05: The calculator's total sat in an `auto` grid column, so the biggest numbers its fields allow pushed it off the receipt on a 320px phone. Test inputs at their max, not only the example values.
- 2026-11-05: Astro's CSS minifier folds `animation-timeline` into the `animation` shorthand, which browsers reject, so the scroll-driven phone fan silently never ran on the live site. Set `animation-timeline` in a separate rule, and check computed `animation-name` in a browser, not just the source.
- 2026-11-05: Nav buttons shown by a script at the end of the body painted a frame late, so the nav changed height on phones and its links slid on laptops, on every Safari page load. Decide what shows in the head script, before first paint, and log element sizes from the first frame to catch it.
- 2026-11-05: The default view transition cross-fades, so two pages showed through each other, and the see-through nav faded with its own copy and pulsed dim then bright. Hiding the old root at once fixed that but left a frame of empty background. Fade the old page out, then the new one in, never at the same time, and give held elements no animation. Record frames of a page change to see it.
- 2026-11-05: A cross-document view transition captures the old page as it is, so an open popover and its blurred backdrop faded over the next page. Close overlays on `pageswap`.
- 2026-11-05: Rules for a section's phone slider sat earlier in `styles.css` than the section's base rules, which won and kept the text left-aligned. Put a section's phone overrides after its base rules.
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
