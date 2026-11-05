// Browser check for what can quietly break this site. Serve the folder on port 8123 first.
// Playwright isn't a saved dependency. Install it first (see docs/DEVELOPMENT.md), or point PLAYWRIGHT_FROM
// at any package.json that already has it.
import { createRequire } from "node:module";
import { resolve } from "node:path";

const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:8123/";
const REVEAL = ".build, .card, .scraps li, .promise, .job, .steps li, .sheet figure, .trail li";
const problems = [];
const browser = await chromium.launch();

for (const [width, height, touch] of [[320, 568, true], [360, 640, true], [390, 844, true], [800, 900, false], [1440, 900, false], [1920, 1080, false], [2560, 1440, false]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });

  for (const path of ["", "case-studies.html", "404.html"]) {
    const page = await context.newPage();
    const label = `${path || "home"} at ${width}`;
    page.on("pageerror", (error) => problems.push(`${label}: ${error.message}`));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${label}: ${r.status()} ${r.url()}`));
    page.on("request", (r) => /^https?:/.test(r.url()) && !r.url().startsWith(BASE) && problems.push(`${label}: outside request ${r.url()}`));
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 300) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((done) => setTimeout(done, 60));
      }
      await new Promise((done) => setTimeout(done, 1200));
    });
    const result = await page.evaluate((reveal) => ({
      hidden: [...document.querySelectorAll(reveal)].filter((el) => getComputedStyle(el).opacity !== "1").length,
      sideways: document.documentElement.scrollWidth - innerWidth,
      navSpill: [...document.querySelectorAll(".nav a, .nav button")].some((el) => el.getBoundingClientRect().right > document.querySelector(".nav").getBoundingClientRect().right),
      broken: [...document.images].filter((img) => img.complete && !img.naturalWidth).length,
      buttons: [...document.querySelectorAll(".flap .case")].map((a) => a.getBoundingClientRect().top),
      headingClear: [...document.querySelectorAll(".papers img")].every((img) => {
        const heading = document.querySelector(".desk > h2, .swipe:not([hidden])");
        return !heading || img.getBoundingClientRect().top >= document.querySelector(".desk > h2").getBoundingClientRect().bottom;
      }),
    }), REVEAL);
    // Between these sizes the folders stack in a column, so level buttons don't apply.
    if ((touch || width > 1200) && result.buttons.length && Math.max(...result.buttons) - Math.min(...result.buttons) > 1) {
      problems.push(`${label}: case study buttons aren't level`);
    }
    if (result.hidden) problems.push(`${label}: ${result.hidden} items never revealed`);
    if (result.sideways > 0) problems.push(`${label}: scrolls ${result.sideways}px sideways`);
    if (result.navSpill) problems.push(`${label}: nav items run past the bar`);
    if (result.broken) problems.push(`${label}: ${result.broken} broken images`);
    if (!result.headingClear) problems.push(`${label}: folder screens cover the Projects heading`);
    await page.close();
  }

  await context.close();

  // A fresh context on purpose: the section link bug only shows on an uncached first load.
  const fresh = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
  const page = await fresh.newPage();
  await page.goto(`${BASE}#contact`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const offset = await page.evaluate(() => document.querySelector("#contact").getBoundingClientRect().top);
  if (offset > height) problems.push(`link to #contact at ${width}: stopped ${Math.round(offset)}px short`);
  if (!touch && (await page.locator(".jobs").evaluate((el) => el.scrollWidth > el.clientWidth))) {
    problems.push(`folders at ${width}: a mouse can't reach them all`);
  }
  await page.locator(".tape-pause").click();
  if ((await page.locator(".tape-front .tape-track").evaluate((el) => getComputedStyle(el).animationPlayState)) !== "paused") {
    problems.push(`tape at ${width}: the pause button didn't stop it`);
  }
  const sliders = await page.locator(".build, .scrap-rail, .promises").evaluateAll((els) => els.map((el) => getComputedStyle(el).overflowX === "auto" && el.scrollWidth > el.clientWidth));
  if (sliders.some((slides) => slides !== touch)) problems.push(`sliders at ${width}: expected ${touch ? "all to slide" : "none to slide"}`);
  if (touch) {
    const size = await page.locator(".card").nth(1).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    if (size < 0.98) problems.push(`fan at ${width}: an animation froze the card's tilt into its transform`);
    const cdp = await page.context().newCDPSession(page);
    for (const track of [".build", ".promises"]) {
      await page.locator(track).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(1500);  // let the reveal finish
      const box = await page.locator(track).boundingBox();
      const y = Math.min(box.y + box.height / 2, height - 40);
      const touch = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
      await touch("touchStart", 300);
      for (let x = 274; x >= 144; x -= 26) {
        await touch("touchMove", x);
        await page.waitForTimeout(12);
      }
      await touch("touchEnd");
      await page.waitForTimeout(1200);
      const moved = await page.locator(track).evaluate((el) => Math.abs(el.scrollLeft - el.querySelectorAll(".stop")[1].offsetLeft));
      if (moved > 2) problems.push(`${track} at ${width}: one flick did not move exactly one card`);
    }
    await cdp.detach();
    for (const pager of [".deck-tabs", ".pip-row"]) {
      await page.locator(`${pager} button`).last().tap();
      await page.waitForTimeout(1200);
      if (!(await page.locator(`${pager} button`).last().getAttribute("aria-current") === "true")) problems.push(`${pager} at ${width}: last tab didn't move the slider`);
    }
  }
  await page.goto(`${BASE}case-studies.html?project=take-off`, { waitUntil: "networkidle" });
  if (!(await page.locator("#take-off").isVisible()) || (await page.locator("#helpdesk").isVisible())) {
    problems.push(`case study link at ${width}: wrong folder opened`);
  }
  await page.waitForTimeout(500);
  if (await page.evaluate(() => scrollY) > 0) problems.push(`case study link at ${width}: page didn't open at the top`);
  await fresh.close();
}

// The page must read fine with scripts off or GSAP missing, so nothing may stay hidden.
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const blocked = await browser.newContext(phone);
await blocked.route(/\/vendor\//, (route) => route.abort());
for (const [label, context] of [["GSAP blocked", blocked], ["scripts off", await browser.newContext({ ...phone, javaScriptEnabled: false })]]) {
  for (const path of ["", "case-studies.html"]) {
    const page = await context.newPage();
    await page.goto(BASE + path, { waitUntil: "load" });
    const hidden = await page.locator(REVEAL).evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    if (hidden) problems.push(`${label} on ${path || "home"}: ${hidden} items stayed hidden`);
    await page.close();
  }
}

// Both pages carry their own copy of the contact details, because there is no build step.
const contact = async (path) => (await (await fetch(BASE + path)).text()).match(/<article class="sheet s5" id="contact">[\s\S]*?<\/article>/)[0];
if ((await contact("")) !== (await contact("case-studies.html"))) problems.push("contact details differ between the two pages");

await browser.close();
console.log(problems.join("\n") || "All checks passed.");
process.exitCode = problems.length ? 1 : 0;
