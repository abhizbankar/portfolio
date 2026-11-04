// Browser check for what can quietly break this site. Serve the folder on port 8123 first.
// Playwright isn't a saved dependency. Install it first (see README), or point PLAYWRIGHT_FROM
// at any package.json that already has it.
import { createRequire } from "node:module";
import { resolve } from "node:path";

const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:8123/";
const REVEAL = ".card, .scraps li, .promise, .job, .steps li, .sheet figure, .trail li";
const problems = [];
const browser = await chromium.launch();

for (const [width, height, touch] of [[320, 568, true], [390, 844, true], [800, 900, false], [1440, 900, false], [1920, 1080, false], [2560, 1440, false]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });

  for (const path of ["", "case-studies.html"]) {
    const page = await context.newPage();
    const label = `${path || "home"} at ${width}`;
    page.on("pageerror", (error) => problems.push(`${label}: ${error.message}`));
    page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("photo.jpg") && problems.push(`${label}: ${r.status()} ${r.url()}`));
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
  await page.goto(`${BASE}case-studies.html?project=take-off`, { waitUntil: "networkidle" });
  if (!(await page.locator("#take-off").isVisible()) || (await page.locator("#helpdesk").isVisible())) {
    problems.push(`case study link at ${width}: wrong folder opened`);
  }
  await page.waitForTimeout(500);
  if (await page.evaluate(() => scrollY) > 0) problems.push(`case study link at ${width}: page didn't open at the top`);
  await fresh.close();
}

await browser.close();
console.log(problems.join("\n") || "All checks passed.");
process.exitCode = problems.length ? 1 : 0;
