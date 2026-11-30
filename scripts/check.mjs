// Browser check for what can quietly break this site. Run `npm run build` and `npm run serve` first.
// playwright-core is a devDependency, so `npm ci` installs it (see docs/DEVELOPMENT.md). Set PLAYWRIGHT_FROM
// to another package.json to use a copy installed elsewhere.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { phone, regressions } from "./regressions.mjs";
import { resolve } from "node:path";

const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
const BASE = process.env.BASE ?? "http://127.0.0.1:8123/";
// Read from site.js, which reveals .build on phones and .card elsewhere, then this list.
const REVEAL = `.build, .card, ${readFileSync(new URL("../src/scripts/site.js", import.meta.url), "utf8").match(/const reveal = `\$\{hand\}, (.+)`;/)[1]}`;
const PAGES = ["", "services/automation/", "services/websites-and-apps/", "services/ai-agents/", "case-studies/", "case-studies/helpdesk/", "case-studies/it-service-desk/", "case-studies/support-take-off/", "case-studies/medhrix/", "case-studies/vivahspot/"];
const problems = [];
const browser = await chromium.launch();

for (const [width, height, touch] of [[320, 568, true], [360, 640, true], [390, 844, true], [800, 900, false], [1440, 900, false], [1920, 1080, false], [2560, 1440, false], [3840, 2160, false]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });

  for (const path of [...PAGES, "404.html"]) {
    const page = await context.newPage();
    const label = `${path || "home"} at ${width}`;
    page.on("pageerror", (error) => problems.push(`${label}: ${error.message}`));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${label}: ${r.status()} ${r.url()}`));
    page.on("request", (r) => /^https?:/.test(r.url()) && !r.url().startsWith(BASE) && problems.push(`${label}: outside request ${r.url()}`));
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      // documentElement, not body: under the big-screen zoom body.scrollHeight is half the real scroll.
      for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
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
      // Measured with the phone float off: off-centre folders sit lower on purpose while they slide. Keyed by the folder's row, since five folders wrap on desktop.
      buttons: [...document.querySelectorAll(".flap .case")].map((a) => { const part = a.closest(".job > *"); part.style.animation = "none"; const top = a.getBoundingClientRect().top; const row = Math.round(a.closest(".job").getBoundingClientRect().top); part.style.animation = ""; return [row, top]; }),
      headingClear: [...document.querySelectorAll(".papers img")].every((img) => {
        const heading = document.querySelector(".desk > h2");
        return !heading || img.getBoundingClientRect().top >= heading.getBoundingClientRect().bottom;
      }),
    }), REVEAL);
    // Between these sizes the folders stack in a column, so level buttons don't apply.
    const rows = Object.values(Object.groupBy(result.buttons, ([row]) => row)).map((r) => r.map(([, top]) => top));
    if ((touch || width > 1200) && rows.some((tops) => Math.max(...tops) - Math.min(...tops) > 1)) {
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
  // Play it again: with nothing moving, headless Chrome stops drawing frames and ignores the swipe tests below. Real phones draw on every touch.
  await page.locator(".tape-pause").click();
  if ((await page.locator(".tape-front .tape-track").evaluate((el) => getComputedStyle(el).animationPlayState)) !== "running") {
    problems.push(`tape at ${width}: the play button didn't start it again`);
  }
  const sliders = await page.locator(".build, .who").evaluateAll((els) => els.map((el) => getComputedStyle(el).overflowX === "auto" && el.scrollWidth > el.clientWidth));
  if (sliders.some((slides) => slides !== touch)) problems.push(`sliders at ${width}: expected ${touch ? "all to slide" : "none to slide"}`);
  if (await page.locator(".who > .stop:visible").count()) problems.push(`who it's for at ${width}: slider markers show as empty cards`);
  if (touch) {
    const size = await page.locator(".card").nth(1).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    if (size < 0.98) problems.push(`fan at ${width}: an animation froze the card's tilt into its transform`);
    const cdp = await page.context().newCDPSession(page);
    for (const track of [".build", ".who"]) {
      await page.locator(track).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(1500);  // let the reveal finish
      const box = await page.locator(track).boundingBox();
      const y = Math.min(box.y + box.height / 2, height - 40);
      const touch = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
      const start = Math.min(300, box.x + box.width - 10);  // For you sits inside the margins, so start on the slider itself
      await touch("touchStart", start);
      for (let x = start - 26; x >= start - 156; x -= 26) {
        await touch("touchMove", x);
        await page.waitForTimeout(12);
      }
      await touch("touchEnd");
      // Measure once the slider stops gliding: a fixed wait read a slow runner mid-glide.
      await page.locator(track).evaluate((el) => new Promise((done) => {
        let last = -1, still = 0;
        const quit = setTimeout(done, 3000);
        const look = () => { still = el.scrollLeft === last ? still + 1 : 0; last = el.scrollLeft; if (still >= 10) { clearTimeout(quit); done(); } else requestAnimationFrame(look); };
        setTimeout(look, 300);
      }));
      const moved = await page.locator(track).evaluate((el) => Math.abs(el.scrollLeft - el.querySelectorAll(".stop")[1].offsetLeft));
      if (moved > 2) problems.push(`${track} at ${width}: one flick did not move exactly one card`);
    }
    await cdp.detach();
    for (const pager of [".deck-tabs", ".who + .pip-row"]) {
      await page.locator(`${pager} button`).last().tap();
      await page.waitForTimeout(1200);
      if (!(await page.locator(`${pager} button`).last().getAttribute("aria-current") === "true")) problems.push(`${pager} at ${width}: last tab didn't move the slider`);
    }
  }
  await page.goto(`${BASE}case-studies/helpdesk/`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.locator(".picks button").last().click();
  await page.waitForTimeout(400);
  const screen = await page.locator(".viewer figure.on img").evaluate((img) => ({ done: img.complete && img.naturalWidth > 0, count: document.querySelectorAll(".viewer figure.on").length }));
  if (!screen.done || screen.count !== 1) problems.push(`screen viewer at ${width}: the picked screen didn't show`);
  await page.goto(`${BASE}case-studies/?project=take-off`, { waitUntil: "networkidle" });
  if (!page.url().endsWith("/case-studies/support-take-off/")) problems.push(`old case study link at ${width}: landed on ${page.url()}`);
  if (touch) {
    // Each short phone form: every tab reaches its card, and every fold starts shut and opens.
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: "networkidle" });
      for (const pager of await page.locator(".pager").all()) {
        if (!(await pager.evaluate((el) => document.querySelector(el.dataset.track).matches(".tasks")))) continue;
        const last = pager.locator("button").last();
        await last.scrollIntoViewIfNeeded();
        await page.waitForTimeout(900);  // let the reveal finish
        await last.tap();
        await page.waitForTimeout(1800);
        const seen = await pager.evaluate((el) => {
          const track = document.querySelector(el.dataset.track);
          const box = track.getBoundingClientRect();
          const end = [...track.children].filter((item) => !item.classList.contains("stop")).at(-1).getBoundingClientRect();
          return end.left >= box.left - 2 && end.right <= box.right + 2;
        });
        if (!seen) problems.push(`${path || "home"} at ${width}: the last tab of ${await pager.getAttribute("data-track")} didn't show its card`);
      }
      const tiny = await page.locator(".sheet figure:not(.photo) img").evaluateAll((imgs) => imgs.filter((img) => img.getBoundingClientRect().width < 180).length);
      if (tiny) problems.push(`${path || "home"} at ${width}: ${tiny} screens shrank too small to read`);
      const unmatched = await page.locator(".tasks").evaluateAll((lists) => lists.filter(() => !document.querySelector('.pager[data-track=".tasks"]')).length);
      if (unmatched) problems.push(`${path || "home"} at ${width}: ${unmatched} sliders have no tabs`);
      for (const fold of await page.locator("details.fold").all()) {
        if (await fold.evaluate((el) => el.open)) problems.push(`${path} at ${width}: a fold starts open`);
        await fold.locator(":scope > summary").tap();
        if (!(await fold.evaluate((el) => el.open))) problems.push(`${path} at ${width}: a fold didn't open`);
        await fold.locator(":scope > summary").tap();
      }
      // A phone turned sideways passes 560px, where a shut fold would have no way to open.
      await page.setViewportSize({ width: height, height: width });
      await page.waitForTimeout(100);
      if (await page.locator("details.fold:not([open])").count()) problems.push(`${path} at ${width}: folds stay shut when the phone turns sideways`);
      await page.setViewportSize({ width, height });
    }
  }
  await fresh.close();
}

