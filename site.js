"use strict";

// Optional controls. The content, links and figures are usable without JavaScript.
const root = document.documentElement;
const themeButton = document.getElementById("theme");
const bar = document.querySelector(".bar");
const menu = document.getElementById("menu");
const nav = document.getElementById("nav");
const topLink = document.querySelector(".top");
const sections = Array.from(nav.querySelectorAll("a"), link => ({
  link, section: document.querySelector(link.hash)
}));

function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  themeButton.title = dark ? "Use light mode" : "Use dark mode";
  themeButton.setAttribute("aria-label", themeButton.title);
  document.querySelector('meta[name="theme-color"]').content = dark ? "#181625" : "#ffffff";
}
setTheme(root.dataset.theme !== "light");
themeButton.addEventListener("click", () => {
  setTheme(root.dataset.theme !== "dark");
  try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch {}
});
themeButton.hidden = menu.hidden = false;
root.classList.add("ready");

function setMenu(open) {
  nav.classList.toggle("open",open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label",open ? "Close menu" : "Open menu");
}
menu.addEventListener("click", () => {
  const opening = !nav.classList.contains("open");
  setMenu(opening);
  if (opening) nav.querySelector("a").focus({preventScroll:true});
});
document.addEventListener("click", e => {
  if (!menu.contains(e.target) && nav.classList.contains("open")) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
bar.addEventListener("focusout", e => {
  if (!bar.contains(e.relatedTarget)) setMenu(false);
});
const desktop = matchMedia("(min-width:791px)");
desktop.addEventListener("change", () => setMenu(false));
let active = null;
function trackPage() {
  bar.classList.toggle("scrolled", window.scrollY > 12);
  topLink.hidden = window.scrollY < 500;
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 5;
  let next = sections[0].link;
  for (const {link,section} of sections) {
    if (atBottom || section.getBoundingClientRect().top < window.innerHeight * 0.32) next = link;
  }
  if (active !== next) {
    for (const {link} of sections) link.removeAttribute("aria-current");
    next.setAttribute("aria-current","location");
    active = next;
  }
}
window.addEventListener("scroll", trackPage, {passive:true});
window.addEventListener("resize",trackPage);
trackPage();


// Keep the first photo in place until the visitor chooses another one.
const portraits = document.querySelector(".portraits");
if (portraits) {
  const photos = [...portraits.querySelectorAll(".photo")];
  const controls = portraits.querySelector(".portrait-controls");
  const dots = controls.querySelectorAll(".portrait-marker span");
  const status = portraits.querySelector(".portrait-status");
  const frame = portraits.querySelector(".portrait-frame");
  let current = 0;
  function changePhoto(step) {
    const moveFocus = document.activeElement === photos[current];
    photos[current].hidden = true;
    dots[current].classList.remove("current");
    current = (current + step + photos.length) % photos.length;
    const next = photos[current];
    next.hidden = false;
    dots[current].classList.add("current");
    status.textContent = "Photo " + (current + 1) + " of " + photos.length + ". " + next.dataset.caption + ".";
    if (moveFocus) next.focus({preventScroll:true});
  }
  controls.hidden = false;
  controls.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => changePhoto(i === 0 ? -1 : 1));
  });
  portraits.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    changePhoto(event.key === "ArrowRight" ? 1 : -1);
  });
  let start = null;
  frame.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  frame.addEventListener("touchcancel", () => { start = null; });
  frame.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      if (event.cancelable) event.preventDefault();
      changePhoto(dx < 0 ? 1 : -1);
    }
  }, {passive:false});
}

