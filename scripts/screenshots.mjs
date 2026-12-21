// Retakes everything in Screenshots/ and the link preview. Run `npm run build` and `npm run serve` first.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:8123/";
const OUT = "Screenshots/";
const browser = await chromium.launch();

async function open(colorScheme, width, height, options = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, ...options });
  // The site opens in day mode whatever the device setting, so night needs the visitor's saved choice.
  if (colorScheme === "dark") await context.addInitScript(() => localStorage.setItem("theme", "dark"));
  return [context, await context.newPage()];
}

// Scrolls through once, so reveal animations and lazy images have finished.
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 40));
    }
    scrollTo({ top: 0, behavior: "instant" });
    await new Promise((done) => setTimeout(done, 1600));
    // The chat and the role cards play for longer: jump to their last frame. An endless animation can't finish, and throws.
    for (const animation of document.getAnimations()) try { animation.finish(); } catch {}
  });
}

// JPEG, not PNG: a fifth of the size, and the shots are retaken often.
const JPEG = { type: "jpeg", quality: 85 };

const pages = {
  light: [
    ["case-studies/", "03-projects.jpg"],
    ["how-i-work/", "04-how-i-work.jpg"],
    ["experience/", "18-experience.jpg"],
    ["case-studies/helpdesk/", "07-case-study-helpdesk.jpg"],
    ["case-studies/it-service-desk/", "08-case-study-service-desk.jpg"],
    ["case-studies/support-take-off/", "09-case-study-take-off.jpg"],
    ["case-studies/medhrix/", "16-case-study-medhrix.jpg"],
    ["case-studies/vivahspot/", "17-case-study-vivahspot.jpg"],
  ],
  dark: [["case-studies/helpdesk/", "12-night-case-study.jpg"]],
};

for (const scheme of ["light", "dark"]) {
  const [context, page] = await open(scheme, 1440, 900);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.screenshot({ ...JPEG, path: OUT + (scheme === "light" ? "01-home.jpg" : "10-night-home.jpg") });
  await settle(page);
  const sections = scheme === "light"
    ? [["#work", "02-what-i-build.jpg"], ["#about", "05-about.jpg"], ["#contact", "06-contact.jpg"]]
    : [["#work", "11-night-what-i-build.jpg"]];
  for (const [selector, file] of sections) await page.locator(selector).first().screenshot({ ...JPEG, path: OUT + file });
  for (const [path, file] of pages[scheme]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await settle(page);
    await page.screenshot({ ...JPEG, path: OUT + file, fullPage: true });
  }
  await context.close();
}

// Viewport shots on purpose: full-page and element shots drop touch emulation, so phone layouts can look wrong.
const [context, page] = await open("light", 390, 844, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await page.screenshot({ ...JPEG, path: `${OUT}13-phone-home.jpg` });
await page.click("#burger");
await page.waitForTimeout(800);
await page.screenshot({ ...JPEG, path: `${OUT}19-phone-menu.jpg` });
await page.keyboard.press("Escape");
await page.evaluate(() => document.querySelector("#work").scrollIntoView({ behavior: "instant" }));
await page.waitForTimeout(1600);
await page.screenshot({ ...JPEG, path: `${OUT}14-phone-what-i-build.jpg` });
await page.goto(`${BASE}case-studies/helpdesk/`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ ...JPEG, path: `${OUT}15-phone-case-study.jpg` });
await context.close();

// The link preview: its own card, drawn by scripts/share-card.html. A crop of the hero left a strip of the next sheet and small text.
// A new look needs a new file name: images are cached for 30 days, and link previews by address.
const [preview, card] = await open("light", 1200, 630);
await card.goto(pathToFileURL(resolve("scripts/share-card.html")).href, { waitUntil: "networkidle" });
await card.evaluate(() => document.fonts.ready);
await card.screenshot({ path: "public/images/share-card.jpg", type: "jpeg", quality: 88 });
await preview.close();

// Raster copies of public/favicon.svg. Google Search shows a globe without one of at least 48px, and iOS wants a 180px square.
// favicon.ico is the 48px PNG behind a 22-byte ICO header, which every browser and crawler reads.
const svg = readFileSync("public/favicon.svg", "utf8");
for (const [size, path, fill] of [[48, null, "transparent"], [192, "public/icon-192.png", "transparent"], [180, "public/apple-touch-icon.png", "#2445c9"]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:${fill}">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body>`);
  const png = await page.screenshot({ path: path ?? undefined, omitBackground: fill === "transparent" });
  if (!path) {
    const head = Buffer.alloc(22);
    head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);  // an icon file holding one image
    head.writeUInt8(48, 6); head.writeUInt8(48, 7); head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
    head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
    writeFileSync("public/favicon.ico", Buffer.concat([head, png]));
  }
  await page.close();
}

await browser.close();