// The page must read fine with scripts off or site.js missing, so nothing may stay hidden.
const blocked = await browser.newContext(phone);
await blocked.route(/\/site(\.[\w-]+)?\.js$/, (route) => route.abort());
for (const [label, context] of [["site.js blocked", blocked], ["scripts off", await browser.newContext({ ...phone, javaScriptEnabled: false })]]) {
  for (const path of PAGES) {
    const page = await context.newPage();
    await page.goto(BASE + path, { waitUntil: "load" });
    if (label === "scripts off" && await page.locator(".sm:visible:has(form)").count()) problems.push(`${label} on ${path}: a tool shows with nothing to run it`);
    if (label === "scripts off" && (await page.locator(".links a:visible").count()) !== 4) problems.push(`${label} on ${path}: the top bar should keep its four links when there is no menu`);
    if (label === "scripts off" && await page.locator("details.fold:not([open])").count()) problems.push(`${label} on ${path}: a fold is shut with nothing to open it`);
    const hidden = await page.locator(REVEAL).evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    if (hidden) problems.push(`${label} on ${path || "home"}: ${hidden} items stayed hidden`);
    await page.close();
  }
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
      flexRows.forEach((row) => row.style.setProperty("gap", "0", "important"));
      return flexRows.flatMap((row, i) => {
        const now = items(row).map((item) => item.getBoundingClientRect());
        const space = (boxes, j) => Math.max(boxes[j].left - boxes[j - 1].right, boxes[j].top - boxes[j - 1].bottom);
        const j = now.findIndex((box, j) => j > 0 && j < before[i].length && space(before[i], j) >= 4 && space(now, j) < space(before[i], j) / 2);
        return j > 0 ? [`.${[...row.classList].join(".") || row.tagName.toLowerCase()}`] : [];
      });
    });
    if (touching.length) problems.push(`no flex gap, ${path || "home"} at ${width}: items touch in ${touching.join(", ")} (add a .no-fgap margin in styles.css)`);
  }
}
await tv.close();
// Those TVs have no popovers either (Chrome 114), so Services once jumped to home instead of opening its slip.
{
  // Reduced motion drops the :popover-open fade rules, which Chrome 79 ignores but this Chrome would apply to the class-opened slip.
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
  await context.addInitScript(() => { for (const key of ["popover", "showPopover", "hidePopover", "togglePopover"]) delete HTMLElement.prototype[key]; });
  // This Chrome still acts on the popover attributes in the HTML, which Chrome 79 ignores, so serve the pages without them.
  await context.route(`${BASE}**`, async (route) => {
    try {
      const response = await route.fetch();
      if (!(response.headers()["content-type"] ?? "").includes("html")) return await route.fulfill({ response });
      await route.fulfill({ response, body: (await response.text()).replace(/ popover(target="slip")?(?=[ >])/g, "") });
    } catch {
      await route.continue().catch(() => {});  // a page already closed can't take either; otherwise let the request through unchanged
    }
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`no popovers: ${error.message}`));
  await page.goto(`${BASE}case-studies/`, { waitUntil: "load" });
  const open = () => page.evaluate(() => {
    const link = document.querySelector(".slip a").getBoundingClientRect();
    return document.elementFromPoint(link.left + link.width / 2, link.top + link.height / 2)?.closest(".slip") !== null;
  });
  if (!(await page.locator(".links .svc-btn").isVisible())) problems.push("no popovers: the Services pill should show");
  else {
    await page.click(".links .svc-btn");
    if (!(await open()) || (await page.locator(".links .svc-btn").getAttribute("aria-expanded")) !== "true") problems.push("no popovers: Services should open its slip on top of the page");
    const [pill, slip] = await Promise.all([".links .svc-btn", ".slip"].map((s) => page.locator(s).boundingBox()));
    if (slip.x > pill.x || slip.x + slip.width < pill.x + pill.width) problems.push("no popovers: the slip should open under the pill");
    await page.mouse.click(640, 600);
    if (await page.locator(".slip").isVisible()) problems.push("no popovers: a click outside should close the slip");
    await page.click(".links .svc-btn");
    await page.keyboard.press("Escape");
    if (await page.locator(".slip").isVisible()) problems.push("no popovers: Escape should close the slip");
    if (!page.url().endsWith("case-studies/")) problems.push(`no popovers: Services left the page for ${page.url()}`);
  }
  await context.close();
}

