const root = document.documentElement;
// A refresh or Back shows the page as it was left, so first-visit motion (reveals, slider nudges) stays still.
const returning = ["reload", "back_forward"].includes((performance.getEntriesByType("navigation")[0] || {}).type);
const themeButton = document.getElementById("theme");
// Base.astro's two theme-color tags hold the day and night colours, in that order.
const tints = [...document.querySelectorAll('meta[name="theme-color"]')];
const [dayTint, nightTint] = tints.map((meta) => meta.content);

function showTheme() {
  const dark = root.dataset.theme === "dark";
  themeButton.setAttribute("aria-checked", dark);
  // Both tags, because each only applies to one system colour setting.
  tints.forEach((meta) => { meta.content = dark ? nightTint : dayTint; });
}

showTheme();
// A page restored from the back/forward cache keeps the theme it had, so take up one chosen on another page since.
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  try { root.dataset.theme = localStorage.getItem("theme") || root.dataset.theme; } catch {}
  showTheme();
});
// The whole page switches in one frame. `.theme-swap` turns off colour transitions while the new colours are worked out,
// so no element fades on its own, and reading offsetHeight applies them before the class comes off again.
themeButton.addEventListener("click", () => {
  root.classList.add("theme-swap");
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  showTheme();
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  void document.body.offsetHeight;
  root.classList.remove("theme-swap");
});

// The back-to-top button animates only once the visitor moves the page themselves (see .moved in styles.css).
for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(type, () => root.classList.add("moved"), { once: true, passive: true });

addEventListener("load", () => setTimeout(() => root.classList.add("smooth")));
// Lazy pictures only start downloading as they scroll near, so on a phone they arrived after their frame. Once the page is up, fetch the rest in the background.
addEventListener("load", () => document.querySelectorAll("img[loading=lazy]").forEach((img) => { img.loading = "eager"; }));

// Phones and tablets: the hamburger opens the menu over the whole page. As a modal dialog it takes focus, keeps it inside, and Esc closes it.
const menu = document.getElementById("menu");
const burger = document.querySelector(".burger");
if (menu && menu.showModal) {
  burger.addEventListener("click", () => { menu.showModal(); burger.setAttribute("aria-expanded", "true"); });
  menu.querySelector(".menu-x").addEventListener("click", () => menu.close());
  menu.addEventListener("close", () => { burger.setAttribute("aria-expanded", "false"); burger.focus({ preventScroll: true }); });
  // A modal still lets Tab leave for the browser's own bar, so wrap from the last item to the first and back.
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    // Only what shows: the sticker goes when there's no room for it.
    const items = [...menu.querySelectorAll("a, button")].filter((item) => item.getClientRects().length);
    const edge = e.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? items[items.length - 1] : items[0]).focus(); }
  });
  // The sticker under the links: a random one, and each tap shows a different one.
  const stickers = menu.querySelectorAll(".mm-one");
  let sticker = 0;
  const showSticker = (next) => { stickers[sticker].hidden = true; stickers[sticker = next].hidden = false; };
  showSticker(Math.floor(Math.random() * stickers.length));
  menu.querySelector(".mm").addEventListener("click", () => showSticker((sticker + 1 + Math.floor(Math.random() * (stickers.length - 1))) % stickers.length));
  // A link closes the menu and then goes where it points, so a section on this page scrolls into view.
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.close(); });
  // A page restored by Back, or a window widened past the menu's sizes, must not keep it open.
  const shut = () => { if (menu.open) menu.close(); };
  addEventListener("pagehide", shut);
  matchMedia("(min-width: 768px)").addEventListener("change", shut);

  // The menu marks where you are: a link lights once its section's top edge passes a line 60% down the screen, and stays lit through sections that have no link until the next one starts. On home, Home is the hero's link, so it lights only at the top. At the very bottom of the page the last section lights, however short. Before the first section, the page's own link stays marked.
  const tabs = [...menu.querySelectorAll(".menu-list > a, .m-svc")];
  const own = tabs.filter((tab) => tab.hasAttribute("aria-current"));
  const svc = menu.querySelector(".m-svc");
  svc.addEventListener("click", () => { svc.setAttribute("aria-expanded", String(svc.getAttribute("aria-expanded") !== "true")); });
  const sectionOf = (tab) => tab.matches(".m-home") ? location.pathname === "/" && document.getElementById("top")
    : tab === svc ? location.pathname === "/" && document.getElementById("services")
    : tab.pathname === location.pathname && tab.hash && document.getElementById(tab.hash.slice(1));
  const spots = tabs.map((tab) => [tab, sectionOf(tab)]).filter(([, section]) => section);
  let queued = false;
  const mark = () => {
    queued = false;
    const line = innerHeight * 0.6;
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    // The section that started last wins, so a tilted sheet that overlaps the one above it takes over as soon as it starts.
    const section = spots.map(([, part]) => [part, part.getBoundingClientRect().top]).filter(([, top]) => end || top <= line).sort((a, b) => a[1] - b[1]).slice(-1).map(([part]) => part)[0];
    const on = section ? spots.filter(([, part]) => part === section).map(([tab]) => tab) : own;
    tabs.forEach((tab) => { if (on.includes(tab)) tab.setAttribute("aria-current", own.includes(tab) ? "page" : "location"); else tab.removeAttribute("aria-current"); });
  };
  if (spots.length) {
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    addEventListener("resize", mark);
    mark();
  }
  // On home, Home glides to the top and keeps the address clean.
  menu.querySelector(".m-home").addEventListener("click", (e) => {
    if (location.pathname !== "/") return;
    e.preventDefault();
    if (location.hash) history.pushState(null, "", "/");
    scrollTo({ top: 0 });
  });
}

