// Bugs found since the 2026-11-06 functionality audit, each pinned by a test that failed before its fix.
// scripts/check.mjs runs these with the rest. Run them alone with `node scripts/regressions.mjs` (build and serve first).
// Dropped with the 2026-12 redesign, because what they tested is gone: the hero's disc and pieces popping in (and their CSS
// fallback with site.js blocked), the About trail (its scroll timeline and its line through every stop), the cost calculator's
// plurals, the top bar marking the current page (the new nav marks nothing), and the "How it ships" fold sliding shut.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { projects } from "../src/projects.js";

// check.mjs uses the same phone.
export const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const PAGES = ["", "how-i-work/", "experience/", "case-studies/", ...projects.map((p) => `case-studies/${p.slug}/`)];

export async function regressions(browser, BASE, problems) {

  // Back to the phone home page lands where you left. Chrome restored from an element near the top of the screen,
  // and the tilted, animated cards there put it about 1,500px too high.
  {
    const page = await browser.newPage(phone);
    for (const share of [0.45, 0.7]) {
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.evaluate((share) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * share), share);
      await page.waitForTimeout(400);
      const left = await page.evaluate(() => Math.round(scrollY));
      await page.goto(`${BASE}how-i-work/`, { waitUntil: "load" });
      await page.goBack({ waitUntil: "load" });
      await page.waitForTimeout(1000);
      const back = await page.evaluate(() => Math.round(scrollY));
      if (Math.abs(back - left) > 40) problems.push(`phone home: Back from ${left}px landed at ${back}px`);
    }
    await page.close();
  }

  // A first visit to home never flashes the hero: the heading is there from the first frame and stays. An animation
  // library once ran after the first paint, so it showed, vanished, then faded in.
  for (const [label, size] of [["phone", phone], ["desktop", { viewport: { width: 1280, height: 800 } }]]) {
    const context = await browser.newContext(size);
    await context.addInitScript(() => {
      window.__frames = [];
      const look = () => {
        const h1 = document.querySelector(".hero h1");
        if (h1) window.__frames.push(+getComputedStyle(h1).opacity);
        if (window.__frames.length < 120) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const frames = await page.evaluate(() => window.__frames);
    if (!frames.length) problems.push(`hero on ${label}: no frames were recorded, so the hero could not be checked`);
    else if (frames.some((o) => o < 1)) problems.push(`hero on ${label}: the heading faded (lowest opacity ${Math.min(...frames)})`);
    await context.close();
  }

  // His LinkedIn is linkedin.com/in/abhinav-bankar everywhere: each page's Contact link, and home's structured data. abhizbankar is only his GitHub.
  {
    const want = "https://linkedin.com/in/abhinav-bankar";
    const page = await browser.newPage();
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const html = await page.content();
      if (html.includes("linkedin.com/in/abhizbankar")) problems.push(`/${path}: contains the wrong LinkedIn address linkedin.com/in/abhizbankar`);
      const links = await page.$$eval("a[href*='linkedin.com']", (as) => as.map((a) => a.href));
      if (!links.length || links.some((href) => href !== want)) problems.push(`/${path}: LinkedIn links are [${links.join(", ")}], wanted only ${want}`);
      if (path === "") {
        const same = await page.$$eval("script[type='application/ld+json']", (els) => els.flatMap((el) => { try { const data = JSON.parse(el.textContent); return (data["@graph"] || [data]).flatMap((item) => item.sameAs || []); } catch { return []; } }));
        if (!same.includes(want)) problems.push(`home: structured data sameAs is [${same.join(", ")}], wanted it to include ${want}`);
      }
    }
    await page.close();
  }

  // With reduced motion on, nothing animates: hovering a hero box and switching night mode run no CSS
  // transition, and no CSS animation runs with a length, on phone and desktop.
  for (const [size, label] of [[phone, "390"], [{ viewport: { width: 1440, height: 900 } }, "1440"]]) {
    const context = await browser.newContext({ ...size, reducedMotion: "reduce" });
    for (const path of ["", "how-i-work/", "experience/", "case-studies/", "case-studies/helpdesk/"]) {
      const page = await context.newPage();
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      await page.waitForTimeout(500);
      const moving = (step) => page.evaluate((step) => document.getAnimations()
        .filter((a) => a instanceof CSSTransition || (a instanceof CSSAnimation && a.playState === "running" && a.effect.getTiming().duration > 0))
        .map((a) => `${step}: ${a.effect.target?.tagName}.${a.effect.target?.className} ${a.transitionProperty ?? a.animationName} ${a.effect.getTiming().duration}ms`), step);
      const found = [...await moving("at rest")];
      for (const [selector, step] of [["nav span a", "nav link hover"], [".jobs a", "project card hover"], [".hs-bx", "hero box hover"]]) {
        const el = page.locator(`${selector}:visible`).first();
        if (await el.count()) { await el.hover(); found.push(...await moving(step)); }
      }
      await page.click("#theme");
      found.push(...await moving("night switch"));
      if (found.length) problems.push(`reduced motion at ${label}px on /${path}: ${[...new Set(found)].join("; ")}`);
      await page.close();
    }
    await context.close();
  }

  // On a phone, lists and body paragraphs stay left (SITE-RULES), while headings and the short intro under them centre.
  // A rule for one section once centred another page's paragraphs too, and a later all-centre rule was rolled back on his call.
  {
    const page = await browser.newPage(phone);
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const centred = await page.$$eval("main li, main li p, main section > h2 + p", (els) => els
        .filter((el) => el.getClientRects().length && getComputedStyle(el).textAlign === "center")
        .map((el) => el.textContent.trim().slice(0, 40)));
      if (centred.length) problems.push(`/${path}: paragraphs centred on a phone, wanted left: "${centred.slice(0, 3).join('", "')}"`);
    }
    await page.close();
  }

  // With scripts off, no visible link points at a section that is hidden or missing.
  {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const dead = await page.$$eval("a[href^='#']:not([href='#'])", (as) => as
        .filter((a) => a.getClientRects().length && !a.matches(".skip"))
        .filter((a) => { const target = document.querySelector(a.getAttribute("href")); return !target || !target.getClientRects().length; })
        .map((a) => a.getAttribute("href")));
      if (dead.length) problems.push(`scripts off, /${path}: visible links to hidden or missing targets: ${dead.join(", ")}`);
    }
    await context.close();
  }

  // Back to top by keyboard keeps focus on the page: the button hides itself at the top, and focus fell to the body.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}case-studies/helpdesk/`, { waitUntil: "load" });
    await page.evaluate(() => scrollTo({ top: 2000, behavior: "instant" }));
    await page.waitForSelector(".up.on");
    await page.focus(".up");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => scrollY < 5);
    await page.waitForTimeout(300);
    const where = await page.evaluate(() => {
      const el = document.activeElement;
      return { tag: el.tagName, top: Math.round(el.getBoundingClientRect().top), y: Math.round(scrollY), ok: el !== document.body && !!el.closest("nav, h1, #top") };
    });
    if (!where.ok || where.y > 5) problems.push(`back to top by keyboard: focus ended on ${where.tag} (top ${where.top}px) with the page at ${where.y}px, wanted the nav or first heading`);
    await page.close();
  }

  // On a phone the back-to-top button covered text as it floated, so it shows only while scrolling back up.
  {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await page.goto(`${BASE}case-studies/helpdesk/`, { waitUntil: "load" });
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
    // The same on a page switch: About in the nav of another page opens home at About.
    await page.goto(`${BASE}how-i-work/`, { waitUntil: "load" });
    await page.evaluate(() => sessionStorage.setItem("probe", "1"));
    await page.locator("#burger").tap();
    await page.locator('.menu a[href="/#about"]').tap();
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
    const label = () => page.evaluate(() => getComputedStyle(document.querySelector("nav .logo")).color);
    await page.click("#theme");
    await page.waitForTimeout(450);
    const early = await label();
    await page.waitForTimeout(1000);
    const settled = await label();
    if (early !== settled) problems.push(`night switch: the logo still fading 450ms after the click (${early}, then ${settled})`);
    await page.close();
  }

  // Night mode switches in one frame on every screen. A cross-fade drew the old and new see-through nav over each other,
  // which washed its text out mid-way, and quick taps left the nav a step behind.
  for (const [label, options] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", phone]]) {
    const page = await browser.newPage(options);
    await page.goto(`${BASE}how-i-work/`, { waitUntil: "load" });
    await page.evaluate(() => scrollTo(0, 900));
    await page.waitForTimeout(500);
    await page.click("#theme");
    await page.waitForTimeout(60);  // a view transition starts a frame or two after the click
    const fading = await page.evaluate(() => document.getAnimations()
      .filter((a) => a.effect?.pseudoElement?.startsWith("::view-transition") || a instanceof CSSTransition)
      .map((a) => a.effect.pseudoElement ?? `${a.effect.target?.className} ${a.transitionProperty}`));
    if (fading.length) problems.push(`${label} night switch: still fading a frame after the click (${[...new Set(fading)].slice(0, 4).join(", ")})`);
    await page.close();
  }

  // Work from another page lands on home's projects from the first frame. Chrome scrolled to /#work only after the
  // page scripts loaded, so home's top showed first; on phones the page then grew and it jumped again.
  for (const [label, options] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", phone]]) {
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
    await page.goto(`${BASE}how-i-work/`, { waitUntil: "load" });
    if (options === phone) await page.click("#burger");
    await page.locator('a[href="/#work"]:visible').first().click();
    await page.waitForURL(/#work$/);
    await page.waitForTimeout(1400);
    const tops = [...new Set(await page.evaluate(() => window.__tops))];
    if (tops.length > 1) problems.push(`${label} Work link: the projects moved after the page appeared (top at ${tops.join(", ")}px)`);
    await page.close();
  }

  // An item that a fast scroll or a jump carries right past still shows when scrolled back to. An IntersectionObserver
  // never fired for it, so on a short landscape phone half a case study stayed blank above the screen.
  {
    const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
    await page.goto(`${BASE}case-studies/vivahspot/`, { waitUntil: "networkidle" });
    const left = await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 2500) { scrollTo({ top: y, behavior: "instant" }); await new Promise((done) => setTimeout(done, 16)); }
      scrollTo({ top: 1e6, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 1000));
      return document.querySelectorAll(".wait").length;
    });
    if (left) problems.push(`case study at 667x375: ${left} items skipped by a fast scroll stayed hidden`);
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
    const top = await page.evaluate(() => Math.round(document.querySelector(".hero h1").getBoundingClientRect().top));
    if (top > 300) problems.push(`home on ${label}: the headline starts ${top}px down, below empty space`);
    await page.close();
  }

  // A first visit whose fonts arrive late still ends in the site's own fonts, and the swap barely moves the
  // page (0.1 is Google's limit for a good score). With font-display: optional such a visit kept the fallback until a refresh.
  for (const [label, size] of [["phone", phone], ["desktop", { viewport: { width: 1280, height: 800 } }]]) {
    for (const path of PAGES.slice(0, 5)) {
      const context = await browser.newContext(size);
      let send;
      const held = new Promise((done) => { send = done; });
      await context.route("**/fonts/*", (route) => held.then(() => route.continue()));
      const page = await context.newPage();
      await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(600);
      await page.evaluate(() => {
        window.__cls = 0;
        new PerformanceObserver((list) => list.getEntries().forEach((e) => { window.__cls += e.value; })).observe({ type: "layout-shift" });
      });
      send();
      await page.waitForFunction(() => [...document.fonts].filter((f) => /^"?(Mona|Geist|GMono)"?$/.test(f.family)).every((f) => f.status === "loaded"), null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(300);
      const cdp = await context.newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root } = await cdp.send("DOM.getDocument");
      for (const selector of ["main h1", "main p"]) {
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        if (!fonts.some((f) => f.isCustomFont)) problems.push(`late fonts: ${path || "home"} on ${label} kept ${fonts.map((f) => f.familyName)} for ${selector}`);
      }
      const cls = await page.evaluate(() => window.__cls);
      if (cls > 0.1) problems.push(`late fonts: ${path || "home"} on ${label} shifted by ${cls.toFixed(3)} when they arrived`);
      await context.close();
    }
  }

  // A picture keeps its space before it arrives. Case study pictures once had none, and pushed the page down as they loaded.
  // The hero box's screen is left out: it fills a low box that holds the space.
  {
    const context = await browser.newContext(phone);
    await context.route("**/images/*", (route) => route.abort());
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: "load" });
      const flat = await page.evaluate(() => [...document.querySelectorAll("main img:not(.hs img)")].filter((i) => i.checkVisibility() && i.offsetHeight < i.offsetWidth * 0.4).map((i) => i.getAttribute("src")));
      if (flat.length) problems.push(`picture space: ${path || "home"} holds none for ${flat.join(", ")}`);
    }
    await context.close();
  }

  // Pressing a box that turns or drops open (home's hero boxes, Experience's role boxes) must not resize it: a press shrink
  // snapped in and out just before the box moved, so every tap looked like a shake. The press shows as an outline instead.
  for (const [path, item, part] of [["", ".hs-boxes>li", ".hs-spin"], ["experience/", ".hb>li", ".spin"]]) for (const size of [{ viewport: { width: 1280, height: 800 } }, phone]) {
    const context = await browser.newContext(size);
    const page = await context.newPage();
    await page.goto(`${BASE}${path}`, { waitUntil: "load" });
    const box = page.locator(item).nth(1);
    await box.scrollIntoViewIfNeeded();
    const width = () => box.locator(part).evaluate((e) => e.getBoundingClientRect().width);
    const before = await width();
    const at = await box.boundingBox();
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await page.mouse.down();
    const during = await width();
    await page.mouse.up();
    if (Math.abs(during - before) > 0.5) problems.push(`${path || "home"} box at ${size.viewport.width}: pressing resized it, ${before.toFixed(1)} to ${during.toFixed(1)}px`);
    await context.close();
  }

  // Everything tappable must change the moment it is pressed. The tap highlight is off, and cards and text links once showed nothing.
  {
    const context = await browser.newContext(phone);
    for (const path of ["", "experience/", "case-studies/support-take-off/"]) {
      const page = await context.newPage();
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      await page.evaluate(() => addEventListener("click", (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true));
      const look = (el) => { const s = getComputedStyle(el); return [s.filter, s.transform, s.scale, s.fill].join(); };
      let pressed = 0;
      for (const el of await page.locator("a:visible, button:visible, summary:visible").elementHandles()) {
        // Skip what is covered or off screen, such as the skip link.
        const at = await el.evaluate((e) => {
          e.scrollIntoView({ block: "center", behavior: "instant" });
          const box = e.getClientRects()[0];
          const [x, y] = box ? [box.left + box.width / 2, box.top + box.height / 2] : [-1, -1];
          return e.contains(document.elementFromPoint(x, y)) && { x, y, name: `${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.textContent).trim().slice(0, 30)}"` };
        });
        if (!at) continue;
        const before = await el.evaluate(look);
        await page.mouse.move(at.x, at.y);
        await page.mouse.down();
        if ((await el.evaluate(look)) === before) problems.push(`press: ${path || "home"} ${at.name} shows nothing when pressed`);
        await page.mouse.up();
        pressed++;
      }
      if (pressed < 8) problems.push(`press: only ${pressed} links and buttons tested on ${path || "home"}`);
      await page.close();
    }
    await context.close();
  }

  // By night the coloured cards are bright with dark words, and some lose their colour on phones, which once left dark words on the dark page.
  for (const width of [390, 800, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    for (const path of ["", "experience/", "how-i-work/", "case-studies/", "case-studies/vivahspot/"]) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      const faint = await page.evaluate(() => {
        // color-mix() computes to "color(srgb r g b)" with 0-1 channels, rgb() to 0-255.
        const rgb = (css) => { const n = css.match(/[\d.]+/g).map(Number); return css.startsWith("color(") ? n.map((v, i) => (i < 3 ? v * 255 : v)) : n; };
        const light = (c) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => { const v = c[i] / 255; return sum + k * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
        return [...document.querySelectorAll("main *, nav *")].filter((el) => {
          if (!el.checkVisibility() || el.closest("svg, [aria-hidden=true]") || ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) return false;
          let ground = el;
          while (ground && (rgb(getComputedStyle(ground).backgroundColor)[3] ?? 1) < 1) ground = ground.parentElement;
          if (!ground) return false;
          const [a, b] = [light(rgb(getComputedStyle(el).color)), light(rgb(getComputedStyle(ground).backgroundColor))];
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5;
        }).map((el) => `"${el.textContent.trim().slice(0, 30)}"`).slice(0, 4);
      });
      if (faint.length) problems.push(`night ${width}px ${path || "home"}: too faint to read: ${faint.join(", ")}`);
    }
    await page.close();
  }

  // The full-screen menu: Escape shuts it, a section link shuts it and scrolls, a page link opens the page, and Back finds it shut.
  {
    const page = await browser.newPage(phone);
    const open = () => page.evaluate(() => document.getElementById("menu").open);
    await page.goto(BASE, { waitUntil: "load" });
    await page.click("#burger");
    if (!(await open())) problems.push("menu: didn't open");
    await page.keyboard.press("Escape");
    if (await open()) problems.push("menu: Escape didn't close it");
    await page.click("#burger");
    await page.click('.menu a[href="#contact"]');
    await page.waitForFunction(() => { const top = document.getElementById("contact").getBoundingClientRect().top; return top > -200 && top < innerHeight; }, null, { timeout: 4000 }).catch(() => problems.push("menu: Contact didn't scroll to the contact card"));
    if (await open()) problems.push("menu: stayed open after Contact");
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.click("#burger");
    await page.click('.menu a[href="/experience/"]');
    await page.waitForURL("**/experience/", { timeout: 5000 }).catch(() => problems.push(`menu: Experience went to ${page.url()}`));
    if ((await page.locator('.menu [aria-current="page"] b').textContent()) !== "Experience") problems.push("menu: Experience isn't marked as the current page");
    await page.goBack();
    if (await open()) problems.push("menu: open after Back");
    if (await page.locator(".going").count()) problems.push("a pressed link stayed pressed after Back");
    await page.close();
  }

  // Switching night mode in one tab reaches the site's other open tabs. They kept the old theme.
  {
    const context = await browser.newContext();
    const [first, second] = [await context.newPage(), await context.newPage()];
    await first.goto(BASE, { waitUntil: "load" });
    await second.goto(`${BASE}experience/`, { waitUntil: "load" });
    await first.click("#theme");
    await second.waitForFunction(() => document.documentElement.dataset.theme === "dark" && document.getElementById("theme").getAttribute("aria-checked") === "true", null, { timeout: 3000 }).catch(() => problems.push("night mode: another open tab kept the old theme"));
    await context.close();
  }

  // Small pictures and labels fit their boxes: on 320px phones SysAdmin broke across lines and the arrow beside a role ran off its bar,
  // and from 601 to 740px the AI agents chat cut off its first message.
  {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`${BASE}experience/`, { waitUntil: "load" });
    const tight = await page.evaluate(() => {
      const lines = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getClientRects().length; };
      return [
        ...[...document.querySelectorAll(".hb .cap")].filter((el) => el.getBoundingClientRect().right - el.querySelector(".chev").getBoundingClientRect().right < 6).map((el) => `the arrow beside ${el.querySelector("h3").textContent}`),
        ...[...document.querySelectorAll(".roles span")].filter((el) => lines(el) > el.textContent.split(" ").length).map((el) => `${el.textContent} broken mid-word`),
      ];
    });
    if (tight.length) problems.push(`experience at 320px: ${tight.join(", ")}`);
    await page.goto(BASE, { waitUntil: "load" });
    for (const width of [601, 680, 768, 769, 820]) {
      await page.setViewportSize({ width, height: 800 });
      const cut = await page.$eval(".chat .msgs", (el) => { const box = el.getBoundingClientRect(); return [...el.children].some((p) => { const b = p.getBoundingClientRect(); return b.top < box.top || b.bottom > box.bottom; }); });
      if (cut) problems.push(`home at ${width}px: the AI agents chat cuts off a message`);
    }
    await page.close();
  }

  // The looping pictures don't restyle the page on every frame: colours, shadows and strokes animated without end did, 60 times a second, and cost phones battery.
  {
    const page = await browser.newPage(phone);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Performance.enable");
    const restyles = async () => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "RecalcStyleCount").value;
    for (const [path, list] of [["", ".hs-boxes"], ["experience/", ".hb"], ["experience/", ".flow-steps"]]) {
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      await page.locator(list).evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
      // Experience's role cards act once on a first visit, for about 4.6 s: count after that.
      await page.waitForTimeout(6000);
      const before = await restyles();
      await page.waitForTimeout(4000);
      const rate = Math.round((await restyles() - before) / 4);
      if (rate > 30) problems.push(`phone /${path} ${list}: ${rate} style updates a second with nobody touching the page`);
    }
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