// Inline scripts run only by their hash in the CSP (scripts/csp.mjs). The local server sends no headers, so add the built ones.
const served = (await fetch(BASE)).headers.get("content-security-policy");
const csp = served ?? readFileSync(new URL("../dist/_headers", import.meta.url), "utf8").match(/Content-Security-Policy: (.*)/)[1];
if (/script-src[^;]*'unsafe-inline'/.test(csp)) problems.push("CSP script-src still allows 'unsafe-inline': build with npm run build");
{
  const context = await browser.newContext({ ...phone, colorScheme: "light" });
  if (!served) await context.route((url) => url.href.startsWith(BASE), async (route) => {
    try {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": csp } });
    } catch {} // the page closed while this request was in flight
  });
  for (const path of [...PAGES, "404.html"]) {
    const page = await context.newPage();
    page.on("console", (message) => /Content Security Policy/.test(message.text()) && problems.push(`CSP on ${path || "home"}: ${message.text().slice(0, 140)}`));
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.close();
  }
  // Night mode flips on a click and is still on after a reload.
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: "load" });
  await page.click("#theme");
  // The switch runs inside a view transition, so the theme changes a frame or two after the click.
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark", null, { timeout: 2000 }).catch(() => {});
  const theme = () => page.evaluate(() => [document.documentElement.dataset.theme, document.getElementById("theme").getAttribute("aria-checked")].join());
  if (await theme() !== "dark,true") problems.push(`night mode: the switch gave ${await theme()}`);
  await page.reload({ waitUntil: "load" });
  if (await theme() !== "dark,true") problems.push(`night mode: after a reload it was ${await theme()}`);
  await context.close();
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

