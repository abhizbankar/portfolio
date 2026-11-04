// Each strip is built from the page's real list. Two equal halves make the -50% loop seamless.
const REPEATS = 8;

document.querySelector(".tape-zone").classList.add("taped");

document.querySelectorAll(".tape").forEach((tape) => {
  const items = tape.dataset.items.split(",");
  const set = `<div class="tape-set">${items.map((item) => `<span>${item}</span>`).join("")}</div>`;
  tape.innerHTML = `<div class="tape-track">${set.repeat(REPEATS)}</div>`;
});
