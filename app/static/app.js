import { forgetDialog } from "./api.js";
import { button, element, iconButton } from "./dom.js";
import { addEntry, showEntries } from "./entries.js";
import { isDay, today } from "./format.js";
import { addItem, showItems } from "./items.js";
import { showOverview } from "./overview.js";
import { showStyles } from "./styles.js";

const $ = (id) => document.getElementById(id);

/**
 * Each page is in the address after "#", such as "#entries", so it survives a reload. The first one
 * is the main page, which the title opens. A page returns what it shows. It receives `openPage`, to
 * load it again after a change, and the day of the address, which is today if it does not have one.
 */
// EXAMPLE: replace with this project's pages. Each one also has its link in index.html.
const PAGES = { "": showOverview, entries: showEntries, items: showItems, styles: showStyles };

/** The button at the right of the tabs, or of the name of the page, for the pages that have one. */
const ACTIONS = {
  entries: () => iconButton("add", "New entry", () => addEntry(openPage), "primary"),
  items: () => iconButton("add", "New item", () => addItem(openPage), "primary"),
};

let latestPage = 0;
let latestDay; // when the page was loaded

/** The page of the address, and its day, such as "#styles/2026-12-05". */
function readAddress() {
  const [name, day] = location.hash.slice(1).split("/");
  return { name: Object.hasOwn(PAGES, name) ? name : "", day: isDay(day) ? day : today() };
}

/** Show which page is open. One of the admin menu has its name in the place of the tabs. */
function showTabs(name) {
  let adminPage = "";
  document.querySelectorAll("#tabs a, #admin-menu a").forEach((link) => {
    const isOpen = link.hash === `#${name}`;
    link.setAttribute("aria-current", isOpen ? "page" : "false");
    if (isOpen && link.closest("#admin-menu")) adminPage = link.textContent;
  });
  $("admin").setAttribute("aria-current", adminPage ? "page" : "false");
  $("tabs").hidden = Boolean(adminPage);
  $("page-title").hidden = !adminPage;
  $("page-title").textContent = adminPage;
  $("action").hidden = !ACTIONS[name]; // or else it still takes its gap
  $("action").replaceChildren(ACTIONS[name]?.() ?? "");
}

/** Load a page and show it, unless another one was opened in the meantime. */
async function openPage() {
  const page = ++latestPage;
  const { name, day } = readAddress();
  latestDay = today();
  showTabs(name);
  // Without `inert`, a change in the old content could be too late to be in the new one.
  $("content").inert = true;
  try {
    const content = await PAGES[name](openPage, day);
    if (page !== latestPage) return;
    $("content").replaceChildren(content);
    $("message").hidden = true;
  } catch (error) {
    if (page !== latestPage) return;
    $("content").replaceChildren();
    $("message").replaceChildren(element("p", "", error.message), button("Try again", openPage));
    $("message").hidden = false;
  } finally {
    if (page === latestPage) $("content").inert = false;
  }
}

addEventListener("hashchange", async () => {
  forgetDialog();
  document.querySelectorAll("dialog").forEach((dialog) => dialog.close());
  $("admin-menu").togglePopover(false);
  await openPage();
  scrollTo(0, 0);
});

// The page can stay open until the next day.
document.addEventListener("visibilitychange", () => {
  const isOld = !document.hidden && latestDay !== today();
  if (isOld && !document.querySelector("dialog")) openPage();
});

$("admin-menu").addEventListener("beforetoggle", ({ currentTarget: menu }) => {
  const { right, bottom } = $("admin").getBoundingClientRect();
  const page = document.documentElement.getBoundingClientRect(); // without the space of the scrollbar
  menu.style.right = `${page.right - right - 8}px`;
  menu.style.top = `${bottom + scrollY + 4}px`;
});
$("admin-menu").addEventListener("click", ({ currentTarget: menu }) => menu.hidePopover());

openPage();