// Dialogs work with Escape and return focus to the link that opened them.
const panel = document.querySelector("#panel");
const content = panel.querySelector(".panel-content");
const closeButton = panel.querySelector(".close");
closeButton.addEventListener("click", () => panel.close());
panel.addEventListener("click", event => {
  if (event.target !== panel) return;
  const rect = panel.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
});
function element(tag, className, label) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (label) item.textContent = label;
  return item;
}
function showPanel(title, body) {
  const heading = element("h2", "", title);
  heading.id = "panel-heading";
  panel.setAttribute("aria-labelledby", heading.id);
  if (body.classList.contains("media-window")) content.replaceChildren(heading,body);
  else {
    body.prepend(heading);
    content.replaceChildren(body);
  }
  panel.showModal();
  panel.scrollTop = 0;
}
// The first two maps share an AOD scale. The last map has a separate difference scale.
// These windows use pixels from the original 2048 x 710 figure without resampling the data.
function addMapSelector(body, image, zoom) {
  const maps = [
    { label: "All maps" },
    { label: "Fire-ON", center: 296, scale: 660, description: "Aerosol optical depth at 550 nm with wildfire emissions." },
    { label: "Fire-Off", center: 1024, scale: 660, description: "Aerosol optical depth at 550 nm without wildfire emissions." },
    { label: "Difference", center: 1752, scale: 1752, description: "Difference in aerosol optical depth at 550 nm, Fire-ON minus Fire-Off." }
  ];
  const group = element("div","map-selector");
  group.setAttribute("role","group");
  group.setAttribute("aria-label","Choose a WRF-Chem map");
  const detail = element("div","map-detail");
  detail.setAttribute("role","img");
  const layers = ["center","scale"].map(field => {
    const box = element("div","map-strip");
    const slice = image.cloneNode();
    slice.alt = "";
    box.append(slice);
    detail.append(box);
    return {field,slice};
  });
  body.append(detail);
  body.before(group);
  function selectMap(index) {
    const current = maps[index];
    image.classList.remove("zoomed");
    zoom.textContent = "Zoom in";
    image.hidden = zoom.hidden = index !== 0;
    detail.hidden = index === 0;
    if (index !== 0) {
      detail.setAttribute("aria-label", current.description);
      for (const {field,slice} of layers) {
        slice.style.left = (334 - current[field]) / 668 * 100 + "%";
      }
    }
    Array.from(group.children).forEach((button,i) => button.setAttribute("aria-pressed",String(i===index)));
    body.scrollTop = body.scrollLeft = 0;
  }
  maps.forEach(({label},index) => {
    const button = element("button","",label);
    button.type = "button";
    button.addEventListener("click", () => selectMap(index));
    group.append(button);
  });
  selectMap(matchMedia("(max-width:680px)").matches ? 1 : 0);
}

const hasDialog = typeof panel.showModal === "function";

// Move the live figure, including the canvas, instead of scaling down the desktop SVG.
// The equation details still use #panel, so closing one returns to the expanded view.
const viewer = document.querySelector(".earth-viewer");
const figure = document.querySelector("figure.earth");
const globe = figure.querySelector(".model-art");
const smallDisplay = matchMedia("(max-width: 720px), (max-width: 960px) and (max-height: 540px)");
const slot = element("div");
const enlargeLabel = globe.getAttribute("aria-label");
function toggleEarth() {
  if (viewer.open) return viewer.close();
  slot.style.height = figure.getBoundingClientRect().height + "px";
  figure.replaceWith(slot);
  viewer.append(figure);
  globe.setAttribute("aria-label", "Return to the page");
  viewer.showModal();
  viewer.scrollTop = 0;
}
viewer.querySelector(".close").addEventListener("click", () => viewer.close());
viewer.addEventListener("close", () => {
  slot.replaceWith(figure);
  globe.setAttribute("aria-label", enlargeLabel);
  globe.focus({preventScroll:true});
  // Rotation may have changed both the height of the figure and the page above it.
  requestAnimationFrame(() => {
    if (viewer.open) return;
    const box = figure.getBoundingClientRect();
    if (box.top < bar.offsetHeight || box.bottom > innerHeight) {
      figure.parentElement.scrollIntoView({block:"start", behavior:"instant"});
    }
  });
});

