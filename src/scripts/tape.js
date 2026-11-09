// Each strip is built from the page's real list. Two equal halves make the -50% loop seamless.
// Each half holds just enough copies to cover the window. Eight fixed copies made a 25,000px moving layer at laptop
// widths, and Chrome dropped its yellow under GPU memory pressure until a refresh.
const zone = document.querySelector(".tape-zone");
zone.classList.add("taped");

// Fills a strip with enough copies of its list for the widest the window can get (the strip is 120% of the band), and only
// rebuilds when it would run short: after Anton replaces the fallback font, or after the window grows or zooms out.
const fill = (tape) => {
  const set = tape.querySelector(".tape-set");
  const need = set && set.offsetWidth ? Math.ceil(Math.max(innerWidth, screen.width) * 1.2 / set.offsetWidth) : 1;  // 0 wide when reduced motion hides the strips
  if (set && need <= +tape.dataset.copies) return;
  const setHtml = `<div class="tape-set">${tape.dataset.items.split(",").map((item) => `<span>${item}</span>`).join("")}</div>`;
  tape.innerHTML = `<div class="tape-track">${setHtml.repeat(2 * need)}</div>`;
  tape.dataset.copies = need;
  if (!set) fill(tape);  // the first pass had nothing to measure
};
const fillAll = () => document.querySelectorAll(".tape").forEach(fill);
fillAll();
document.fonts.load("1em Anton").then(fillAll, () => {});
addEventListener("resize", fillAll);

// Hover can't stop the tape on a phone, and moving text needs a real control.
const pause = document.createElement("button");
pause.type = "button";
pause.className = "tape-pause";
const label = (text) => {
  pause.setAttribute("aria-label", text);
  pause.title = text;
};
label("Pause tape");
pause.addEventListener("click", () => label(zone.classList.toggle("paused") ? "Play tape" : "Pause tape"));
zone.append(pause);
