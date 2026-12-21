// Browser check for what can quietly break this site. Run `npm run build` and `npm run serve` first.
// playwright-core is a devDependency, so `npm ci` installs it (see docs/DEVELOPMENT.md). Set PLAYWRIGHT_FROM
// to another package.json to use a copy installed elsewhere. Pages open one at a time: parallel browsers crash WSL.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { phone, regressions } from "./regressions.mjs";
import { resolve } from "node:path";

const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:8123/";
// Read from site.js: the items that wait below the fold and rise or light up when scrolled to.
const siteJs = readFileSync(new URL("../src/scripts/site.js", import.meta.url), "utf8");
const REVEAL = `${siteJs.match(/const hand = "(.+)";/)[1]}, ${siteJs.match(/const reveal = `\$\{hand\}, (.+)`;/)[1]}`;
const PAGES = ["", "how-i-work/", "experience/", "case-studies/", "case-studies/helpdesk/", "case-studies/it-service-desk/", "case-studies/support-take-off/", "case-studies/medhrix/", "case-studies/vivahspot/"];
const name = (path) => path || "home";
const problems = [];
const browser = await chromium.launch();

// Every page's problems, from listeners added before it loads: script errors, console errors, failed and outside requests.
function watch(page, label) {
  page.on("pageerror", (error) => problems.push(`${label}: ${error.message}`));
  page.on("console", (m) => m.type() === "error" && problems.push(`${label}: console error ${m.text().slice(0, 140)}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${label}: ${r.status()} ${r.url()}`));
  page.on("requestfailed", (r) => !/ERR_ABORTED/.test(r.failure()?.errorText) && problems.push(`${label}: request failed ${r.url()}`));
  page.on("request", (r) => /^https?:/.test(r.url()) && !r.url().startsWith(BASE) && problems.push(`${label}: outside request ${r.url()}`));
}

// What a visitor sees go wrong in the layout, measured in the page. body clips sideways overflow, so scrollWidth alone
// can't see text cut off at the right edge: look for anything that pokes past the screen too.
const layout = () => {
  const shown = (el) => el.getClientRects().length && el.checkVisibility({ visibilityProperty: true, opacityProperty: false });
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true; return false; };
  const tag = (el) => el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? `.${el.className.trim().split(/\s+/).join(".")}` : "");
  const offEdge = [...document.querySelectorAll("h1, h2, h3, p, li, a, button, img")]
    .filter((el) => shown(el) && !el.matches(".skip") && !clipped(el))
    .filter((el) => { const box = el.getBoundingClientRect(); return box.width && (box.right > innerWidth + 1 || box.left < -1); })
    .map(tag);
  const navItems = [...document.querySelectorAll("nav a, nav button")].filter(shown).map((el) => el.getBoundingClientRect());
  // A word split across two lines: its letters sit on more than one line. Hyphens and slashes may break a word on purpose.
  const split = [];
  for (const el of document.querySelectorAll("h1, h2, h3, nav a, button, .ask, .btn, .reach b, .hs-info b, .hs-steps span")) {
    if (!shown(el)) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) for (const m of node.data.matchAll(/[^\s\-\u2013\u2014/]+/g)) {
      const range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const tops = new Set([...range.getClientRects()].filter((r) => r.width).map((r) => Math.round(r.top / 4)));
      if (tops.size > 1) split.push(`"${m[0]}" in ${tag(el)}`);
    }
  }
  return {
    // screen.width, because a phone zooms out to fit a page that is too wide, and innerWidth grows with it.
    sideways: document.documentElement.scrollWidth - Math.min(innerWidth, screen.width),
    offEdge: [...new Set(offEdge)].slice(0, 4),
    // The theme button's hit area hangs past the bar on purpose, so look for items running into each other instead.
    navSpill: navItems.some((box, i) => i && box.left < navItems[i - 1].right - 1 && box.top < navItems[i - 1].bottom && box.bottom > navItems[i - 1].top),
    // One line: every item overlaps every other one top to bottom.
    navWrap: navItems.length > 1 && Math.min(...navItems.map((b) => b.bottom)) <= Math.max(...navItems.map((b) => b.top)),
    split: [...new Set(split)].slice(0, 4),
    broken: [...document.images].filter((img) => img.complete && !img.naturalWidth).length,
  };
};
function report(label, result) {
  if (result.sideways > 0) problems.push(`${label}: scrolls ${result.sideways}px sideways`);
  if (result.offEdge.length) problems.push(`${label}: past the screen's edge: ${result.offEdge.join(", ")}`);
  if (result.navSpill) problems.push(`${label}: nav items run into each other`);
  if (result.navWrap) problems.push(`${label}: the nav wraps onto two lines`);
  if (result.split.length) problems.push(`${label}: words broken across lines: ${result.split.join(", ")}`);
  if (result.broken) problems.push(`${label}: ${result.broken} broken images`);
}

