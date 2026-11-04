// Runs straight after the folders so all three never flash on screen.
// Without JavaScript every folder and screen simply shows in order.
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panel = (tab) => document.getElementById(tab.getAttribute("aria-controls"));

function openTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    panel(t).hidden = !on;
  });
}

document.querySelector(".tabs").hidden = false;
tabs.forEach((tab, i) => {
  panel(tab).setAttribute("role", "tabpanel");
  panel(tab).setAttribute("aria-labelledby", tab.id);
  tab.addEventListener("click", () => {
    openTab(tab);
    history.replaceState(null, "", `?project=${panel(tab).id}`);
  });
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.click();
    next.focus();
  });
});
// A query, not a #hash: the page should open at its top with the right folder ready.
openTab(document.getElementById(`tab-${new URLSearchParams(location.search).get("project")}`) || tabs[0]);

document.querySelectorAll(".gallery").forEach((gallery) => {
  const screens = [...gallery.children];
  const nav = document.createElement("div");
  const caption = document.createElement("p");
  const picks = document.createElement("div");
  nav.className = "screen-nav";
  caption.className = "screen-cap";
  caption.setAttribute("aria-live", "polite");
  picks.className = "picks";
  nav.append(caption, picks);

  const show = (screen) => screens.forEach((s, i) => {
    const on = s === screen;
    s.classList.toggle("on", on);
    picks.children[i].setAttribute("aria-pressed", on);
    if (on) caption.textContent = s.querySelector("figcaption").textContent;
  });

  gallery.classList.add("viewer");
  screens.forEach((screen) => {
    const pick = document.createElement("button");
    pick.type = "button";
    pick.textContent = screen.dataset.label;
    pick.addEventListener("click", () => show(screen));
    picks.append(pick);
  });
  gallery.closest(".file-top").firstElementChild.append(nav);
  show(screens[0]);
});