// Tighten only the binary operators in the two longest expressions on small phones.
// This leaves room for larger fractions and subscripts, without scaling the glyphs.
const compactMath = matchMedia("(max-width: 510px)");
const operators = figure.querySelectorAll(".zonal mo, .meridional mo");
function spaceOperators() {
  for (const op of operators) {
    if (op.previousElementSibling?.localName === "mo") continue; // Unary minus
    for (const side of ["lspace", "rspace"]) {
      if (compactMath.matches) op.setAttribute(side, "0.10em");
      else op.removeAttribute(side);
    }
  }
}
compactMath.addEventListener("change", spaceOperators);
spaceOperators();
if (hasDialog) {
  const compareMaps = document.getElementById("compare-maps");
  compareMaps.hidden = false;
  compareMaps.addEventListener("click", () => document.querySelector(".smoke-figure").click());
  document.querySelectorAll("[data-caption]").forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      pauseSequence();
      if (link === globe && (smallDisplay.matches || viewer.open)) {
        toggleEarth();
        return;
      }
      const body = element("div","media-window");
      const sourceImage = link.querySelector("img");
      const image = sourceImage ? sourceImage.cloneNode() : new Image();
      if (!sourceImage) {
        image.src = link.href;
        image.alt = link.dataset.caption;
      }
      image.loading = "eager";
      const isGlobe = link.classList.contains("model-art");
      if (isGlobe) {
        const sheet = element("div","earth-sheet");
        sheet.append(image);
        body.append(sheet);
      } else {
        body.append(image);
      }
      panel.classList.add("media");
      showPanel(link.dataset.caption, body);
      const actions = element("div","media-actions");
      const zoom = element("button", "", "Zoom in");
      zoom.type = "button";
      const toggleZoom = () => {
        const enlarged = image.classList.toggle("zoomed");
        zoom.textContent = enlarged ? "Zoom out" : "Zoom in";
        if (isGlobe && enlarged) {
          body.scrollLeft = (body.scrollWidth - body.clientWidth) / 2;
          body.scrollTop = (body.scrollHeight - body.clientHeight) / 2;
        } else {
          body.scrollTop = body.scrollLeft = 0;
        }
      };
      image.addEventListener("click", toggleZoom);
      zoom.addEventListener("click", toggleZoom);
      const figure = link.closest("figure");
      if (figure) {
        const captionLink = figure.querySelector("figcaption a");
        if (captionLink) actions.append(captionLink.cloneNode(true));
      } else {
        const original = element("a","","Open full photo");
        original.href = link.href;
        original.target = "_blank";
        original.rel = "noopener";
        actions.append(original);
      }
      actions.append(zoom);
      content.append(actions);
      if (link.classList.contains("smoke-figure")) addMapSelector(body, image, zoom);
    });
  });
}
panel.addEventListener("close", () => panel.classList.remove("media"));


// The live formula stays in the diagram. Its explanation opens in the site's dialog.
const laws = document.querySelectorAll(".law");
if (hasDialog) {
  for (const law of laws) {
    const button = law.querySelector("button");
    const showNode = () => document.querySelector(".anchor-" + button.dataset.law).classList.add("lit");
    const dimNode = () => document.querySelector(".anchor-" + button.dataset.law).classList.remove("lit");
    law.addEventListener("pointerenter", showNode);
    law.addEventListener("pointerleave", dimNode);
    button.addEventListener("focus", showNode);
    button.addEventListener("blur", dimNode);
    button.addEventListener("click", () => {
      const body = element("div", "law-explanation");
      const description = law.querySelector("dd[hidden]").textContent;
      body.append(law.querySelector("math").cloneNode(true), element("p", "", description));
      showPanel(button.textContent, body);
    });
  }
} else {
  for (const button of document.querySelectorAll(".law button")) button.replaceWith(button.textContent);
}

