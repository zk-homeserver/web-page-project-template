import { button, element, iconButton } from "./dom.js";
import { addEntry, showEntries } from "./entries.js";
import { addItem, showItems } from "./items.js";
import { showOverview } from "./overview.js";

const $ = (id) => document.getElementById(id);

/**
 * Each page is in the address after "#", such as "#entries", so it survives a reload. The first one
 * is the main page, which the title opens. A page returns what it shows. It receives `openPage`, to
 * load it again after a change.
 */
// EXAMPLE: replace with this project's pages. Each one also has its link in index.html.
const PAGES = { "": showOverview, entries: showEntries, items: showItems };

/** The pages in the "Admin" menu. */
const ADMIN = { items: "Items" };

/** The button at the right of the tabs, for the pages that have one. */
const ACTIONS = {
  entries: () => iconButton("add", "New entry", () => addEntry(openPage), "primary"),
  items: () => iconButton("add", "New item", () => addItem(openPage), "primary"),
};

let latestPage = 0;

function readAddress() {
  const name = location.hash.slice(1);
  return Object.hasOwn(PAGES, name) ? name : "";
}

function showTabs(name) {
  document.querySelectorAll("nav a").forEach((link) => {
    link.setAttribute("aria-current", link.hash === `#${name}` ? "page" : "false");
  });
  $("admin").firstElementChild.textContent = ADMIN[name] ? `Admin - ${ADMIN[name]}` : "Admin";
  $("admin").setAttribute("aria-current", ADMIN[name] ? "page" : "false");
  $("action").replaceChildren(ACTIONS[name]?.() ?? "");
}

/** Load a page and show it, unless another one was opened in the meantime. */
async function openPage() {
  const page = ++latestPage;
  const name = readAddress();
  showTabs(name);
  $("content").classList.add("loading");
  try {
    const content = await PAGES[name](openPage);
    if (page !== latestPage) return;
    $("content").replaceChildren(content);
    $("message").hidden = true;
  } catch (error) {
    if (page !== latestPage) return;
    $("content").replaceChildren();
    $("message").replaceChildren(element("p", "", error.message), button("Try again", openPage));
    $("message").hidden = false;
  } finally {
    if (page === latestPage) $("content").classList.remove("loading");
  }
}

addEventListener("hashchange", async () => {
  document.querySelectorAll("dialog").forEach((dialog) => dialog.close());
  await openPage();
  scrollTo(0, 0);
});

$("admin-menu").addEventListener("beforetoggle", ({ currentTarget: menu }) => {
  const { left, bottom } = $("admin").getBoundingClientRect();
  menu.style.left = `${left + scrollX}px`;
  menu.style.top = `${bottom + scrollY + 4}px`;
});
$("admin-menu").addEventListener("click", ({ currentTarget: menu }) => menu.hidePopover());

openPage();