// A product screen opens full screen on a tap, on the same page, and closes again.
{
  const page = await browser.newPage(phone);
  page.on("pageerror", (error) => problems.push(`screen viewer: ${error.message}`));
  await page.goto(`${BASE}services/automation/`, { waitUntil: "networkidle" });
  await page.locator(".sheet .zoom").first().click();
  if (!(await page.locator("dialog.big[open] img").isVisible()) || !page.url().endsWith("/automation/")) problems.push("screen viewer: tapping a screen should open it full screen");
  await page.locator("dialog.big button").click();
  if (await page.locator("dialog.big[open]").count()) problems.push("screen viewer: the close button should close it");
  await page.close();
}

// Phones and tablets get the hamburger menu, and from 768px the top bar keeps its links.
{
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`menu: ${error.message}`));
  await page.goto(`${BASE}services/automation/`, { waitUntil: "networkidle" });
  const menu = page.locator("#menu");
  const burger = page.locator(".burger");
  const focused = () => page.evaluate(() => document.activeElement?.matches(".burger") ? "burger" : document.activeElement?.closest("#menu") ? "menu" : document.activeElement?.tagName);
  if (await page.locator(".links a:visible").count()) problems.push("menu: phones should show the hamburger, not the top bar links");
  await burger.click();
  if (!(await menu.evaluate((m) => m.open)) || (await burger.getAttribute("aria-expanded")) !== "true") problems.push("menu: the hamburger should open it and say so");
  if (await focused() !== "menu") problems.push(`menu: focus should move into it, not stay on ${await focused()}`);
  if (await page.evaluate(() => getComputedStyle(document.documentElement).overflow) !== "hidden") problems.push("menu: the page behind should not scroll while it is open");
  // On a service page Services opens itself and marks the service.
  if ((await page.locator(".m-svc").getAttribute("aria-expanded")) !== "true" || !(await page.locator(".m-svc[aria-current]").count())) problems.push("menu: on a service page Services should be open and marked");
  if ((await page.locator('.m-svcs a[aria-current="page"]').textContent())?.startsWith("Automation") !== true) problems.push("menu: the Automation page should mark Automation");
  await page.click(".m-svc");
  await page.waitForTimeout(300);
  if ((await page.locator(".m-svc").getAttribute("aria-expanded")) !== "false" || await page.locator(".m-svcs a:visible").count()) problems.push("menu: Services should fold shut on a tap");
  await page.click(".m-svc");
  await page.waitForTimeout(300);
  if ((await page.locator(".m-svcs a:visible").count()) !== 3) problems.push("menu: Services should open the three service pages");
  // Tab from the last item (the sticker) comes back to the first, and Shift+Tab from the first goes to the last.
  await page.locator(".mm").focus();
  await page.keyboard.press("Tab");
  if (!(await page.locator(".menu-x").evaluate((x) => x === document.activeElement))) problems.push("menu: Tab from the sticker should wrap to the close button");
  await page.keyboard.press("Shift+Tab");
  if (!(await page.locator(".mm").evaluate((x) => x === document.activeElement))) problems.push("menu: Shift+Tab from the close button should wrap to the sticker");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  if (await menu.evaluate((m) => m.open) || (await burger.getAttribute("aria-expanded")) !== "false") problems.push("menu: Esc should close it");
  if (await focused() !== "burger") problems.push(`menu: focus should return to the hamburger, not ${await focused()}`);
  await burger.click();
  await page.click(".menu-x");
  if (await menu.evaluate((m) => m.open)) problems.push("menu: the X should close it");
  // A link closes the menu and goes there.
  await burger.click();
  await page.click('#menu a[href="/#about"]');
  await page.waitForURL(/\/#about$/).catch(() => problems.push(`menu: About should open home at About, not ${page.url()}`));
  // Home marks only the top of home. A section with no link keeps the link above it marked; a #section link scrolls there.
  await page.goto(BASE, { waitUntil: "networkidle" });
  const marked = () => page.locator(".menu-list > [aria-current]").allTextContents();
  if ((await marked()).join() !== "Home") problems.push(`menu: at the top of home it marked ${await marked()}, not Home`);
  await burger.click();
  await page.click('#menu a[href="#work"]');
  await page.waitForTimeout(1200);
  if (await menu.evaluate((m) => m.open)) problems.push("menu: a link should close it");
  const workTop = await page.evaluate(() => Math.round(document.getElementById("work").getBoundingClientRect().top));
  if (Math.abs(workTop) > 120) problems.push(`menu: Work should scroll to the projects, which sat at ${workTop}px`);
  await page.evaluate(() => scrollTo({ top: document.querySelector(".sheet.sp").getBoundingClientRect().top + scrollY - innerHeight * 0.3, behavior: "instant" }));
  await page.waitForTimeout(300);
  if ((await marked()).join() !== "Work") problems.push(`menu: on the section after Work it marked ${await marked()}, not Work`);
  // The strips sit one even gap apart, open or shut. The sticker sits whole under the links, goes when there is no room, and a
  // tap shows a different one. When it goes, Tab skips it.
  for (const [width, height, want] of [[320, 568, "fits"], [390, 844, "shows"], [740, 360, "fits"]]) {
    await page.setViewportSize({ width, height });
    await page.goto(BASE, { waitUntil: "load" });
    for (const services of [false, true]) {
      await burger.click();
      if (services) await page.click(".m-svc");
      await page.waitForTimeout(400);
      const where = `menu at ${width}x${height}${services ? " with Services open" : ""}`;
      const gaps = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll(".menu-list > a, .m-svc, .m-svcs a")].filter((el) => el.checkVisibility({ visibilityProperty: true })).map((el) => el.getBoundingClientRect()).sort((a, b) => a.top - b.top);
        return boxes.slice(1).map((box, i) => Math.round(box.top - boxes[i].bottom));
      });
      if (gaps.length !== (services ? 7 : 4) || Math.max(...gaps) - Math.min(...gaps) > 1) problems.push(`${where}: the strips should sit one even gap apart, not ${gaps.join(", ")}px`);
      const art = await page.evaluate(() => {
        const box = document.querySelector(".mm").getBoundingClientRect();
        return { shown: !!document.querySelector(".mm").getClientRects().length, top: box.top, bottom: box.bottom, list: document.querySelector(".menu-list").getBoundingClientRect().bottom };
      });
      if (art.shown && (art.top < art.list || art.bottom > height)) problems.push(`${where}: the sticker should sit whole under the links (top ${Math.round(art.top)}, links end ${Math.round(art.list)}, bottom ${Math.round(art.bottom)})`);
      if (want === "shows" && !services && !art.shown) problems.push(`${where}: the sticker should show`);
      if (art.shown) {
        const before = await page.locator(".mm-one:not([hidden])").innerHTML();
        await page.click(".mm");
        if (await page.locator(".mm-one:not([hidden])").count() !== 1 || await page.locator(".mm-one:not([hidden])").innerHTML() === before) problems.push(`${where}: a tap on the sticker should show one different sticker`);
      } else {
        await page.locator(".m-contact").focus();
        await page.keyboard.press("Tab");
        if (!(await page.locator(".menu-x").evaluate((x) => x === document.activeElement))) problems.push(`${where}: with the sticker gone, Tab from Contact should wrap to the close button`);
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
    }
  }
  await context.close();
}
{
  const page = await browser.newPage({ viewport: { width: 768, height: 900 } });
  page.on("pageerror", (error) => problems.push(`top bar: ${error.message}`));
  await page.goto(`${BASE}services/automation/`, { waitUntil: "networkidle" });
  if (await page.locator(".burger").isVisible()) problems.push("top bar: the hamburger should not show from 768px up");
  if ((await page.locator(".links a:visible").count()) !== 3) problems.push("top bar: tablets and desktop should keep their three links");
  await page.click(".links .svc-btn");
  if ((await page.locator(".slip a:visible").count()) !== 3) problems.push("top bar: Services should open the three service pages");
  if ((await page.locator(".links .svc-btn").getAttribute("aria-expanded")) !== "true") problems.push("top bar: Services should tell screen readers it is open");
  if (await page.locator(".slip-cards").evaluate((cards) => cards.scrollWidth > cards.clientWidth || cards.scrollHeight > cards.clientHeight)) problems.push("top bar: the Services cards should fit without a scrollbar");
  const [pill, slip] = await Promise.all([".links .svc-btn", ".slip"].map((s) => page.locator(s).boundingBox()));
  if (slip.x > pill.x || slip.x + slip.width < pill.x + pill.width) problems.push("top bar: the Services slip should open under the pill");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);
  const [pill2, slip2] = await Promise.all([".links .svc-btn", ".slip"].map((s) => page.locator(s).boundingBox()));
  if (slip2.x > pill2.x || slip2.x + slip2.width < pill2.x + pill2.width) problems.push("top bar: the open slip should follow the pill when the window is resized");
  // A second press fades it out where it is; it once jumped to the right as it faded.
  await page.click(".links .svc-btn");
  const fading = await page.evaluate(() => new Promise(requestAnimationFrame).then(() => document.getElementById("slip").getBoundingClientRect().x));
  if (Math.abs(fading - slip2.x) > 1) problems.push(`top bar: the slip moved from ${Math.round(slip2.x)} to ${Math.round(fading)}px as it closed`);
  await page.close();
}

