// Every page: night mode, scroll motion, the contact line, back to top, and home's 3D stack.
// Chrome 79 (2021 smart TVs) must parse this file: no optional chaining, nullish or logical assignment operators, Array at() or ARIA reflection properties.
const root = document.documentElement;
// A refresh or Back shows the page as it was left, so first-visit motion stays still.
const returning = ["reload", "back_forward"].indexOf((performance.getEntriesByType("navigation")[0] || {}).type) > -1;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const onChange = (query, fn) => (query.addEventListener ? query.addEventListener("change", fn) : query.addListener(fn));

// Night mode. Base's head script sets data-theme before paint; this keeps the switch, the browser bar and storage in step.
const themeButton = document.getElementById("theme");
// Base.astro's two theme-color tags hold the day and night colours, in that order.
const tints = [...document.querySelectorAll('meta[name="theme-color"]')];
const [dayTint, nightTint] = tints.map((meta) => meta.content);

function showTheme() {
  const dark = root.dataset.theme === "dark";
  if (themeButton) themeButton.setAttribute("aria-checked", dark);
  // Both tags, because each only applies to one system colour setting.
  tints.forEach((meta) => { meta.content = dark ? nightTint : dayTint; });
}

showTheme();
// A page restored from the back/forward cache keeps the theme it had, so take up one chosen on another page since.
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  try { root.dataset.theme = localStorage.getItem("theme") || root.dataset.theme; } catch (err) {}
  showTheme();
});
// The whole page switches in one frame. `.theme-swap` turns off transitions while the new colours are worked out,
// so no element fades on its own, and reading offsetHeight applies them before the class comes off again.
if (themeButton) themeButton.addEventListener("click", () => {
  root.classList.add("theme-swap");
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  showTheme();
  try { localStorage.setItem("theme", root.dataset.theme); } catch (err) {}
  void document.body.offsetHeight;
  root.classList.remove("theme-swap");
});

// A tapped link answers at once: it stays pressed, with a line across the top, until the next page arrives (.going in styles.css).
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href]");
  if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || link.target || link.origin !== location.origin || link.pathname === location.pathname) return;
  root.classList.add("going");
  link.classList.add("going");
});
addEventListener("pagehide", () => document.querySelectorAll(".going").forEach((el) => el.classList.remove("going")));
// iPhones only show :active styles while the page listens for touches.
addEventListener("touchstart", () => {}, { passive: true });

// Back to top animates only once the visitor moves the page themselves (see .moved in styles.css).
["pointerdown", "keydown", "wheel", "touchstart"].forEach((type) => addEventListener(type, () => root.classList.add("moved"), { once: true, passive: true }));
// Lazy pictures only start downloading as they scroll near, so on a phone they arrived after their frame. Once the page is up, fetch the rest in the background
// (not the hero's other-theme stack picture, .pb, which only loads if the night switch disagrees with the device).
addEventListener("load", () => document.querySelectorAll("img[loading=lazy]:not(.pb)").forEach((img) => { img.loading = "eager"; }));