for (const [width, height, touch] of [[320, 568, true], [360, 640, true], [390, 844, true], [800, 900, false], [1440, 900, false], [1920, 1080, false], [2560, 1440, false], [3840, 2160, false]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
  for (const path of [...PAGES, "404.html"]) {
    const page = await context.newPage();
    const label = `${name(path)} at ${width}`;
    watch(page, label);
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      // documentElement, not body: under the big-screen zoom body.scrollHeight is short of the real scroll.
      for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((done) => setTimeout(done, 60));
      }
      await new Promise((done) => setTimeout(done, 1200));
    });
    const hidden = await page.locator(REVEAL).evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    if (hidden) problems.push(`${label}: ${hidden} items never revealed`);
    // A renamed class would leave the reveal list matching nothing, and every reveal check passing vacuously.
    if (path === "" && !(await page.locator(REVEAL).count())) problems.push(`${label}: the reveal selector from site.js matches nothing`);
    report(label, await page.evaluate(layout));
    await page.close();
  }
  await context.close();

  // A fresh context on purpose: the section link bug only shows on an uncached first load. A page each, since a second
  // goto to the same page with another #section only scrolls, smoothly.
  const fresh = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
  for (const id of ["work", "about", "contact"]) {
    const page = await fresh.newPage();
    await page.goto(`${BASE}#${id}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    const spot = await page.evaluate((id) => ({ top: document.getElementById(id).getBoundingClientRect().top, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 }), id);
    if (spot.top < -2 || (spot.top > 120 && !spot.end)) problems.push(`link to /#${id} at ${width}: the section sat at ${Math.round(spot.top)}px`);
    await page.close();
  }
  await fresh.close();
}

// A phone with its font turned up: the page grows with it, stays inside the screen, the nav keeps one line and no word breaks.
// Two ways, because browsers differ: the browser's own font size setting (Page.setFontSizes), which also scales em media
// queries, and a root font size forced on the page, which leaves the media queries at their usual widths.
for (const [width, size, how] of [390, 320].flatMap((w) => [24, 28].flatMap((f) => [[w, f, "setting"], [w, f, "root"]]))) {
  const context = await browser.newContext({ ...phone, viewport: { width, height: 844 } });
  for (const path of PAGES) {
    const page = await context.newPage();
    if (how === "setting") await (await context.newCDPSession(page)).send("Page.setFontSizes", { fontSizes: { standard: size } });
    await page.goto(BASE + path, { waitUntil: "load" });
    if (how === "root") await page.addStyleTag({ content: `html { font-size: ${size}px }` });
    const root = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    if (root !== size) problems.push(`font ${size}px on ${name(path)}: the page's root font is ${root}px, so it ignores the ${how}`);
    report(`${name(path)} at ${width} with a ${size}px ${how === "root" ? "root font" : "font setting"}`, await page.evaluate(layout));
    await page.close();
  }
  await context.close();
}

// Old links from the first site: a ?project= link opens its case study, an unknown one the list.
{
  const page = await browser.newPage();
  for (const [from, to] of [["take-off", "/case-studies/support-take-off/"], ["constructor", "/case-studies/"]]) {
    await page.goto(`${BASE}case-studies/?project=${from}`, { waitUntil: "networkidle" });
    if (new URL(page.url()).pathname !== to || new URL(page.url()).search) problems.push(`old ?project=${from} link: landed on ${page.url()}, wanted ${to}`);
  }
  await page.close();
}