// The project slider follows a held thumb, lands on a folder, and a vertical swipe on the folders moves the page.
{
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  const touch = await context.newCDPSession(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.locator(".swipe-bar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const box = await page.locator(".swipe-bar").boundingBox();
  const at = (x) => [{ x, y: box.y + 1, id: 1 }];
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(box.x + 5) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(box.x + box.width / 2) });
  await page.waitForTimeout(100);
  const held = await page.evaluate(() => { const j = document.querySelector(".jobs"); return j.scrollLeft / (j.scrollWidth - j.clientWidth); });
  if (held < 0.4 || held > 0.6) problems.push(`project slider: dragging halfway moved it to ${held.toFixed(2)}`);
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(box.x + box.width * 0.9) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(900);
  if ((await page.locator(".swipe-bar").getAttribute("data-at")) !== "4") problems.push("project slider: letting go near the end should land on the last folder");
  const jobs = await page.locator(".jobs").boundingBox();
  const y = Math.min(jobs.y + jobs.height - 30, 800);  // start the swipe on the folders, inside the screen
  const before = await page.evaluate(() => scrollY);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y, id: 1 }] });
  for (let i = 1; i <= 16; i++) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y: y - i * 12, id: 1 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(400);
  if (y < jobs.y || (await page.evaluate(() => scrollY)) - before < 50) problems.push("project folders: a vertical swipe should move the page");
  await context.close();
}

