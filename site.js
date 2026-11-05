const root = document.documentElement;
const themeButton = document.getElementById("theme");

function showTheme() {
  const dark = root.dataset.theme === "dark";
  themeButton.setAttribute("aria-checked", dark);
  // Both tags, because each only applies to one system colour setting.
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => { meta.content = dark ? "#17132b" : "#e4edf3"; });
}

themeButton.hidden = false;
showTheme();
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  showTheme();
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});

addEventListener("load", () => setTimeout(() => root.classList.add("smooth")));

// Chrome and Edge get the next page ready as a link is pressed, so it opens at once. Others ignore this.
if (HTMLScriptElement.supports?.("speculationrules")) {
  const rules = document.createElement("script");
  rules.type = "speculationrules";
  rules.textContent = JSON.stringify({ prerender: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] });
  document.head.append(rules);
}

const up = document.querySelector(".up");
const showUp = () => up.classList.toggle("on", scrollY > 600);
showUp();
addEventListener("scroll", showUp, { passive: true });

// Only home and the case studies list have folders. The bar stays hidden without JavaScript, since it couldn't move.
const bar = document.querySelector(".swipe-bar");
if (bar) {
  const jobs = document.querySelector(".jobs");
  const showSwipe = () => bar.style.setProperty("--p", jobs.scrollLeft / (jobs.scrollWidth - jobs.clientWidth || 1));
  bar.hidden = false;
  showSwipe();
  jobs.addEventListener("scroll", showSwipe, { passive: true });
}

// Tabs that jump a phone slider to one item and show which is in front. CSS only shows them on phones.
for (const pager of document.querySelectorAll(".pager")) {
  const track = document.querySelector(pager.dataset.track);
  const items = [...track.children];
  // Snap to still markers: these cards tilt and stick as they scroll, which throws off CSS snap.
  const stops = items.map((item, i) => {
    const stop = document.createElement("li");
    stop.className = "stop";
    stop.ariaHidden = "true";
    stop.style.setProperty("--i", i);
    return stop;
  });
  track.append(...stops);
  const go = (i) => track.scrollTo({ left: stops[i].offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const buttons = items.map((item, i) => {
    const button = document.createElement("button");
    const title = item.querySelector("h3").textContent;
    button.type = "button";
    const tab = item.dataset.tab ?? item.querySelector(":scope > span")?.textContent ?? title;
    button.textContent = tab;
    // A label must include what the tab shows, so voice control can find it. Emoji don't count.
    button.setAttribute("aria-label", /[\p{L}\d]/u.test(tab) && !title.toLowerCase().includes(tab.toLowerCase()) ? `${tab}: ${title}` : title);
    button.addEventListener("click", () => go(i));
    return button;
  });
  const current = () => Math.min(Math.round(track.scrollLeft / (stops[1].offsetLeft || 1)), items.length - 1);
  const showCurrent = () => {
    const now = current();
    buttons.forEach((button, i) => button.setAttribute("aria-current", i === now));
  };
  pager.append(...buttons);
  pager.hidden = false;
  showCurrent();
  track.addEventListener("scroll", showCurrent, { passive: true });
}

// Phones start these folded, one tap from the detail. Wider screens keep them open, even after a phone turns sideways.
const phone = matchMedia("(max-width: 560px)");
const folds = document.querySelectorAll("details.fold");
const setFolds = () => folds.forEach((fold) => { fold.open = !phone.matches; });
setFolds();
phone.addEventListener("change", setFolds);
folds.forEach((fold) => fold.querySelector("summary").addEventListener("click", (e) => { if (!phone.matches) e.preventDefault(); }));

// The page must read fine if GSAP fails to load, so nothing is hidden before GSAP runs.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".hero-copy > *", { y: 28, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" });
    gsap.from(".disc", { scale: 0.6, opacity: 0, duration: 0.9, stagger: 0.12, ease: "back.out(1.4)" });
    // Not the main screen: it is the first big thing on a phone, and it must not wait for this script.
    gsap.from(".piece:not(.p-main)", { y: -70, opacity: 0, duration: 0.8, stagger: 0.12, delay: 0.35, ease: "back.out(1.6)" });

    // The trail draws itself down the page as the visitor scrolls.
    if (document.querySelector(".trail")) {
      gsap.fromTo(".trail-line", { clipPath: "inset(0 0 100% 0)" }, {
        clipPath: "inset(0 0 0% 0)",
        ease: "none",
        scrollTrigger: { trigger: ".trail", start: "top 75%", end: "bottom 75%", scrub: 0.6 },
      });
    }

    // GSAP bakes rotate and scale into transform, which would freeze the phone fan, so there the whole hand reveals as one.
    const hand = matchMedia("(max-width: 560px) and (pointer: coarse)").matches ? ".build" : ".card";
    // Not .stop: clearProps would wipe the --i that places each slider marker.
    const reveal = `${hand}, .scraps li, .promise, .job, .steps li:not(.stop), .sheet figure, .trail li:not(.stop)`;
    // Relative moves, so items with a CSS offset land where the CSS puts them and clearProps changes nothing.
    gsap.set(reveal, { opacity: 0, y: "+=44", transition: "none" });
    ScrollTrigger.batch(reveal, {
      start: "top bottom+=44",  // items sit 44px low until revealed, so this fires as they enter the screen
      once: true,
      // A section link jumps past many items at once, so cap the queue or the ones on screen wait over a second.
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: "-=44", duration: 0.7, stagger: Math.min(0.1, 0.4 / batch.length), ease: "back.out(1.3)", clearProps: "all" }),
    });
  });
}
