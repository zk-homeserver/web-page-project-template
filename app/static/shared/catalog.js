import { SECTIONS } from "./catalog-components.js";
import { createSection, element } from "./dom.js";
import { createDropdown } from "./dropdown.js";
import { startPages } from "./pages.js";
import { createSearchTable, createTableLine } from "./table.js";

const MODES = [
  { value: "device", text: "Device" },
  { value: "light", text: "Light" },
  { value: "dark", text: "Dark" },
];
const BOTH = { value: "both", text: "Both" };
const KEY = "catalog-mode"; // every page of the server shares the same storage

const root = document.documentElement;
const wide = matchMedia("(width >= 960px)"); // room for two phones
const modes = element("div", "modes");
const frames = element("div", "frames");
let isStarted = false;
let pointed = null; // the frame that the user is moving, which the other one follows

/** The address of a component: "Goal bar" is "goal-bar", which is also its class. */
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");

// A frame has its mode in the address. The page has a choice, above its title.
const frameMode = new URLSearchParams(location.search).get("mode");
if (frameMode) {
  root.style.colorScheme = frameMode;
  startCatalog();
} else {
  document.body.prepend(modes);
  wide.addEventListener("change", showModes);
  addEventListener("hashchange", () => {
    for (const { contentWindow: view } of frames.children) goTo(view, location.hash);
  });
  showModes();
}

/** The choice of the mode. Both at the same time are the default when there is room for them. */
function showModes() {
  const options = wide.matches ? [...MODES, BOTH] : MODES;
  const saved = localStorage.getItem(KEY) ?? BOTH.value;
  const mode = options.some(({ value }) => value === saved) ? saved : "device";
  modes.replaceChildren(
    createDropdown("Mode", options, mode, (chosen) => {
      localStorage.setItem(KEY, chosen);
      showMode(chosen);
    }),
  );
  showMode(mode);
}

function showMode(mode) {
  const isBoth = mode === BOTH.value;
  root.style.colorScheme = isBoth || mode === "device" ? "" : mode;
  document.body.classList.toggle("both", isBoth);
  if (isBoth) {
    if (frames.isConnected) return;
    frames.replaceChildren(createFrame("light"), createFrame("dark"));
    modes.after(frames);
    return;
  }
  const hadFrames = frames.isConnected;
  frames.replaceChildren();
  frames.remove();
  if (!isStarted) startCatalog();
  else if (hadFrames) dispatchEvent(new Event("hashchange")); // they can be in another component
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
      if (pointed === frame) other().scrollTo(0, view.scrollY);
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

/** Every name, with a search. A tap opens the component. */
function showNames() {
  const items = SECTIONS.flatMap((section) =>
    section.components.map(({ name, use }) => ({ name, note: use, section })),
  );
  const table = createSearchTable(
    "component",
    ({ name, note, section }) =>
      createTableLine({
        title: name,
        value: element("span", "note", section.text),
        note,
        onOpen: () => (location.hash = `${section.name}/${slug(name)}`),
      }),
    { isPage: true },
  );
  table.show(items);
  return table.node;
}

/** The components of a section. `value` is the one of the address, if it has one. */
function showComponents(components, value) {
  const nodes = components.map(createComponent);
  // After the page is shown, which goes to its top
  setTimeout(() => nodes.find(({ id }) => id === value)?.scrollIntoView());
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