// The page must read fine with scripts off or site.js missing: nothing stays hidden, home's hero boxes show their fronts with
// every back's text in the page, and every contact link is there to press.
const blocked = await browser.newContext(phone);
await blocked.route(/\/site(\.[\w-]+)?\.js$/, (route) => route.abort().catch(() => {}));
const blockedWide = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await blockedWide.route(/\/site(\.[\w-]+)?\.js$/, (route) => route.abort().catch(() => {}));
for (const [label, context, paths] of [
  ["site.js blocked", blocked, PAGES],
  ["scripts off", await browser.newContext({ ...phone, javaScriptEnabled: false }), PAGES],
  ["site.js blocked at 1280", blockedWide, [""]],
  ["scripts off at 1280", await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false }), [""]],
]) {
  for (const path of paths) {
    const page = await context.newPage();
    const where = `${label} on ${name(path)}`;
    await page.goto(BASE + path, { waitUntil: "load" });
    const hidden = await page.locator(REVEAL).evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    if (hidden) problems.push(`${where}: ${hidden} items stayed hidden`);
    const contact = await page.locator('#contact a[href^="mailto:"]:visible, #contact a[href^="https://"]:visible').count();
    if (contact !== 4) problems.push(`${where}: ${contact} contact links show, wanted 4 (email, WhatsApp, LinkedIn, GitHub)`);
    if (path === "") {
      // The hero boxes show their fronts, and each back's text is in the page for search and screen readers. Hero.astro's
      // inline script, not site.js, makes them buttons, so only with scripts off are they plain.
      const boxes = await page.evaluate(() => ({
        fronts: [...document.querySelectorAll(".hs-act")].filter((el) => { const b = el.getBoundingClientRect(); return b.width > 100 && b.height > 40; }).length,
        backs: [...document.querySelectorAll(".hs-info")].filter((el) => el.textContent.trim().length > 10).length,
        screen: [...document.querySelectorAll(".hs img")].every((i) => i.complete && i.naturalWidth > 0),
        buttons: document.querySelectorAll('.hs-bx[role="button"]').length,
      }));
      const buttons = label.startsWith("scripts off") ? 0 : 4;
      if (boxes.fronts !== 4 || boxes.backs !== 4 || !boxes.screen) problems.push(`${where}: hero boxes ${JSON.stringify(boxes)}, wanted 4 fronts, 4 backs and the screen`);
      if (boxes.buttons !== buttons) problems.push(`${where}: ${boxes.buttons} hero boxes act as buttons, wanted ${buttons}`);
    }
    await page.close();
  }
  await context.close();
}

// Smart TVs from about 2021 run Chrome 79, which ignores gap in flex rows. Turn flex gap off as it would be there, with the
// .no-fgap margins on, and fail if any row's items that had space between them now touch.
const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } });
for (const width of [1280, 1920]) {
  await tv.setViewportSize({ width, height: 720 });
  for (const path of PAGES) {
    await tv.goto(BASE + path, { waitUntil: "load" });
    const touching = await tv.evaluate(() => {
      const flexRows = [...document.querySelectorAll("*")].filter((el) => getComputedStyle(el).display.includes("flex") && (parseFloat(getComputedStyle(el).columnGap) || 0) + (parseFloat(getComputedStyle(el).rowGap) || 0) > 0);
      const items = (row) => [...row.children].filter((item) => item.getBoundingClientRect().width && getComputedStyle(item).position !== "absolute");
      const before = flexRows.map((row) => items(row).map((item) => item.getBoundingClientRect()));
      document.documentElement.classList.add("no-fgap");
      flexRows.forEach((row) => { row.style.setProperty("gap", "0", "important"); });
      return flexRows.flatMap((row, i) => {
        const now = items(row).map((item) => item.getBoundingClientRect());
        const space = (boxes, j) => Math.max(boxes[j].left - boxes[j - 1].right, boxes[j].top - boxes[j - 1].bottom);
        const j = now.findIndex((_, j) => j > 0 && j < before[i].length && space(before[i], j) >= 4 && space(now, j) < space(before[i], j) / 2);
        return j > 0 ? [`.${[...row.classList].join(".") || row.tagName.toLowerCase()}`] : [];
      });
    });
    if (touching.length) problems.push(`no flex gap, ${name(path)} at ${width}: items touch in ${touching.join(", ")} (add a .no-fgap margin in styles.css)`);
  }
}
await tv.close();