const up = document.querySelector(".up");
// On touch screens the button floats over the text, so it shows only while the visitor scrolls back up (his pick, 2026-11-30).
const touch = matchMedia("(pointer: coarse)");
let lastY = scrollY;
let rising = false;
const showUp = () => {
  if (Math.abs(scrollY - lastY) > 8) { rising = scrollY < lastY; lastY = scrollY; }  // 8px ignores a thumb's jitter
  up.classList.toggle("on", scrollY > 600 && (!touch.matches || rising));
};
showUp();
addEventListener("scroll", showUp, { passive: true });
// The button hides at the top, so a keyboard user's focus would fall to the page. Hand it to the logo link, after the jump to #top, which would clear it.
up.addEventListener("click", () => setTimeout(() => document.querySelector(".brand").focus({ preventScroll: true })));

const slip = document.getElementById("slip");
const buttons = document.querySelectorAll(".svc-btn");
buttons.forEach((button) => { button.setAttribute("aria-expanded", "false"); });
// The slip hangs under the Services pill, which shows from 768px up; smaller screens list the services in the menu.
const wide = matchMedia("(min-width: 768px)");
const pill = document.querySelector(".links .svc-btn");
// Placed only as it opens: clearing it on close let the fading slip jump to its CSS spot on the right.
const place = () => {
  slip.style.left = slip.style.right = "";
  if (!wide.matches) return;
  const left = pill.getBoundingClientRect().left - 24;
  slip.style.left = `${Math.max(12, Math.min(left, innerWidth - parseFloat(getComputedStyle(slip).width) - 12))}px`;
  slip.style.right = "auto";
};
if (slip.showPopover) {
  // A page restored by Back must not reopen with the slip showing.
  const shut = () => { if (slip.matches(":popover-open")) slip.hidePopover(); };
  addEventListener("pagehide", shut);
  // Close it at once before the page change is captured, or the slip and its blur fade over the next page.
  addEventListener("pageswap", () => { slip.style.transition = "none"; shut(); });
  addEventListener("pageshow", () => { slip.style.transition = ""; });
  slip.addEventListener("beforetoggle", (e) => {
    if (e.newState === "open") place();
    buttons.forEach((button) => { button.setAttribute("aria-expanded", String(e.newState === "open")); });  // screen readers hear open or closed
  });
  // A window resized while the slip is open moves the pill, so the slip follows it.
  addEventListener("resize", () => { if (slip.matches(":popover-open")) place(); });
  wide.addEventListener("change", shut);
} else {
  // No popovers before Chrome 114 (2021 TVs run 79): the pill opens the slip with a class, and a click outside or Escape shuts it.
  const toggle = (open) => {
    slip.classList.toggle("open", open);
    if (open) place();  // after showing it, so its width can be measured
    buttons.forEach((button) => { button.setAttribute("aria-expanded", String(open)); });
  };
  buttons.forEach((button) => button.addEventListener("click", (e) => {
    toggle(!slip.classList.contains("open"));
    // Opened from the keyboard or a TV remote's OK key (no pointer, so detail is 0): go to the first service.
    if (slip.classList.contains("open") && !e.detail) slip.querySelector("a").focus();
  }));
  document.addEventListener("click", (e) => { if (!slip.contains(e.target) && !e.target.closest(".svc-btn")) toggle(false); });
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !slip.classList.contains("open")) return;
    if (slip.contains(document.activeElement)) pill.focus();
    toggle(false);
  });
  addEventListener("pagehide", () => toggle(false));
  addEventListener("resize", () => { if (slip.classList.contains("open")) place(); });
  wide.addEventListener("change", () => toggle(false));
}