// The tools must give the right answers, and the real cases must switch.
{
  const page = await browser.newPage();
  await page.goto(`${BASE}services/automation/`);
  await page.fill("#times", "10");
  await page.fill("#mins", "60");
  await page.fill("#people", "3");
  if ((await page.textContent("#r-year")) !== "360 hours") problems.push("calculator: 10 x 60 min x 3 people should be 360 hours a year");
  await page.press("#times", "Enter");
  await page.waitForTimeout(200);
  if (new URL(page.url()).search || (await page.inputValue("#times")) !== "10") problems.push("calculator: pressing Enter reloaded the page");
  await page.fill("#times", "-5");
  if ((await page.textContent("#r-year")) !== "0 hours") problems.push("calculator: a negative number should give 0 hours");
  // The biggest numbers the fields allow, on the narrowest phone: the total must stay on the receipt, and typing past a max counts as the max.
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [id, value] of [["#times", "99999"], ["#mins", "1440"], ["#people", "1000"]]) await page.fill(id, value);
  if ((await page.textContent("#r-year")) !== "2,88,00,00,000 hours") problems.push("calculator: values past a field's max should count as the max");
  const spill = await page.evaluate(() => { const box = document.querySelector(".receipt").getBoundingClientRect(); return [...document.querySelectorAll(".receipt dl, .receipt .total *")].some((el) => el.getBoundingClientRect().right > box.right + 1); });
  if (spill) problems.push("calculator: the biggest total spills off the receipt on a 320px phone");
  // Each service page's real cases: every button shows its own case and only that one, with a source or case study link.
  for (const path of ["services/ai-agents/", "services/automation/", "services/websites-and-apps/"]) {
    await page.goto(BASE + path);
    const buttons = page.locator("#real label");
    const count = await buttons.count();
    if (count < 2) problems.push(`${path} real cases: expected at least two cases, found ${count}`);
    for (let i = 0; i < count; i++) {
      await buttons.nth(i).click();
      const shown = await page.$$eval("#real .real-case", (cases) => cases.map((c) => getComputedStyle(c).display !== "none"));
      if (shown.filter(Boolean).length !== 1 || !shown[i]) problems.push(`${path} real cases: button ${i + 1} should show case ${i + 1} only`);
      if (!(await page.locator("#real .real-case").nth(i).locator(".src a[href]").count())) problems.push(`${path} real cases: case ${i + 1} has no source link`);
    }
  }
  await page.goto(`${BASE}case-studies/?project=constructor`, { waitUntil: "networkidle" });
  if (!page.url().endsWith("/case-studies/")) problems.push(`old case study link with an unknown project: landed on ${page.url()}`);
  await page.close();
}

