import { createIconButton, element, icon, openDialog } from "./dom.js";
import { placeNextTo } from "./popover.js";

/** A link to a page, by its name in the address. The one of the main page is "". */
const createLink = (name, ...children) =>
  Object.assign(element("a", "", ...children), { href: `#${name}` });

/** The home icon, which goes to the home page of the server, one level above. */
function createHomeLink() {
  // The catalog has two pages side by side, each one in a frame.
  const home = Object.assign(element("a", "home", icon("home")), { href: "../", target: "_top" });
  home.setAttribute("aria-label", "Home");
  home.title = "Home";
  return home;
}

/**
 * The Main title, which opens the main page, and the button of the Main menu. Without one, the home icon
 * is here.
 */
export const createTitleBar = (mainTitle, menuButton = createHomeLink()) =>
  element("header", "title-bar", element("h1", "", createLink("", mainTitle)), menuButton);

/**
 * To go from one page to another: a button that opens a dialog below it, with the Main title, the home
 * icon, and a link to each page. Each page is { name, title, note }, and `note` is a less important text,
 * such as what the page has. It is as large as its texts need.
 *
 * It returns the `button`, and `setCurrent`, which receives the name of the page that is open.
 */
export function createMainMenu(mainTitle, pages) {
  const button = createIconButton("menu", "Menu", open, "menu-button");
  const links = pages.map(({ name, title, note }) =>
    createLink(name, element("span", "", title), note && element("span", "note", note)),
  );
  const title = element("h2", "", createLink("", mainTitle));
  const menu = element(
    "dialog",
    "main-menu",
    element("header", "dialog-header", title, createHomeLink()),
    element("nav", "", ...links),
  );
  menu.setAttribute("aria-label", "Menu");
  button.setAttribute("aria-expanded", "false");

  /** It ends where the icon does, and not the space around it. */
  function place() {
    const { top, bottom } = button.getBoundingClientRect();
    const { left, right } = button.firstElementChild.getBoundingClientRect();
    placeNextTo(menu, { left, right, top, bottom }, true);
  }

  function open() {
    openDialog(menu);
    place();
    addEventListener("resize", place);
    addEventListener("transitionend", place); // the Title bar can still be coming back
    button.setAttribute("aria-expanded", "true");
  }

  menu.addEventListener("close", () => {
    if (menu.open) return; // it was opened again before this event
    removeEventListener("resize", place);
    removeEventListener("transitionend", place);
    menu.remove();
    button.setAttribute("aria-expanded", "false");
  });
  menu.addEventListener("click", ({ target, clientX: x, clientY: y }) => {
    const { left, right, top, bottom } = menu.getBoundingClientRect();
    const isOutside = target === menu && (x < left || x > right || y < top || y > bottom);
    if (isOutside || target.closest("a")) menu.close();
  });

  function setCurrent(name) {
    pages.forEach((page, index) => {
      links[index].setAttribute("aria-current", page.name === name ? "page" : "false");
    });
  }

  return { button, setCurrent };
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