async function copyText(text, status, selectable) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(selectable);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "Text selected. Use Copy on your device.";
  }
}
const copyEmail = document.getElementById("copy-email");
copyEmail.hidden = false;
copyEmail.addEventListener("click", () => {
  const email = document.querySelector(".email span");
  copyText(email.textContent, document.getElementById("email-status"), email);
});

// Citation entries are embedded in the HTML so they also work when opened offline.
document.querySelectorAll(".paper-list article").forEach(paper => {
  const key = paper.dataset.key;
  const bib = document.getElementById(key)?.textContent.trim();
  const source = paper.querySelector("h3 a");
  const actions = paper.querySelector(".paper-actions");
  if (bib && hasDialog) {
    const cite = element("button","","Cite");
    cite.type = "button";
    cite.setAttribute("aria-label", "Cite " + source.textContent);
    cite.setAttribute("aria-haspopup","dialog");
    cite.addEventListener("click", () => {
      const body = element("div","panel-copy citation");
      const code = element("pre","",bib);
      code.tabIndex = 0;
      const tools = element("div","tools");
      const copy = element("button","button","Copy BibTeX");
      const status = element("p","copy-note");
      status.setAttribute("role","status");
      copy.addEventListener("click", () => copyText(bib, status, code));
      const save = element("a","","Download .bib");
      save.href = "data:application/x-bibtex;charset=utf-8," + encodeURIComponent(bib + "\n");
      save.download = key + ".bib";
      tools.append(copy, save);
      body.append(code, tools, status);
      showPanel("Cite this work", body);
    });
    actions.append(cite);
  }
});

// One frame per hour in the original three-column figure, with no interpolation.
const plume = document.querySelector("#plume");
const full = plume.querySelector(".figure-image");
const hour = document.querySelector("#hour");
const play = document.querySelector("#play");
const clock = document.querySelector("#clock");
let interval = null;

function displayHour(value) {
  const index = value - 8;
  full.style.setProperty("--x", -(index % 3) * 100 / 3 + "%");
  full.style.setProperty("--y", -Math.floor(index / 3) * 25 + "%");
  hour.value = value;
  clock.textContent = String(value).padStart(2, "0") + ":00";
  hour.setAttribute("aria-valuetext", clock.textContent + " local time");
}
function setPlayback(playing) {
  const name = playing ? "Pause satellite sequence" : "Play satellite sequence";
  play.title = name;
  play.setAttribute("aria-label", name);
  play.querySelector("path").setAttribute("d",playing ? "M3 2h4v14H3zM11 2h4v14h-4z" : "M4 2 16 9 4 16Z");
}
function pauseSequence() {
  clearInterval(interval);
  interval = null;
  setPlayback(false);
}
play.addEventListener("click", () => {
  if (interval !== null) return pauseSequence();
  if (+hour.value === 19 || !hour.dataset.interacted) displayHour(8);
  hour.dataset.interacted = "true";
  setPlayback(true);
  interval = setInterval(() => {
    displayHour(+hour.value + 1);
    if (+hour.value === 19) pauseSequence();
  }, 850);
});
hour.addEventListener("input", () => {
  pauseSequence();
  hour.dataset.interacted = "true";
  displayHour(+hour.value);
});
document.addEventListener("visibilitychange", () => { if (document.hidden) pauseSequence(); });
if (hasDialog) {
  const view = document.querySelector(".view-figure");
  view.setAttribute("aria-haspopup","dialog");
  view.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    full.click();
  });
}
displayHour(+hour.value);
plume.classList.add("sequence");
plume.querySelector(".timeline").hidden = false;

// Load the local globe renderer only as the figure approaches the viewport.
if ("IntersectionObserver" in window) {
  const loadGlobe = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    loadGlobe.disconnect();
    const script = document.createElement("script");
    script.src = "assets/globe.js";
    document.head.append(script);
  }, {rootMargin:"480px"});
  loadGlobe.observe(document.querySelector(".model-art"));
}
