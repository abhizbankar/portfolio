const root = document.documentElement;
const themeButton = document.getElementById("theme");

function showTheme() {
  themeButton.setAttribute("aria-checked", root.dataset.theme === "dark");
}

themeButton.hidden = false;
showTheme();
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  showTheme();
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});

addEventListener("load", () => setTimeout(() => root.classList.add("smooth")));

const up = document.querySelector(".up");
const showUp = () => up.classList.toggle("on", scrollY > 600);
showUp();
addEventListener("scroll", showUp, { passive: true });

// Only the home page has folders. The bar stays hidden without JavaScript, since it couldn't move.
const bar = document.querySelector(".swipe-bar");
if (bar) {
  const jobs = document.querySelector(".jobs");
  const showSwipe = () => bar.style.setProperty("--p", jobs.scrollLeft / (jobs.scrollWidth - jobs.clientWidth || 1));
  bar.hidden = false;
  showSwipe();
  jobs.addEventListener("scroll", showSwipe, { passive: true });
}

// The page must read fine if the CDN is blocked, so nothing is hidden before GSAP runs.
if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });  // the case studies page has no hero

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".hero-copy > *", { y: 28, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" });
    gsap.from(".disc", { scale: 0.6, opacity: 0, duration: 0.9, stagger: 0.12, ease: "back.out(1.4)" });
    gsap.from(".piece", { y: -70, opacity: 0, duration: 0.8, stagger: 0.12, delay: 0.35, ease: "back.out(1.6)" });

    // The trail draws itself down the page as the visitor scrolls.
    if (document.querySelector(".trail")) {
      gsap.fromTo(".trail-line", { clipPath: "inset(0 0 100% 0)" }, {
        clipPath: "inset(0 0 0% 0)",
        ease: "none",
        scrollTrigger: { trigger: ".trail", start: "top 75%", end: "bottom 75%", scrub: 0.6 },
      });
    }

    const reveal = ".card, .scraps li, .promise, .job, .steps li, .sheet figure, .trail li";
    gsap.set(reveal, { opacity: 0, y: 44, transition: "none" });
    ScrollTrigger.batch(reveal, {
      start: "top bottom+=44",  // items sit 44px low until revealed, so this fires as they enter the screen
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: "back.out(1.3)", clearProps: "all" }),
    });
  });
}
