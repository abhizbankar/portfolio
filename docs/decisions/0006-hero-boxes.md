# 0006: Flip boxes in place of the 3D stack

Supersedes the hero in 0005 (the still stack picture and the three.js scene) and the stack picture on Experience.

## Context

Home's hero was a still picture of four stacked layers, swapped for a three.js scene on wide, capable devices, where a visitor could pick a layer. Phones, reduced motion and old TVs only ever saw the still picture. The scene was a large download whose parse and shader compile were long main-thread tasks, and the pictures had to be rendered again whenever it changed. On 2026-12-21 he asked for the layers shown flat in front of the eyes, readable and the same on every device.

## Decision

- The hero is four boxes in plain HTML and CSS, top to bottom Business, Infrastructure, App support and Software. On 2026-12-22 the number badges came off the fronts, where they covered the pictures; the backs keep their number beside the name. The front shows the layer at work as a small CSS animation (the real Helpdesk screen for Software); the back says what the layer is.
- A tap, click, Enter, Space or a sideways drag turns a box. While on screen they turn on their own in a wave every 2 s, with a Pause motion button (WCAG 2.2.2). Nothing turns on its own with reduced motion.
- One `is:inline` script in `Hero.astro` runs it, written to parse in Chrome 79. With scripts off the fronts show, and every back's text is still in the HTML.
- Experience's "Which layer are you hiring for?" uses the same idea: four role boxes whose back holds the role's line and skills. From 601px they turn; on phones a tap drops the back open under the front.
- The scene, `src/scenes/`, `scripts/stack-still.mjs`, the `three` dependency, Vite's worker setting and the stack pictures are deleted. The link preview card is plain text with the four layer colours, `share-card.jpg` (2026-12-22).

## Consequences

- The text in the hero is real and indexable, and every device sees the same thing, the TV included.
- No WebGL download, and no still pictures to keep in step with a scene.
- The Software screen is now the hero's large picture, so it loads eager with `fetchpriority="high"`. Run Lighthouse on home again after changing it.
- The boxes animate on their own, so the Pause button and the reduced-motion guard must stay; the check tests both.
- The link preview card still shows the old stack. Redraw it when the card is next changed.