const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Only home and the case studies list have folders. The bar stays hidden without JavaScript, since it couldn't move.
const bar = document.querySelector(".swipe-bar");
if (bar) {
  const jobs = document.querySelector(".jobs");
  const room = () => jobs.scrollWidth - jobs.clientWidth;
  const gaps = jobs.children.length - 1;  // folder stops after the first
  const showSwipe = () => {
    const p = jobs.scrollLeft / (room() || 1);
    bar.style.setProperty("--p", p);
    bar.dataset.at = Math.round(p * gaps);
  };
  bar.hidden = false;
  showSwipe();
  jobs.addEventListener("scroll", showSwipe, { passive: true });

  // Hold and drag, or tap along the line. Snap would fight the drag, so it rests until the folder settles.
  const follow = (e) => {
    const box = bar.getBoundingClientRect();
    jobs.scrollLeft = room() * Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  };
  let resting;
  bar.addEventListener("pointerdown", (e) => {
    clearTimeout(resting);  // a quick second grab must not get snap back mid-drag
    bar.setPointerCapture(e.pointerId);
    jobs.style.scrollSnapType = "none";
    follow(e);
  });
  bar.addEventListener("pointermove", (e) => { if (bar.hasPointerCapture(e.pointerId)) follow(e); });
  const snapToFolder = () => {
    jobs.scrollTo({ left: room() * Math.round(jobs.scrollLeft / (room() || 1) * gaps) / gaps, behavior: calm.matches ? "auto" : "smooth" });
    resting = setTimeout(() => { jobs.style.scrollSnapType = ""; }, calm.matches ? 0 : 400);
  };
  bar.addEventListener("pointerup", snapToFolder);
  bar.addEventListener("pointercancel", snapToFolder);
}

// Tabs that jump a phone slider to one item and show which is in front. CSS only shows them on phones.
for (const pager of document.querySelectorAll(".pager")) {
  const track = document.querySelector(pager.dataset.track);
  const items = [...track.children];
  // Snap to still markers: these cards tilt and stick as they scroll, which throws off CSS snap.
  const stops = items.map((item, i) => {
    const stop = document.createElement("li");
    stop.className = "stop";
    stop.setAttribute("aria-hidden", "true");
    stop.style.setProperty("--i", i);
    return stop;
  });
  track.append(...stops);
  const go = (i) => track.scrollTo({ left: stops[i].offsetLeft, behavior: calm.matches ? "auto" : "smooth" });
  // The tab buttons are in the HTML, so they're there from the first frame; a tab's label is its card's title.
  const buttons = [...pager.children];
  buttons.forEach((button, i) => button.addEventListener("click", () => go(i)));
  const current = () => Math.min(Math.round(track.scrollLeft / ((stops[1] && stops[1].offsetLeft) || 1)), items.length - 1);
  const showCurrent = () => {
    const now = current();
    buttons.forEach((button, i) => button.setAttribute("aria-current", i === now));
  };
  pager.hidden = false;
  showCurrent();
  track.addEventListener("scroll", showCurrent, { passive: true });
  // Played once, when the row is mostly on screen, and not again after a refresh. CSS limits it to the rows that need it.
  if (!returning) new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    track.classList.add("nudge");
  }, { threshold: 0.6 }).observe(track);
}

// Phones start these folded, one tap from the detail. Wider screens keep them open, even after a phone turns sideways.
const phone = matchMedia("(max-width: 560px)");
const folds = document.querySelectorAll("details.fold");
const setFolds = () => folds.forEach((fold) => { fold.open = !phone.matches; });
setFolds();
phone.addEventListener("change", setFolds);
folds.forEach((fold) => fold.querySelector("summary").addEventListener("click", (e) => { if (!phone.matches) e.preventDefault(); }));

