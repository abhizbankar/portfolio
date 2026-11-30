// Bugs found by the 2026-11-06 functionality audit, each pinned by a test that failed before its fix.
// scripts/check.mjs runs these with the rest. Run them alone with `node scripts/regressions.mjs` (build and serve first).
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { projects } from "../src/projects.js";

// check.mjs uses the same phone.
export const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

export async function regressions(browser, BASE, problems) {

  // Back to the phone home page lands where you left. Chrome restored from an element near the top of the screen,
  // and the tilted, animated cards there put it about 1,500px too high.
  {
    const page = await browser.newPage(phone);
    for (const y of [3100, 4000]) {
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.evaluate((y) => scrollTo(0, y), y);
      await page.waitForTimeout(400);
      const left = await page.evaluate(() => Math.round(scrollY));
      await page.goto(`${BASE}services/automation/`, { waitUntil: "load" });
      await page.goBack({ waitUntil: "load" });
      await page.waitForTimeout(1000);
      const back = await page.evaluate(() => Math.round(scrollY));
      if (Math.abs(back - left) > 40) problems.push(`phone home: Back from ${left}px landed at ${back}px`);
    }
    await page.close();
  }

  // A first visit to home never flashes the hero: the text is there from the first frame and stays, and the
  // decorative pieces are hidden from the first frame until they pop in. GSAP ran after the first paint, so
  // everything showed, vanished, then faded in.
  for (const [label, size] of [["phone", phone], ["desktop", { viewport: { width: 1280, height: 800 } }]]) {
    const context = await browser.newContext(size);
    await context.addInitScript(() => {
      window.__frames = [];
      const look = () => {
        const opacity = (el) => (el ? +getComputedStyle(el).opacity : null);
        const text = opacity(document.querySelector(".hero-copy h1"));
        if (text !== null) window.__frames.push([text, opacity(document.querySelector(".piece:not(.p-main)")), opacity(document.querySelector(".disc"))]);
        if (window.__frames.length < 120) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const frames = await page.evaluate(() => window.__frames);
    if (!frames.length) { problems.push(`hero on ${label}: no frames were recorded, so the hero could not be checked`); await context.close(); continue; }
    const [first, last] = [frames[0], frames.at(-1)];
    if (frames.some(([text]) => text < 1)) problems.push(`hero on ${label}: the heading faded (lowest opacity ${Math.min(...frames.map(([t]) => t))})`);
    if ((first[1] > 0 || first[2] > 0)) problems.push(`hero on ${label}: the pieces showed on the first frame (piece ${first[1]}, disc ${first[2]}) before popping in`);
    if (last[1] < 1 || last[2] < 1) problems.push(`hero on ${label}: the pieces ended hidden (piece ${last[1]}, disc ${last[2]})`);
    await context.close();
  }

  // If site.js fails, the hero's CSS fallback still shows the disc and the small cards after 3 s.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    // A late route call can throw once the page is closed; that must not kill the whole check.
    await context.route(/\/site(\.[\w-]+)?\.js$/, (route) => route.abort().catch(() => {}));
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(3500);
    const shown = await page.evaluate(() => [".disc", ".piece:not(.p-main)"].map((sel) => { const el = document.querySelector(sel); return el ? +getComputedStyle(el).opacity : null; }));
    if (shown.some((o) => o !== 1)) problems.push(`hero with site.js blocked: after 3.5 s the disc and pieces had opacity ${shown.join(" and ")}, wanted 1`);
    await context.close();
  }

  // The About trail draws itself on scroll in CSS. Astro's minifier once folded a timeline into the shorthand, which browsers drop.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE, { waitUntil: "load" });
    const run = await page.locator(".trail-line").evaluate((el) => { const s = getComputedStyle(el); return `${s.animationName} ${s.animationTimeline}`; });
    if (run !== "draw --trail") problems.push(`trail: the line's animation is "${run}", wanted "draw --trail"`);
    await page.close();
  }

  // His LinkedIn is linkedin.com/in/abhinav-bankar everywhere: each page's Contact link, and home's structured data. abhizbankar is only his GitHub.
  {
    const want = "https://linkedin.com/in/abhinav-bankar";
    const page = await browser.newPage();
    for (const path of ["", "services/automation/", "services/websites-and-apps/", "services/ai-agents/", "case-studies/", "case-studies/helpdesk/", "case-studies/it-service-desk/", "case-studies/support-take-off/"]) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const html = await page.content();
      if (html.includes("linkedin.com/in/abhizbankar")) problems.push(`/${path}: contains the wrong LinkedIn address linkedin.com/in/abhizbankar`);
      const links = await page.$$eval("a[href*='linkedin.com']", (as) => as.map((a) => a.href));
      if (!links.length || links.some((href) => href !== want)) problems.push(`/${path}: LinkedIn links are [${links.join(", ")}], wanted only ${want}`);
      if (path === "") {
        const same = await page.$$eval("script[type='application/ld+json']", (els) => els.flatMap((el) => { try { return [JSON.parse(el.textContent).sameAs].flat().filter(Boolean); } catch { return []; } }));
        if (!same.includes(want)) problems.push(`home: structured data sameAs is [${same.join(", ")}], wanted it to include ${want}`);
      }
    }
    await page.close();
  }

  // The cost calculator says "1 hour" and "1 day", not "1 hours" and "1 days"; every other number, 0 too, stays plural.
  {
    const page = await browser.newPage();
    await page.goto(`${BASE}services/automation/`, { waitUntil: "load" });
    const read = async (times, mins, people) => {
      await page.fill("#times", String(times));
      await page.fill("#mins", String(mins));
      await page.fill("#people", String(people));
      return page.evaluate(() => ["r-month", "r-year", "r-days"].map((id) => document.getElementById(id).textContent));
    };
    const cases = [[1, 60, 1, ["1 hour", "12 hours", "2 days"]], [0, 60, 1, ["0 hours", "0 hours", "0 days"]], [2, 60, 1, ["2 hours", "24 hours", "3 days"]], [1, 40, 1, ["1 hour", "8 hours", "1 day"]]];
    for (const [t, m, p, want] of cases) {
      const got = await read(t, m, p);
      if (got.join("|") !== want.join("|")) problems.push(`cost calculator: ${t} x ${m} min x ${p} showed "${got.join('", "')}", wanted "${want.join('", "')}"`);
    }
    await page.close();
  }

  // With reduced motion on, nothing animates: pressing, hovering, opening the Services slip or the phone menu and switching night mode
  // run no CSS transition, and no CSS animation runs with a length, on phone and desktop, on any page.
  for (const [size, label] of [[phone, "390"], [{ viewport: { width: 1440, height: 900 } }, "1440"]]) {
    const context = await browser.newContext({ ...size, reducedMotion: "reduce" });
    for (const path of ["", "case-studies/", "services/automation/"]) {
      const page = await context.newPage();
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      await page.waitForTimeout(500);
      const moving = (step) => page.evaluate((step) => document.getAnimations()
        .filter((a) => a instanceof CSSTransition || (a instanceof CSSAnimation && a.playState === "running" && a.effect.getTiming().duration > 0))
        .map((a) => `${step}: ${a.effect.target?.tagName}.${a.effect.target?.className} ${a.transitionProperty ?? a.animationName} ${a.effect.getTiming().duration}ms`), step);
      const found = [];
      const hover = async (selector, step) => { const el = page.locator(selector).first(); if (await el.isVisible()) { await el.hover(); found.push(...await moving(step)); } };
      await hover(".tape-pause", "tape pause hover");
      await hover(".swipe-bar", "swipe bar hover");
      await page.click("#theme");
      found.push(...await moving("night switch"));
      const pill = page.locator(".svc-btn:visible").first();
      if (await pill.count()) {
        await pill.hover();
        found.push(...await moving("Services hover"));
        await pill.click();
        found.push(...await moving("Services open"));
        await page.waitForTimeout(300);
        await hover(".slip a", "slip row hover");
      }
      if (await page.locator(".burger").isVisible()) {
        await page.click(".burger");
        found.push(...await moving("menu open"));
        await page.click(".m-svc");
        found.push(...await moving("menu Services"));
        await page.keyboard.press("Escape");
        found.push(...await moving("menu close"));
      }
      if (found.length) problems.push(`reduced motion at ${label}px on /${path}: ${[...new Set(found)].join("; ")}`);
      await page.close();
    }
    await context.close();
  }

  // On a phone, headings and the About paragraphs centre; other paragraphs and lists stay left (SITE-RULES). A rule for About once centred
  // service page paragraphs too, and a later all-centre rule was rolled back on his call.
  {
    const page = await browser.newPage(phone);
    const samples = {
      "": { center: ["#about .d", "#about h2"], left: [".trail p", ".fl li"] },
      "services/automation/": { center: ["h1"], left: [".s4 .d", ".faq details p", ".receipt dd"] },
      "case-studies/helpdesk/": { center: ["h1"], left: [".perks li p"] },
    };
    for (const [path, { center, left }] of Object.entries(samples)) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      for (const [list, want] of [[center, "center"], [left, "left"]]) for (const selector of list) {
        const aligns = await page.$$eval(selector, (els) => els.map((el) => getComputedStyle(el).textAlign));
        const ok = (a) => (want === "center" ? a === "center" : a === "left" || a === "start");
        if (!aligns.length) problems.push(`/${path}: no "${selector}" to check the phone text alignment`);
        else if (!aligns.every(ok)) problems.push(`/${path}: "${selector}" aligned "${[...new Set(aligns)].join(", ")}" on a phone, wanted ${want}`);
      }
    }
    await page.close();
  }

  // With scripts off, no visible link on a service page points at a section that is hidden (the cost tool shows only with scripts).
  {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    for (const path of ["services/automation/", "services/ai-agents/", "services/websites-and-apps/"]) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const dead = await page.$$eval("a[href^='#']:not([href='#'])", (as) => as
        .filter((a) => a.offsetParent)
        .filter((a) => { const target = document.querySelector(a.getAttribute("href")); return !target || !target.offsetParent; })
        .map((a) => a.getAttribute("href")));
      if (dead.length) problems.push(`scripts off, /${path}: visible links to hidden or missing targets: ${dead.join(", ")}`);
    }
    await context.close();
  }

  // Back to top by keyboard keeps focus on the page: the button hides itself at the top, and focus fell to the body.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}services/automation/`, { waitUntil: "load" });
    await page.evaluate(() => scrollTo({ top: 2000, behavior: "instant" }));
    await page.waitForSelector(".up.on");
    await page.focus(".up");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => scrollY < 5);
    await page.waitForTimeout(300);
    const where = await page.evaluate(() => {
      const el = document.activeElement;
      return { tag: el.tagName, top: Math.round(el.getBoundingClientRect().top), y: Math.round(scrollY), ok: el !== document.body && !!el.closest("nav, h1") };
    });
    if (!where.ok || where.y > 5) problems.push(`back to top by keyboard: focus ended on ${where.tag} (top ${where.top}px) with the page at ${where.y}px, wanted the nav or first heading`);
    await page.close();
  }

  // The desktop top bar marks where you are: Services on the service pages, Work on the case studies, nothing on home.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const expect = { "": null, "services/automation/": "Services", "services/websites-and-apps/": "Services", "services/ai-agents/": "Services", "case-studies/": "Work" };
    const links = await (async () => { await page.goto(`${BASE}case-studies/`, { waitUntil: "load" }); return page.$$eval("a[href*='case-studies/']", (as) => [...new Set(as.map((a) => new URL(a.href).pathname))].filter((p) => /^\/case-studies\/.+/.test(p))); })();
    for (const path of links) expect[path.slice(1)] = "Work";
    for (const [path, want] of Object.entries(expect)) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const marked = await page.$$eval(".nav .links > *", (els) => els.filter((el) => el.offsetParent && el.getAttribute("aria-current") === "page").map((el) => el.textContent.trim()));
      if (marked.join() !== (want ?? "")) problems.push(`top bar on /${path}: marked "${marked.join()}", wanted "${want ?? ""}"`);
    }
    if (links.length !== projects.length) problems.push(`top bar: found ${links.length} case study pages, wanted ${projects.length}`);
    await page.close();
  }

  // On a phone the back-to-top button covered text as it floated, so it shows only while scrolling back up.
  {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await page.goto(`${BASE}services/websites-and-apps/`, { waitUntil: "load" });
    for (const y of [800, 1600, 2400]) { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(100); }
    if (await page.locator(".up.on").count()) problems.push("phone back to top: showed while scrolling down");
    await page.evaluate(() => scrollTo({ top: 2000, behavior: "instant" }));
    await page.waitForTimeout(100);
    if (!(await page.locator(".up.on").count())) problems.push("phone back to top: didn't show while scrolling up");
    await context.close();
  }

  // A phone refresh or page switch mid-page shows the back-to-top button at once. The page arrives with the button hidden, and its
  // transition played the correction: it faded in.
  {
    const context = await browser.newContext(phone);
    await context.addInitScript(() => {
      if (sessionStorage.getItem("probe") !== "1") return;
      window.__moving = [];
      const t0 = performance.now();
      const look = () => {
        window.__moving.push(...document.getAnimations().filter((a) => a.effect?.target?.closest?.(".up")).map((a) => `${a.effect.target.className || a.effect.target.tagName} ${a.transitionProperty ?? a.animationName}`));
        if (performance.now() - t0 < 600) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.evaluate(() => { scrollTo(0, 2600); sessionStorage.setItem("probe", "1"); });
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(800);
    const moving = [...new Set(await page.evaluate(() => window.__moving))];
    if (moving.length) problems.push(`phone refresh: the back-to-top button animated into place (${moving.join(", ")})`);
    // The same on a page switch: About in the menu of a service page opens home at About.
    await page.goto(`${BASE}services/automation/`, { waitUntil: "load" });
    await page.evaluate(() => sessionStorage.setItem("probe", "1"));
    await page.locator(".burger").tap();
    await page.locator('#menu a[href="/#about"]').tap();
    await page.waitForURL(/#about$/);
    await page.waitForTimeout(800);
    const switched = [...new Set(await page.evaluate(() => window.__moving ?? []))];
    if (switched.length) problems.push(`phone page switch: the back-to-top button animated into place (${switched.join(", ")})`);
    await context.close();
  }

  // Switching day and night changes everything in step. Each element faded its own colour, so text nested inside other
  // elements restarted from its parent's half-faded colour and stayed grey after the page had changed.
  {
    const page = await browser.newPage(phone);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(300);
    const label = () => page.evaluate(() => getComputedStyle(document.querySelector(".brand .logo")).color);
    await page.click("#theme");
    await page.waitForTimeout(450);
    const early = await label();
    await page.waitForTimeout(1000);
    const settled = await label();
    if (early !== settled) problems.push(`night switch: the logo still fading 450ms after the click (${early}, then ${settled})`);
    await page.close();
  }

  // A phone fold slides shut to its real closed height. "How it ships" slid to summary plus border, missing its padding,
  // then snapped 18px when it closed, jolting everything below it.
  {
    const page = await browser.newPage(phone);
    await page.goto(`${BASE}case-studies/helpdesk/`, { waitUntil: "load" });
    const summary = page.locator("details.ships > summary");
    await summary.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await summary.tap();
    await page.waitForTimeout(500);
    const closing = page.evaluate(() => new Promise((done) => {
      const fold = document.querySelector("details.ships"), heights = [];
      const frame = () => {
        const running = fold.getAnimations().some((run) => run.playState === "running");
        heights.push([fold.getBoundingClientRect().height, running]);
        if (heights.length > 60 || (!running && heights.some(([, ran]) => ran))) done(heights); else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }));
    await summary.tap();
    const heights = await closing;
    const lastSlid = heights.filter(([, ran]) => ran).at(-1)?.[0], settled = heights.at(-1)[0];
    if (lastSlid === undefined || Math.abs(settled - lastSlid) > 2) problems.push(`How it ships on a phone: slid shut to ${Math.round(lastSlid)}px, then snapped to ${Math.round(settled)}px`);
    await page.close();
  }

  // Night mode switches in one frame on every screen. A cross-fade drew the old and new see-through nav over each other,
  // which washed its text out mid-way, and quick taps left the nav a step behind.
  for (const [name, options] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", phone]]) {
    const page = await browser.newPage(options);
    await page.goto(`${BASE}services/automation/`, { waitUntil: "load" });
    await page.evaluate(() => scrollTo(0, 900));
    await page.waitForTimeout(500);
    await page.click("#theme");
    await page.waitForTimeout(60);  // a view transition starts a frame or two after the click
    const fading = await page.evaluate(() => document.getAnimations()
      .filter((a) => a.effect?.pseudoElement?.startsWith("::view-transition") || (a instanceof CSSTransition && !a.effect.target?.classList?.contains("knob")))
      .map((a) => a.effect.pseudoElement ?? `${a.effect.target?.className} ${a.transitionProperty}`));
    if (fading.length) problems.push(`${name} night switch: still fading a frame after the click (${[...new Set(fading)].slice(0, 4).join(", ")})`);
    await page.close();
  }

  // The About trail's dotted line passes through every stop. It was drawn for six stops and drifted off them, ending
  // beside the "+", after one stop was removed.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await page.goto(BASE, { waitUntil: "load" });
    const missed = await page.evaluate(() => {
      const path = document.querySelector(".trail-line path");
      const matrix = path.getScreenCTM();
      const total = path.getTotalLength();
      const points = Array.from({ length: 400 }, (_, i) => new DOMPoint(path.getPointAtLength(total * i / 399).x, path.getPointAtLength(total * i / 399).y).matrixTransform(matrix));
      return [...document.querySelectorAll(".trail li")].map((li, i) => {
        const box = li.getBoundingClientRect();
        const marker = getComputedStyle(li, "::before");
        const x = box.left + parseFloat(marker.left) + parseFloat(marker.marginLeft) + parseFloat(marker.width) / 2;
        const y = box.top + box.height / 2;
        return [i + 1, Math.round(Math.min(...points.map((p) => Math.hypot(p.x - x, p.y - y))))];
      }).filter(([, gap]) => gap > 10);
    });
    if (missed.length) problems.push(`About trail: the dotted line misses stops ${missed.map(([n, gap]) => `${n} by ${gap}px`).join(", ")}`);
    await page.close();
  }

  // Work from a service page lands on the projects from the first frame. Chrome scrolled to /#work only after the
  // page scripts loaded, so home's top showed first; on phones the slider tabs then grew the page and it jumped again.
  for (const [name, options] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", phone]]) {
    const page = await browser.newPage(options);
    await page.addInitScript(() => {
      if (location.pathname !== "/") return;
      window.__tops = [];
      const start = performance.now();
      const frame = () => {
        const work = document.getElementById("work");
        if (work) window.__tops.push(Math.round(work.getBoundingClientRect().top));
        if (performance.now() - start < 1200) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    await page.goto(`${BASE}services/automation/`, { waitUntil: "load" });
    if (await page.locator(".burger").isVisible()) await page.click(".burger");
    await page.locator('a[href="/#work"]:visible').first().click();
    await page.waitForURL(/#work$/);
    await page.waitForTimeout(1400);
    const tops = [...new Set(await page.evaluate(() => window.__tops))];
    if (tops.length > 1) problems.push(`${name} Work link: the projects moved after the page appeared (top at ${tops.join(", ")}px)`);
    await page.close();
  }

  await tallScreens(browser, BASE, problems);
}

// A screen taller than wide shows the home headline near the top. The hero filled 94% of the screen and centred
// its content, so a phone in "Desktop site" mode (980x2176), an upright iPad Pro or a portrait monitor showed
// the headline 465 to 849px down, below a band of empty colour.
export async function tallScreens(browser, BASE, problems) {
  for (const [label, size] of [
    ["a phone in Desktop site mode", { viewport: { width: 980, height: 2176 }, hasTouch: true }],
    ["an upright iPad Pro", { viewport: { width: 1024, height: 1366 }, isMobile: true, hasTouch: true }],
    ["a portrait monitor", { viewport: { width: 1080, height: 1920 } }],
  ]) {
    const page = await browser.newPage(size);
    await page.goto(BASE, { waitUntil: "load" });
    const top = await page.evaluate(() => Math.round(document.querySelector(".hero-copy h1").getBoundingClientRect().top));
    if (top > 300) problems.push(`home on ${label}: the headline starts ${top}px down, below empty space`);
    await page.close();
  }
}

// Run alone: node scripts/regressions.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? "package.json"))("playwright-core");
  const browser = await chromium.launch();
  const problems = [];
  await regressions(browser, process.env.BASE ?? "http://127.0.0.1:8123/", problems);
  await browser.close();
  console.log(problems.join("\n") || "Regressions passed.");
  process.exitCode = problems.length ? 1 : 0;
}
