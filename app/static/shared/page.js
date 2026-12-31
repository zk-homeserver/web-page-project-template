import { createIconButton, element, icon, openDialog } from "./dom.js";

/** A link to a page, by its name in the address. The one of the main page is "". */
const createLink = (name, ...children) =>
  Object.assign(element("a", "", ...children), { href: `#${name}` });

const createMainTitle = (text) => element("h1", "", createLink("", text));

/** The home icon, which goes to the home page of the server, one level above. */
function createHomeLink() {
  // The catalog has two pages side by side, each one in a frame.
  const home = Object.assign(element("a", "home", icon("home")), { href: "../", target: "_top" });
  home.setAttribute("aria-label", "Home");
  home.title = "Home";
  return home;
}

/**
 * The Main title, which opens the main page, and the Main menu, which `createMainMenu()` returns.
 * Without one, there is no Side bar, so the home icon is here.
 */
export const createTitleBar = (mainTitle, mainMenu = createHomeLink()) =>
  element("header", "title-bar", createMainTitle(mainTitle), mainMenu);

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
 * The Main title with the home icon, and below it a link to each page, to go from one to another. Each
 * page is { name, title, note }, and `note` is a less important text, such as what the page has.
 *
 * It is a dialog that covers the screen, and what is seen as the bar is inside of it.
 */
export function createSideBar(mainTitle, pages) {
  const links = pages.map(({ name, title, note }) =>
    createLink(name, element("span", "", title), note && element("span", "note", note)),
  );
  const top = element("header", "", createMainTitle(mainTitle), createHomeLink());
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

const TURN = 8; // pixels until it is a scroll to the other side, and not a finger that shakes

/**
 * What stays at the top when the rest scrolls: always `title`, which is the place of the Title, and the
 * Title bar only after scrolling up. style.css has how it moves.
 */
export function keepAtTop(titleBar, title) {
  const top = element("div", "page-top", titleBar, title);
  let last = 0; // where the page was when it last moved more than that
  addEventListener(
    "scroll",
    () => {
      // An iPhone goes past both ends, and comes back.
      const end = document.documentElement.scrollHeight - innerHeight;
      const place = Math.max(Math.min(scrollY, end), 0);
      if (Math.abs(place - last) < TURN) return;
      // While an item is moved to another place, the Title bar would cover it.
      top.classList.toggle("whole", place < last && !document.querySelector(".dragging"));
      last = place;
    },
    { passive: true },
  );
  // A long text takes more lines. What is scrolled into view is below all of it.
  const measure = new ResizeObserver(() => {
    top.style.setProperty("--title-bar", `${titleBar.offsetHeight}px`);
    document.documentElement.style.scrollPaddingTop = `${top.offsetHeight}px`;
  });
  measure.observe(titleBar);
  measure.observe(top);
  return top;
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