// "Before you ask" questions, and the folded sections on phones, slide open and shut instead of jumping. A second tap mid-slide turns it around from where it is.
document.querySelectorAll(".faq details, details.fold").forEach((item) => {
  const summary = item.querySelector("summary");
  summary.addEventListener("click", (e) => {
    if (calm.matches || !item.getAnimations || (item.matches(".fold") && !phone.matches)) return;
    e.preventDefault();
    const from = item.offsetHeight;
    const closing = item.open && !item.classList.contains("closing");
    item.getAnimations().forEach((run) => run.cancel());
    item.classList.toggle("closing", closing);
    // Measure the real end height, padding included: adding up parts missed the fold's padding, so it slid 18px short and then snapped.
    item.open = !closing;
    const to = item.offsetHeight;
    item.open = true;
    item.style.overflow = "hidden";
    const run = item.animate({ height: [`${from}px`, `${to}px`] }, { duration: 280, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" });
    run.onfinish = () => {
      if (closing) item.open = false;
      item.classList.remove("closing");
      item.style.overflow = "";
    };
  });
});

// Home only, the one page with the trail: the hero opening and the scroll reveals. Without this script, or with reduced motion,
// everything shows where it rests. Nothing is hidden before this point except the hero's decorative pieces on a first visit
// (`intro`, set in Base's head script). Dropping it and starting their pop-in happen in one task, so no frame shows them.
root.classList.remove("intro");
if (document.querySelector(".trail") && !calm.matches && root.animate) {
  // Back-out curves fitted to the GSAP eases these replaced, back.out(1.3) to back.out(1.6).
  const back = (lift) => `cubic-bezier(0.34, ${lift}, 0.66, 1)`;
  // Each item holds its `from` look through its delay, then ends where the CSS puts it. Only `translate` and `scale` move, so CSS tilts stay.
  const play = (items, from, duration, delay, stagger, easing) => items.forEach((el, i) => el.animate(from, { duration, delay: delay + i * stagger, easing, fill: "backwards" }));

  // The opening plays once per visit, so a refresh or a return shows the page straight away.
  let opened = true;
  try { opened = sessionStorage.getItem("opened"); sessionStorage.setItem("opened", "1"); } catch {}
  // After 3 s the CSS fallback has already shown the pieces (a very slow connection), so popping them in again would flash them.
  if (!opened && performance.now() < 2800) {
    // The text is not animated: it is drawn before this script runs, and hiding it then made it flash.
    play(document.querySelectorAll(".disc"), { opacity: [0, 1], scale: [0.6, 1] }, 550, 0, 80, back(1.48));
    // Not the main screen: it is the first big thing on a phone, and it must not wait for this script.
    play(document.querySelectorAll(".piece:not(.p-main)"), { opacity: [0, 1], translate: ["0 -70px", "0 0"] }, 500, 150, 80, back(1.54));
  }

  // A refresh or Back shows the page as it was left. Hiding what was already on screen blanked it, then rebuilt it in front of the visitor.
  // Decided by how the page opened, not by position: Safari restores the scroll after this runs.
  if (!returning) {
    // Phones show the cards as one fanned hand, so the hand rises as one.
    const hand = matchMedia("(max-width: 560px) and (pointer: coarse)").matches ? ".build" : ".card";
    // scripts/check.mjs reads this list.
    const reveal = `${hand}, .scraps li, .job, .steps li, .sheet figure, .trail li`;
    let waiting = [...document.querySelectorAll(reveal)];
    waiting.forEach((el) => el.classList.add("unseen"));
    let queued = false;
    // By vertical position, not IntersectionObserver: folders and scraps off the side of a phone slider never intersect, so they'd stay hidden.
    const check = () => {
      queued = false;
      // Hidden items sit 44px low, so this lets them in as their resting place enters the screen. Items already passed come too.
      const batch = waiting.filter((el) => el.getBoundingClientRect().top < innerHeight + 44);
      if (!batch.length) return;
      waiting = waiting.filter((el) => !batch.includes(el));
      batch.forEach((el) => el.classList.remove("unseen"));
      // A section link jumps past many items at once, so cap the queue or the ones on screen wait over a second.
      play(batch, { opacity: [0, 1], translate: ["0 44px", "0 0"] }, 700, 0, Math.min(100, 400 / batch.length), back(1.44));
      if (!waiting.length) ["scroll", "resize"].forEach((type) => removeEventListener(type, soon));
    };
    const soon = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    // Fonts and pictures can move items into view without a scroll.
    addEventListener("load", check);
    check();
  }
}

// Product screens open full screen on a tap, where the phone's own pinch zooms them. Without this script the link opens the image itself.
const zooms = document.querySelectorAll(".zoom");
if (zooms.length && window.HTMLDialogElement) {
  const big = document.createElement("dialog");
  big.className = "big";
  big.innerHTML = '<button type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.append(big);
  // The close button or a tap anywhere around the screen closes it.
  big.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") big.close(); });
  addEventListener("pagehide", () => { big.style.transition = "none"; big.close(); });
  addEventListener("pageshow", () => { big.style.transition = ""; });
  zooms.forEach((zoom) => zoom.addEventListener("click", (e) => {
    e.preventDefault();
    const picture = zoom.querySelector("picture").cloneNode(true);
    picture.querySelector("source").sizes = "100vw";  // the 1440px file, so pinching stays sharp
    picture.querySelector("img").removeAttribute("loading");
    const shown = big.querySelector("picture");
    if (shown) shown.remove();
    big.append(picture);
    big.showModal();
  }));
}