const html = await Promise.all(PAGES.map(async (path) => (await fetch(BASE + path)).text()));

// Chrome 79 (those TVs) rejects a whole script over one ?., ?? or ||=, has no .at(), and ignores ARIA properties such as
// el.ariaExpanded (use setAttribute), so no script may use them.
const newSyntax = /\?\.(?!\d)|\?\?|\|\|=|&&=|\.at\(|\.aria[A-Z]/;
const scripts = ["site.js", "tape.js"].map((file) => [file, readFileSync(new URL(`../src/scripts/${file}`, import.meta.url), "utf8")]);
html.forEach((page, i) => [...page.matchAll(/<script(?![^>]*\b(?:src|type)=)[^>]*>([\s\S]*?)<\/script>/g)].forEach(([, code]) => scripts.push([`an inline script on ${PAGES[i] || "home"}`, code])));
for (const [name, code] of scripts) if (newSyntax.test(code)) problems.push(`${name}: uses ?., ??, ||=, .at() or an ARIA property, which Chrome 79 can't run`);

// Every page in the sitemap must have a title of its own and point at itself.
const sitemap = await (await fetch(`${BASE}sitemap.xml`)).text();
PAGES.forEach((path, i) => {
  const address = `https://abhizbankar.com/${path}`;
  if (!sitemap.includes(`<loc>${address}</loc>`)) problems.push(`${address} is missing from sitemap.xml`);
  if (!html[i].includes(`<link rel="canonical" href="${address}">`)) problems.push(`${path || "home"}: canonical link is wrong`);
});
if ((sitemap.match(/<loc>/g) ?? []).length !== PAGES.length) problems.push("sitemap.xml lists a page this check doesn't know");
// A new page must be added to PAGES here, and so to the sitemap and _redirects checks.
const dist = new URL("../dist/", import.meta.url);
if (existsSync(dist)) {
  const built = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith("index.html")).map((file) => file.replace(/index\.html$/, ""));
  for (const path of built) if (!PAGES.includes(path)) problems.push(`${path || "home"} is built but missing from PAGES in scripts/check.mjs`);
}
if (new Set(html.map((page) => page.match(/<title>(.*?)<\/title>/)[1])).size !== PAGES.length) problems.push("two pages share a title");
html.forEach((page, i) => {
  const name = PAGES[i] || "home";
  if (page.match(/<title>(.*?)<\/title>/)[1].length > 60) problems.push(`${name}: title is too long for search results`);
  const description = page.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (description.length < 70 || description.length > 160) problems.push(`${name}: description is ${description.length} characters`);
  const data = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!data.length) problems.push(`${name}: no structured data`);
  for (const [, json] of data) {
    try { JSON.parse(json); } catch { problems.push(`${name}: structured data doesn't parse`); }
  }
});
// Cloudflare sends an address without its trailing slash on with a 307 unless _redirects gives it a 301, which search engines treat as permanent.
const redirects = await (await fetch(BASE + "_redirects")).text();
for (const path of PAGES.filter(Boolean)) {
  if (!redirects.includes(`/${path.slice(0, -1)} /${path} 301\n`)) problems.push(`${path}: no 301 for the address without a slash in public/_redirects`);
}

// Bugs pinned by their own tests (scripts/regressions.mjs).
await regressions(browser, BASE, problems);

await browser.close();
console.log(problems.join("\n") || "All checks passed.");
process.exitCode = problems.length ? 1 : 0;