// Inline scripts run only by their hash in the CSP (scripts/csp.mjs). The local server sends no headers, so add the built ones.
const served = (await fetch(BASE)).headers.get("content-security-policy");
const csp = served ?? readFileSync(new URL("../dist/_headers", import.meta.url), "utf8").match(/Content-Security-Policy: (.*)/)[1];
if (/script-src[^;]*'unsafe-inline'/.test(csp)) problems.push("CSP script-src still allows 'unsafe-inline': build with npm run build");
const withCsp = async (context) => {
  if (!served) await context.route((url) => url.href.startsWith(BASE), async (route) => {
    try {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": csp } });
    } catch {} // the page closed while this request was in flight
  });
};
// Home's hero boxes: each keeps its shape (4:1, 5:2 up to 600px) and turns on a click or tap, Enter and Space, without moving
// anything else on the page. Reduced motion, so turns are instant and the boxes don't turn on their own.
for (const [width, height, touch] of [[320, 700, true], [390, 844, true], [667, 375, true], [800, 1100, false], [1280, 800, false], [1920, 1080, false]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: "reduce" });
  const page = await context.newPage();
  const where = `hero boxes at ${width}`;
  await page.goto(BASE, { waitUntil: "load" });
  await page.locator(".hs").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const state = () => page.evaluate(() => ({
    layout: [document.documentElement.scrollHeight, scrollY, ...[...document.querySelectorAll(".hero h1, .hs-boxes, .hs-bx, main section")].flatMap((el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; })].map(Math.round).join(),
    sides: [...document.querySelectorAll(".hs-bx")].map((el) => (el.getAttribute("aria-pressed") === "true" ? 1 : 0)).join(""),
    shape: [...document.querySelectorAll(".hs-spin")].map((el) => el.offsetWidth / el.offsetHeight),
  }));
  const rest = await state();
  const ratio = width <= 600 ? 2.5 : 4;
  if (rest.shape.some((r) => Math.abs(r - ratio) > 0.05)) problems.push(`${where}: boxes are ${rest.shape.map((r) => r.toFixed(2))}, wanted ${ratio}:1`);
  const expect = async (sides, how) => {
    const now = await state();
    if (now.sides !== sides) problems.push(`${where}: ${how} left the backs showing ${now.sides}, wanted ${sides}`);
    if (now.layout !== rest.layout) problems.push(`${where}: ${how} moved the page`);
  };
  await expect("0000", "nothing yet");
  const box = page.locator(".hs-bx").nth(1);
  if (touch) await box.tap(); else await box.click();
  await expect("0100", "pressing box 2");
  // Focus without scrolling: on a short screen focus() scrolls the box into view, which isn't the key moving the page.
  await page.locator(".hs-bx").nth(2).evaluate((el) => el.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");
  await expect("0110", "Enter on box 3");
  await page.keyboard.press(" ");
  await expect("0100", "Space on it");
  await context.close();
}
// The boxes turn on their own while on screen, which runs past 5 s, so Pause must stop them (WCAG 2.2.2) and Play start them again.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, "hero boxes pause");
  await page.goto(BASE, { waitUntil: "load" });
  await page.mouse.move(1, 1);
  const turned = async () => { const sides = () => page.$$eval(".hs-bx", (els) => els.map((el) => el.style.getPropertyValue("--r")).join()); const before = await sides(); await page.waitForTimeout(4500); return before !== (await sides()); };
  if (!(await turned())) problems.push("hero boxes: none turned on its own in 4.5 s");
  const pause = page.locator(".hs .motion");
  await pause.click();
  if ((await pause.textContent()) !== "Play motion" || (await turned())) problems.push("hero boxes: Pause didn't stop them turning");
  await pause.click();
  await page.mouse.move(1, 1);
  if (!(await turned())) problems.push("hero boxes: Play didn't start them again");
  await page.close();
}
// Experience's role pictures and step dots loop too: on screen they play, and its Pause stops them.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, "experience pause");
  await page.goto(`${BASE}experience/`, { waitUntil: "load" });
  await page.locator(".hb").scrollIntoViewIfNeeded();
  const playing = () => page.$$eval(".hb, .flow-steps", (els) => els.map((el) => el.classList.contains("run")).join());
  await page.waitForFunction(() => document.querySelector(".hb").classList.contains("run"), null, { timeout: 2000 }).catch(() => {});
  const pause = page.locator(".hb + .motion");
  if (!(await pause.isVisible())) problems.push("experience: no Pause motion button under the boxes");
  else {
    await pause.click();
    if ((await pause.textContent()) !== "Play motion" || (await playing()).includes("true")) problems.push(`experience: Pause left the loops playing (${await playing()})`);
  }
  await page.close();
}

