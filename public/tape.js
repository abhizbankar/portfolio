// Each strip is built from the page's real list. Two equal halves make the -50% loop seamless.
const REPEATS = 8;

const zone = document.querySelector(".tape-zone");
zone.classList.add("taped");

document.querySelectorAll(".tape").forEach((tape) => {
  const items = tape.dataset.items.split(",");
  const set = `<div class="tape-set">${items.map((item) => `<span>${item}</span>`).join("")}</div>`;
  tape.innerHTML = `<div class="tape-track">${set.repeat(REPEATS)}</div>`;
});

// Hover can't stop the tape on a phone, and moving text needs a real control.
const pause = document.createElement("button");
pause.type = "button";
pause.className = "tape-pause";
const label = (text) => {
  pause.ariaLabel = text;
  pause.title = text;
};
label("Pause tape");
pause.addEventListener("click", () => label(zone.classList.toggle("paused") ? "Play tape" : "Pause tape"));
zone.append(pause);