// Scroll motion. Hidden states exist only under .anim, which is added here, so with scripts off everything shows.
if (!returning && !calm.matches) {
  root.classList.add("anim");
  // The project rows light up in place rather than rising. scripts/check.mjs reads this list.
  const hand = ".types > li";
  const reveal = `${hand}, .nums, .pics figure, .sec > h2, .me, .end, .next`;
  const all = [...document.querySelectorAll(reveal)];
  // Numbers count up from zero to the figure in the page, which stays the text without scripts.
  const count = (list) => list.querySelectorAll("b").forEach((b) => {
    const end = b.textContent;
    const t0 = performance.now();
    if (!/[1-9]/.test(end)) return;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 1100);
      const e = 1 - Math.pow(1 - p, 3);
      b.textContent = p === 1 ? end : end.replace(/[0-9]+([.][0-9]+)?/g, (x) => (x * e).toFixed(x.indexOf(".") > -1 ? 1 : 0));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  const go = (el) => {
    if (!el.classList.contains("wait")) return;
    el.classList.remove("wait");
    el.classList.add("play");
    if (el.matches(".nums")) count(el);
  };
  // Only what starts below the fold waits; what is on screen at load is never hidden.
  const due = (el) => el.getBoundingClientRect().top < innerHeight * 0.86;
  let waiting = all.filter((el) => !due(el));
  waiting.forEach((el) => {
    if (!el.matches(".types > li")) el.classList.add("rise");
    el.classList.add("wait");
  });
  // Checked on every scrolled frame rather than by an IntersectionObserver, which never fires for an item a fast scroll or a
  // jump skips right past, so it stayed hidden above the screen.
  let queued = 0;
  const sweep = () => {
    queued = 0;
    waiting = waiting.filter((el) => (due(el) ? (go(el), false) : true));
  };
  ["scroll", "resize"].forEach((type) => addEventListener(type, () => { queued = queued || requestAnimationFrame(sweep); }, { passive: true }));
  addEventListener("beforeprint", () => all.forEach(go));
  onChange(calm, () => { if (calm.matches) { all.forEach(go); root.classList.remove("anim"); } });
  document.addEventListener("focusin", (e) => { const w = e.target.closest(".wait"); if (w) go(w); });
}

// Contact: the paper layers behind the message match its height, and the line types itself once on screen.
{
  const card = document.getElementById("contact");
  const msg = card && card.querySelector(".msg");
  if (msg) {
    const line = card.querySelector(".line");
    const wrap = card.querySelector(".note-wrap");
    let timer;
    const size = () => wrap.style.setProperty("--h", msg.offsetHeight + "px");
    size();
    addEventListener("resize", size);
    const type = (text) => {
      clearInterval(timer);
      if (calm.matches) { line.textContent = text; msg.classList.remove("wa-wait"); return; }
      let n = 0;
      const typed = document.createElement("span");
      const caret = document.createElement("i");
      const rest = document.createElement("span");
      caret.className = "caret";
      // The untyped rest stays in place, hidden, so the card never changes height.
      rest.className = "rest";
      line.textContent = "";
      line.append(typed, caret, rest);
      const step = () => {
        typed.textContent = text.slice(0, n);
        rest.textContent = text.slice(n);
        if (n++ >= text.length) { clearInterval(timer); line.textContent = text; msg.classList.remove("wa-wait"); msg.classList.add("wa-sent"); }
      };
      step();
      timer = setInterval(step, 24);
    };
    if (!returning && "IntersectionObserver" in window) {
      const watch = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { watch.disconnect(); type(line.textContent); }
      }, { threshold: 0.6 });
      // The ticks and the reply wait until the message has typed itself.
      if (!calm.matches) msg.classList.add("wa-wait");
      watch.observe(msg);
    }
  }
}

// Back to top: shown past one and a half screens. On touch screens only while scrolling up, or at the end, so it never covers a tap target mid-read.
{
  const up = document.querySelector(".up");
  if (up) {
    const touch = matchMedia("(hover: none)");
    let queued = 0;
    let y = scrollY;
    let rising = false;
    const check = () => {
      queued = 0;
      const now = scrollY;
      if (Math.abs(now - y) > 6) { rising = now < y; y = now; }
      const end = now + innerHeight > root.scrollHeight - 60;
      up.classList.toggle("on", now > innerHeight * 1.5 && (!touch.matches || rising || end));
    };
    addEventListener("scroll", () => { queued = queued || requestAnimationFrame(check); }, { passive: true });
    check();
    // The button hides at the top, so a keyboard user's focus would fall to the page. Hand it to the logo, after the jump to #top, which would clear it.
    up.addEventListener("click", () => setTimeout(() => { const logo = document.querySelector("nav .logo"); if (logo) logo.focus({ preventScroll: true }); }));
  }
}

// Home's 3D stack replaces the still picture once the visitor first moves, scrolls or types, on devices that can afford it: 601px and wider, WebGL 2
// (three.js needs it), WeakRef, motion allowed, no Save-Data, and 4 GB of memory or more where the browser says. Everyone else keeps the picture.
// The scene is a module (Vite bundles it with three.js, see Hero.astro): if an old browser can't parse it, the import fails quietly.
function loadStack(stage) {
  const net = navigator.connection;
  // The bundle needs WeakRef (Chrome 84) and syntax from Chrome 85, which replaceAll (also 85) stands in for, so older
  // browsers such as Chrome 79 TVs never download what they can't run.
  if (typeof WeakRef !== "function" || typeof "".replaceAll !== "function" || !matchMedia("(min-width: 37.5625em)").matches || calm.matches || (net && net.saveData) || navigator.deviceMemory < 4 || !("IntersectionObserver" in window)) return;
  let gl = null;
  try { gl = document.createElement("canvas").getContext("webgl2"); } catch (err) {}
  if (!gl) return;
  const lose = gl.getExtension("WEBGL_lose_context");
  if (lose) lose.loseContext();
  // Only once the hero is on screen, so a visitor who has already scrolled away never downloads it.
  const watch = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    watch.disconnect();
    import(stage.dataset.scene).catch(() => {});
  });
  watch.observe(stage);
}
{
  const stage = document.querySelector(".stage");
  // On the first sign of a visitor, not on idle: the scene's three.js parse and shader compile are long main-thread tasks,
  // and on a slow CPU with software WebGL (PageSpeed) they pushed desktop Total Blocking Time to 1.3 s.
  if (stage) {
    const first = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
    const go = () => { first.forEach((n) => removeEventListener(n, go)); loadStack(stage); };
    first.forEach((n) => addEventListener(n, go, { passive: true }));
  }
}
