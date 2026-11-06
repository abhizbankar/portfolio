// Retakes everything in Screenshots/ and the link preview. Run `npm run build` and `npm run serve` first. Needs an emoji font, or the hero chips lose their emoji.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:8123/";
const OUT = "Screenshots/";
const browser = await chromium.launch();

async function open(colorScheme, width, height, options = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, ...options });
  return [context, await context.newPage()];
}

// Scrolls through once, so reveal animations and lazy images have finished.
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 300) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 40));
    }
    scrollTo({ top: 0, behavior: "instant" });
    await new Promise((done) => setTimeout(done, 1600));
  });
}

const pages = {
  light: [
    ["case-studies/helpdesk/", "07-case-study-helpdesk.png"],
    ["case-studies/it-service-desk/", "08-case-study-service-desk.png"],
    ["case-studies/support-take-off/", "09-case-study-take-off.png"],
    ["services/automation/", "16-service-automation.png"],
    ["services/websites-and-apps/", "17-service-websites.png"],
    ["services/ai-agents/", "18-service-ai-agents.png"],
    ["case-studies/", "19-case-studies-list.png"],
  ],
  dark: [["case-studies/helpdesk/", "12-night-case-study.png"]],
};

for (const scheme of ["light", "dark"]) {
  const [context, page] = await open(scheme, 1440, 900);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: OUT + (scheme === "light" ? "01-home.png" : "10-night-home.png") });
  await settle(page);
  const sections = scheme === "light"
    ? [[".sheet.s0", "02-what-i-build.png"], ["#work", "03-projects.png"], [".sheet.sp", "04-how-we-work.png"], ["#about", "05-about.png"], ["#contact", "06-contact.png"]]
    : [["#work", "11-night-projects.png"]];
  for (const [selector, file] of sections) await page.locator(selector).first().screenshot({ path: OUT + file });
  for (const [path, file] of pages[scheme]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: OUT + file, fullPage: true });
  }
  await context.close();
}

// Viewport shots on purpose: full-page and element shots drop touch emulation, so phone sliders look stacked.
const [context, page] = await open("light", 390, 844, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}13-phone-home.png` });
await page.evaluate(() => document.querySelector("#work").scrollIntoView({ behavior: "instant" }));
await page.waitForTimeout(1600);
await page.screenshot({ path: `${OUT}14-phone-projects.png` });
await page.goto(`${BASE}case-studies/helpdesk/`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}15-phone-case-study.png` });
await context.close();

// The link preview: its own card, drawn by scripts/share-card.html. A crop of the hero left a strip of the next sheet and small text.
const [preview, card] = await open("light", 1200, 630);
await card.goto(pathToFileURL(resolve("scripts/share-card.html")).href, { waitUntil: "networkidle" });
await card.evaluate(() => document.fonts.ready);
await card.screenshot({ path: "public/images/share.jpg", type: "jpeg", quality: 88 });
await preview.close();

await browser.close();
