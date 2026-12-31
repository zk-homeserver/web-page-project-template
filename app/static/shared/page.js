import { createIconButton, element, icon, openDialog } from "./dom.js";

/** A link to a page, by its name in the address. The one of the main page is "". */
const createLink = (name, ...children) =>
  Object.assign(element("a", "", ...children), { href: `#${name}` });

const createMainTitle = (text) => element("h1", "", createLink("", text));

/**
 * The Main title, which opens the main page, and the home icon, which goes to the home page of the
 * server, one level above. `mainMenu` is what `createMainMenu()` returns, if there is one.
 */
export function createTitleBar(mainTitle, mainMenu) {
  // The catalog has two pages side by side, each one in a frame.
  const home = Object.assign(element("a", "home", icon("home")), { href: "../", target: "_top" });
  home.setAttribute("aria-label", "Home");
  home.title = "Home";
  return element("header", "title-bar", createMainTitle(mainTitle), mainMenu, home);
}

/** The button that opens the Side bar, which `createSideBar()` makes. */
export function createMainMenu(sideBar) {
  const open = () => {
    sideBar.style.top = `${scrollY}px`; // it is part of the page, which does not scroll while it is open
    openDialog(sideBar);
    button.setAttribute("aria-expanded", "true");
  };
  const button = createIconButton("menu", "Menu", open, "main-menu");
  button.setAttribute("aria-expanded", "false");
  sideBar.addEventListener("close", () => {
    sideBar.remove();
    button.setAttribute("aria-expanded", "false");
  });
  return button;
}

/**
 * The Main title with the icon of the page, and below it a link to each page, to go from one to another.
 * Each page is { name, title, note }, and `note` is a less important text, such as what the page has.
 *
 * It is a dialog that covers the screen, and what is seen as the bar is inside of it.
 */
export function createSideBar(mainTitle, pages) {
  const links = pages.map(({ name, title, note }) =>
    createLink(name, element("span", "", title), note && element("span", "note", note)),
  );
  const { href } = document.querySelector('link[rel="icon"]');
  const favicon = Object.assign(element("img"), { src: href, alt: "" });
  const top = element("header", "", createMainTitle(mainTitle), favicon);
  const bar = element("div", "", top, element("nav", "", ...links));
  const sideBar = element("dialog", "side-bar", bar);
  sideBar.setAttribute("aria-label", "Menu");
  sideBar.addEventListener("click", ({ target }) => {
    if (target === sideBar || target.closest("a")) sideBar.close();
  });
  return sideBar;
}

/** Mark the page that is open in the Side bar. */
export function showCurrentPage(sideBar, name) {
  for (const link of sideBar.querySelectorAll("nav > a")) {
    const isOpen = link.getAttribute("href") === `#${name}`;
    link.setAttribute("aria-current", isOpen ? "page" : "false");
  }
}

/**
 * The parts of a page, below its Title, where only one is open. Each one is { name, text }, where
 * `name` is its address, such as "entries/week", and `current` is the one that is open. The ones that do
 * not fit are reached with a swipe.
 */
export function createTabs(tabs, current) {
  const links = tabs.map(({ name, text }) => createLink(name, text));
  const list = element("nav", "tabs", ...links);
  const open = links[tabs.findIndex(({ name }) => name === current)];
  open?.setAttribute("aria-current", "page");
  // With more than fit, the open one has to be in sight. Its place is not known until it is shown.
  requestAnimationFrame(() => {
    if (open) list.scrollLeft = open.offsetLeft - (list.clientWidth - open.offsetWidth) / 2;
  });
  return list;
}
