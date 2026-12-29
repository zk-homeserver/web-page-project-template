import { forgetDialog } from "./api.js";
import { addressDay, createDayRow, dayAddress } from "./day.js";
import { button, element } from "./dom.js";
import { today } from "./format.js";

const $ = (id) => document.getElementById(id);

const pages = new Map(); // by their name in the address, which is "" for the main one
const dayRow = createDayRow(moveToDay, typeDay);
let isDayTyped = false; // whether the field of the day changed the address since the page was opened
let latestPage = 0;
let latestDay; // when the page was loaded

/**
 * Show the pages of a project. `title` is its name, which opens the page `main`. `tabs` are the
 * pages that are used often, `admin` the ones in the menu of the admin button, and `others` the ones
 * that only open from another page, such as the one of an item. A project can have none of them, and
 * then what is only for them is not shown.
 *
 * Each page is { name, text, show, action, hasDay }:
 *
 * - `name` is in the address after "#", such as "#entries", so the page survives a reload.
 * - `text` is what the user sees in its tab or in the menu. The others and the main page have none,
 *   and the main page has no name either.
 * - `show` returns what the page shows. It receives a function that loads the page again, for after
 *   a change, and what the address has after the name, such as the id in "#entries/12", or "".
 * - `action` returns the main button of the page, at the right of the tabs or of the name of the
 *   page. It receives the same as `show`. It can be left out.
 * - `hasDay` is true in a page that loads again for each day. The row of the day is then in the place
 *   of the tabs, and `show` receives the day, which is today if the address has none.
 */
export function startPages({ title, main, tabs = [], admin = [], others = [] }) {
  document.title = title;
  $("title").textContent = title;
  for (const page of [{ ...main, name: "" }, ...tabs, ...admin, ...others]) {
    pages.set(page.name, page);
  }
  $("bar").prepend(dayRow.node);
  $("tabs").append(...tabs.map(createLink));
  $("admin-menu").append(...admin.map(createLink));
  $("admin").hidden = !admin.length;
  openPage();
}

const createLink = ({ name, text }) => Object.assign(element("a", "", text), { href: `#${name}` });

/** The page of the address, and what is after its name. */
function readAddress() {
  const [name, rest = ""] = location.hash.slice(1).split("/");
  const page = pages.get(name) ?? pages.get("");
  const value = pages.has(name) ? rest : "";
  return { page, value: page.hasDay ? addressDay(value) : value };
}

/** The arrows. The address does not change if the page of today is still open on the next day. */
function moveToDay(day) {
  const { hash } = location;
  location.hash = dayAddress(readAddress().page.name, day);
  if (location.hash === hash) openPage();
}

/**
 * The field. A browser sends a day for each digit that leaves a valid date, and all of them are a
 * single step of the back button. The row already has the day, and is not changed while it is typed.
 */
function typeDay(day) {
  const address = dayAddress(readAddress().page.name, day);
  if (isDayTyped) history.replaceState(null, "", address);
  else history.pushState(null, "", address);
  isDayTyped = true;
  forgetDialog(); // there is no "hashchange" here
  loadPage();
}

/** Show which page is open. The name of one of the menu, or the day, is in the place of the tabs. */
function showBar({ name, action, hasDay = false }, value) {
  let adminPage = "";
  document.querySelectorAll("#tabs a, #admin-menu a").forEach((link) => {
    const isOpen = link.hash === `#${name}`;
    link.setAttribute("aria-current", isOpen ? "page" : "false");
    if (isOpen && link.closest("#admin-menu")) adminPage = link.textContent;
  });
  $("admin").setAttribute("aria-current", adminPage ? "page" : "false");
  dayRow.node.hidden = !hasDay;
  $("page-title").hidden = !adminPage || hasDay;
  $("page-title").textContent = adminPage;
  $("tabs").hidden = Boolean(adminPage) || hasDay || !$("tabs").childElementCount;
  $("action").hidden = !action; // or else it still takes its gap
  $("action").replaceChildren(action?.(openPage, value) ?? "");
  $("bar").hidden = [...$("bar").children].every((part) => part.hidden);
}

/** Open the page of the address. Its day also goes to the row, which can have an old one. */
async function openPage() {
  const { page, value } = readAddress();
  if (page.hasDay) dayRow.setDay(value);
  isDayTyped = false;
  await loadPage();
}

/** Load the page of the address and show it, unless another one was opened in the meantime. */
async function loadPage() {
  const load = ++latestPage;
  const { page, value } = readAddress();
  latestDay = today();
  showBar(page, value);
  // Without `inert`, a change in the old content could be too late to be in the new one.
  $("content").inert = true;
  try {
    const content = await page.show(openPage, value);
    if (load !== latestPage) return;
    $("content").replaceChildren(content);
    $("message").hidden = true;
  } catch (error) {
    if (load !== latestPage) return;
    $("content").replaceChildren();
    $("message").replaceChildren(element("p", "", error.message), button("Try again", openPage));
    $("message").hidden = false;
  } finally {
    if (load === latestPage) $("content").inert = false;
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
