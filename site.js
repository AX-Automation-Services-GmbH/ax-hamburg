const menu = document.querySelector("#mobile-menu");

menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) menu.hidePopover();
});

const stageNav = document.querySelector(".stage-nav");
const tabs = Array.from(stageNav.querySelectorAll("a"));
const panels = tabs.map((tab) => document.querySelector(tab.hash));
const chapters = document.querySelector(".chapters");
const indicator = document.createElement("span");
indicator.className = "stage-indicator";
indicator.setAttribute("aria-hidden", "true");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const transition = { duration: 300, easing: "cubic-bezier(.22,.75,.22,1)" };
let activeStage = -1;
let stageAnimations = [];

function stopStageAnimations() {
  stageAnimations.forEach((animation) => animation.cancel());
  stageAnimations = [];
}
reducedMotion.addEventListener("change", stopStageAnimations);

function selectStage(index, withMotion = false) {
  if (index === activeStage) return;
  const animate = withMotion && !reducedMotion.matches && typeof indicator.animate === "function";
  const previousLine = animate ? indicator.getBoundingClientRect() : null;
  const previousHeight = animate ? chapters.getBoundingClientRect().height : 0;
  stopStageAnimations();
  tabs.forEach((tab, position) => {
    const active = position === index;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[position].hidden = !active;
  });
  tabs[index].append(indicator);
  activeStage = index;
  if (!animate) return;

  const line = indicator.getBoundingClientRect();
  const x = previousLine.left - line.left;
  const y = previousLine.top - line.top;
  const scale = previousLine.width / line.width;
  stageAnimations.push(indicator.animate([
    { transform: `translate(${x}px, ${y}px) scaleX(${scale})` },
    { transform: "none" },
  ], transition));

  const height = chapters.getBoundingClientRect().height;
  if (height !== previousHeight) {
    stageAnimations.push(chapters.animate([
      { height: previousHeight + "px", overflow: "clip" },
      { height: height + "px", overflow: "clip" },
    ], transition));
  }
  stageAnimations.push(panels[index].animate([
    { opacity: .25, transform: "translateY(7px)" },
    { opacity: 1, transform: "none" },
  ], transition));
}

stageNav.setAttribute("role", "tablist");
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.id = "tab-" + panel.id;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;
  tab.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectStage(index, true);
  });
  tab.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = destinations[event.key];
    selectStage(next, true);
    tabs[next].focus();
  });
});

function showLinkedStage() {
  const index = tabs.findIndex((tab) => tab.hash === location.hash);
  if (index >= 0) selectStage(index);
}

selectStage(0);
showLinkedStage();
window.addEventListener("hashchange", showLinkedStage);
