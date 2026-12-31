import { SECTIONS } from "./catalog-components.js";
import { createCycleButton, createSection, element } from "./dom.js";
import { createSearchList } from "./list.js";
import { startPages } from "./pages.js";

const MODES = [
  { value: "light", text: "Light" },
  { value: "dark", text: "Dark" },
];
const KEY = "catalog-mode"; // every page of the server shares the same storage

const root = document.documentElement;
const wide = matchMedia("(width >= 960px)"); // room for two phones
const frames = element("div", "frames");
let isStarted = false;
let pointed = null; // the frame that the user is moving, which the other one follows

/** The address of a component: "Search bar" is "search-bar", which is also its class. */
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");

// A frame has its mode in the address. A computer has a frame for each mode, and a phone a button.
const frameMode = new URLSearchParams(location.search).get("mode");
if (frameMode) {
  root.style.colorScheme = frameMode;
  startCatalog();
} else {
  wide.addEventListener("change", showModes);
  addEventListener("hashchange", () => {
    for (const { contentWindow: view } of frames.children) goTo(view, location.hash);
  });
  showModes();
}

function showModes() {
  document.body.classList.toggle("both", wide.matches);
  if (wide.matches) {
    root.style.colorScheme = "";
    frames.replaceChildren(createFrame("light"), createFrame("dark"));
    document.body.prepend(frames);
    return;
  }
  frames.replaceChildren();
  frames.remove();
  if (isStarted) dispatchEvent(new Event("hashchange")); // the frames can be in another component
  else startCatalog();
  // Next to the Main menu. A project has no button for this, so startPages() does not make it.
  document.querySelector(".title-bar > .cycle-button")?.remove();
  document.querySelector(".title-bar > h1").after(createModeButton());
}

/** The mode is the one of the device until the user chooses one. */
function createModeButton() {
  const device = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const saved = localStorage.getItem(KEY);
  const mode = MODES.some(({ value }) => value === saved) ? saved : device;
  root.style.colorScheme = mode;
  return createCycleButton("Mode", MODES, mode, (chosen) => {
    localStorage.setItem(KEY, chosen);
    root.style.colorScheme = chosen;
  });
}

/** Without a step of its own for the back button. A URL alone would be read from the outer page. */
function goTo({ location: frame }, hash) {
  frame.replace(`${frame.pathname}${frame.search}${hash || "#"}`);
}

/** The catalog in one mode. Both frames are always in the same place. */
function createFrame(mode) {
  const frame = element("iframe");
  frame.title = `Catalog, ${mode}`;
  frame.src = `catalog.html?mode=${mode}${location.hash}`;
  frame.addEventListener("load", () => {
    const { contentWindow: view } = frame;
    const other = () => [...frames.children].find((node) => node !== frame).contentWindow;
    for (const name of ["pointerover", "wheel", "touchstart", "focusin"]) {
      view.addEventListener(name, () => (pointed = frame), { passive: true });
    }
    view.addEventListener("hashchange", () => {
      const { hash } = view.location;
      history.replaceState(null, "", hash || location.pathname);
      if (other().location.hash !== hash) goTo(other(), hash);
    });
    view.addEventListener("scroll", () => {
      if (pointed !== frame) return;
      // Both stay where they are while one of them has a dialog.
      if (other().document.querySelector("dialog[open]")) view.scrollTo(0, other().scrollY);
      else other().scrollTo(0, view.scrollY);
    });
  });
  return frame;
}

function startCatalog() {
  isStarted = true;
  startPages({
    mainTitle: "Catalog",
    main: { title: "Components", note: "All of them, with a search", show: showNames },
    pages: SECTIONS.map(({ name, text, note, components }) => ({
      name,
      title: text,
      note,
      show: (reload, value) => showComponents(components, value),
    })),
  });
}

/** Every name, in the section of its page, with a search. A tap opens the component. */
function showNames() {
  const items = SECTIONS.flatMap((section) =>
    section.components.map(({ name, use }) => ({
      title: name,
      note: use,
      section: section.text,
      onOpen: () => (location.hash = `${section.name}/${slug(name)}`),
    })),
  );
  const list = createSearchList("component", { isGrouped: true, isPage: true });
  list.show(items);
  return list.node;
}

/** The components of a section. `value` is the one of the address, if it has one. */
function showComponents(components, value) {
  const nodes = components.map(createComponent);
  // After the page is shown, which goes to its top, and page.js knows how much the Title takes
  requestAnimationFrame(() =>
    setTimeout(() => nodes.find(({ id }) => id === value)?.scrollIntoView()),
  );
  return element("div", "", ...nodes);
}

function createComponent({ name, code, use, scenarios }) {
  const samples = Object.entries(scenarios).flatMap(([title, create]) => [
    element("p", "note scenario", title),
    element("div", "", ...[create()].flat()),
  ]);
  const node = element(
    "section",
    "component",
    createSection(name),
    element("p", "note", use),
    code && element("code", "", code),
    ...samples,
  );
  node.id = slug(name);
  // The links of the samples go nowhere.
  node.addEventListener("click", (event) => {
    if (event.target.closest("a")) event.preventDefault();
  });
  return node;
}