{
  const context = await browser.newContext({ ...phone, colorScheme: "light" });
  await withCsp(context);
  for (const path of [...PAGES, "404.html"]) {
    const page = await context.newPage();
    page.on("console", (message) => /Content Security Policy/.test(message.text()) && problems.push(`CSP on ${name(path)}: ${message.text().slice(0, 140)}`));
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.close();
  }
  // Night mode flips on a click and is still on after a reload, and after Back from another page.
  const page = await context.newPage();
  const theme = () => page.evaluate(() => [document.documentElement.dataset.theme, document.getElementById("theme").getAttribute("aria-checked")].join());
  await page.goto(BASE, { waitUntil: "load" });
  await page.click("#theme");
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark", null, { timeout: 2000 }).catch(() => {});
  if (await theme() !== "dark,true") problems.push(`night mode: the switch gave ${await theme()}`);
  await page.reload({ waitUntil: "load" });
  if (await theme() !== "dark,true") problems.push(`night mode: after a reload it was ${await theme()}`);
  await page.goto(`${BASE}how-i-work/`, { waitUntil: "load" });
  await page.click("#theme");
  await page.goBack({ waitUntil: "load" });
  if (await theme() !== "light,false") problems.push(`night mode: day chosen on another page, then Back, gave ${await theme()}`);
  // Headless Chrome never restores from the back/forward cache, so play the event a restored page gets.
  await page.evaluate(() => { localStorage.setItem("theme", "dark"); dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })); });
  if (await theme() !== "dark,true") problems.push(`night mode: a page restored by Back kept the old theme (${await theme()})`);
  await context.close();
}
// With nothing chosen, the page opens in day mode whatever the device's setting, and the switch says so.
for (const scheme of ["dark", "light"]) {
  const page = await browser.newPage({ ...phone, colorScheme: scheme });
  await page.goto(BASE, { waitUntil: "load" });
  const got = await page.evaluate(() => [document.documentElement.dataset.theme, document.getElementById("theme").getAttribute("aria-checked")].join());
  if (got !== "light,false") problems.push(`night mode: a device set to ${scheme} gave ${got}, not day`);
  await page.close();
}

// A refresh shows the page as it was left: items already on screen must not blank and rise in again.
{
  const page = await browser.newPage(phone);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => scrollTo({ top: document.querySelector("#work").offsetTop, behavior: "instant" }));
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(150);
  const blank = await page.locator(REVEAL).evaluateAll((els) => els.filter((el) => { const box = el.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight && getComputedStyle(el).opacity !== "1"; }).length);
  if (blank) problems.push(`reload: ${blank} items on screen blanked and rebuilt`);
  await page.close();
}

const html = await Promise.all(PAGES.map(async (path) => (await fetch(BASE + path)).text()));

