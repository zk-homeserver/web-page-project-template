import { createIconButton, element, icon } from "./dom.js";

/** A link to a page, from its { name, text }. */
const createLink = ({ name, text }) => Object.assign(element("a", "", text), { href: `#${name}` });

/**
 * Mark the page that is open, in the Tabs or in the menu of the Admin menu. It returns its link, or
 * undefined if it is not there.
 */
export function showCurrent(node, name) {
  let current;
  for (const link of node.children) {
    const isOpen = link.hash === `#${name}`;
    link.setAttribute("aria-current", isOpen ? "page" : "false");
    if (isOpen) current = link;
  }
  // With more tabs than fit, the open one has to be in sight. This does not scroll the page.
  if (current) node.scrollLeft = current.offsetLeft - (node.clientWidth - current.offsetWidth) / 2;
  return current;
}

/** A link for each page that is used often. The ones that do not fit are reached with a swipe. */
export function createTabs(pages) {
  const node = element("nav", "tabs", ...pages.map(createLink));
  node.setAttribute("aria-label", "Sections");
  return node;
}

/** The admin button, and the menu that it opens, with the pages that are used less. */
export function createAdminMenu(pages) {
  const button = createIconButton("dns", "Admin", null, "admin-button");
  const menu = element("div", "admin-menu", ...pages.map(createLink));
  menu.popover = "auto";
  button.popoverTargetElement = menu;
  menu.addEventListener("beforetoggle", () => {
    const { right, bottom } = button.getBoundingClientRect();
    const page = document.documentElement.getBoundingClientRect(); // without its scrollbar
    menu.style.right = `${page.right - right - 8}px`;
    menu.style.top = `${bottom + scrollY + 4}px`;
  });
  menu.addEventListener("click", () => menu.hidePopover());
  return { button, menu };
}

/**
 * The title, which opens the main page, and the home icon, which goes to the home page of the server,
 * one level above. `adminMenu` is what `createAdminMenu()` returns, if there is one.
 */
export function createTitleBar(title, adminMenu) {
  const main = Object.assign(element("a", "", title), { href: "#" });
  // The catalog has two pages side by side, each one in a frame.
  const home = Object.assign(element("a", "home", icon("home")), { href: "../", target: "_top" });
  home.setAttribute("aria-label", "Home");
  home.title = "Home";
  return element(
    "header",
    "title-bar",
    element("h1", "", main),
    adminMenu?.button,
    adminMenu?.menu,
    home,
  );
}