// Chrome 79 (those TVs) rejects a whole script over one ?., ?? or ||=, has no .at(), and ignores ARIA properties such as
// el.ariaExpanded (use setAttribute), so no script may use them.
const newSyntax = /\?\.(?!\d)|\?\?|\|\|=|&&=|\.at\(|\.aria[A-Z]/;
const scripts = [["site.js", siteJs]];
html.forEach((page, i) => { for (const [, code] of page.matchAll(/<script(?![^>]*\b(?:src|type)=)[^>]*>([\s\S]*?)<\/script>/g)) scripts.push([`an inline script on ${name(PAGES[i])}`, code]); });
for (const [file, code] of scripts) if (newSyntax.test(code)) problems.push(`${file}: uses ?., ??, ||=, .at() or an ARIA property, which Chrome 79 can't run`);

// Every page in the sitemap must have a title of its own and point at itself.
const sitemap = await (await fetch(`${BASE}sitemap.xml`)).text();
PAGES.forEach((path, i) => {
  const address = `https://abhizbankar.com/${path}`;
  if (!sitemap.includes(`<loc>${address}</loc>`)) problems.push(`${address} is missing from sitemap.xml`);
  if (!html[i].includes(`<link rel="canonical" href="${address}">`)) problems.push(`${name(path)}: canonical link is wrong`);
});
if ((sitemap.match(/<loc>/g) ?? []).length !== PAGES.length) problems.push("sitemap.xml lists a page this check doesn't know");
// A new page must be added to PAGES here, and so to the sitemap and _redirects checks.
const dist = new URL("../dist/", import.meta.url);
if (existsSync(dist)) {
  const built = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith("index.html")).map((file) => file.replace(/index\.html$/, ""));
  for (const path of built) if (!PAGES.includes(path)) problems.push(`${name(path)} is built but missing from PAGES in scripts/check.mjs`);
}
if (new Set(html.map((page) => page.match(/<title>(.*?)<\/title>/)[1])).size !== PAGES.length) problems.push("two pages share a title");
html.forEach((page, i) => {
  const label = name(PAGES[i]);
  if (page.match(/<title>(.*?)<\/title>/)[1].length > 60) problems.push(`${label}: title is too long for search results`);
  const description = page.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (description.length < 70 || description.length > 155) problems.push(`${label}: description is ${description.length} characters`);
  const data = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!data.length) problems.push(`${label}: no structured data`);
  for (const [, json] of data) {
    try { JSON.parse(json); } catch { problems.push(`${label}: structured data doesn't parse`); }
  }
});
// Cloudflare sends an address without its trailing slash on with a 307 unless _redirects gives it a 301, which search engines
// treat as permanent. Old addresses (the service pages, the first site's case-studies.html) must 301 to a live page.
const redirects = await (await fetch(`${BASE}_redirects`)).text();
const rules = new Map(redirects.split("\n").filter((line) => line.trim() && !line.startsWith("#")).map((line) => line.trim().split(/\s+/)).map(([from, to, code]) => [from, `${to} ${code}`]));
const want = [
  ...PAGES.filter(Boolean).map((path) => [`/${path.slice(0, -1)}`, `/${path}`]),
  ...["/services", "/services/", ...["automation", "websites-and-apps", "ai-agents"].flatMap((s) => [`/services/${s}`, `/services/${s}/`])].map((from) => [from, "/how-i-work/"]),
  ["/case-studies.html", "/case-studies/"],
];
for (const [from, to] of want) if (rules.get(from) !== `${to} 301`) problems.push(`_redirects: ${from} should 301 to ${to}, not ${rules.get(from) ?? "nothing"}`);
for (const [from, rule] of rules) if (!PAGES.includes(rule.split(" ")[0].slice(1))) problems.push(`_redirects: ${from} goes to ${rule}, which isn't a page`);

// Home asks who is visiting, and "I'm hiring" opens Experience. The role cards there play once, again on a tap, and not after a refresh.
{
  const page = await browser.newPage(phone);
  const playing = (n) => page.locator(".titles > li").nth(n).evaluate((card) => document.getAnimations().some((a) => card.contains(a.effect.target)));
  await page.goto(BASE, { waitUntil: "load" });
  await page.click(".ways .alt");
  await page.waitForURL("**/experience/", { timeout: 5000 }).catch(() => problems.push(`home: "I'm hiring" went to ${page.url()}`));
  await page.locator(".titles > li").last().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector(".titles > li:last-child.again"), null, { timeout: 3000 }).catch(() => problems.push("experience: the last role card didn't play when it scrolled in"));
  await page.reload({ waitUntil: "load" });
  if (await playing(0)) problems.push("experience: the role cards played again after a refresh");
  await page.locator(".titles > li").first().click();
  if (!(await playing(0))) problems.push("experience: a tap didn't play the role card again");
  await page.close();
}

// Bugs pinned by their own tests (scripts/regressions.mjs).
await regressions(browser, BASE, problems);

await browser.close();
console.log(problems.join("\n") || "All checks passed.");
process.exitCode = problems.length ? 1 : 0;
