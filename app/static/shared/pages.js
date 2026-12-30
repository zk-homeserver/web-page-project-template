import { forgetDialog } from "./api.js";
import { addressDay, createDayPicker, dayAddress } from "./day.js";
import { createButton, createPageMessage, element } from "./dom.js";
import { today } from "./format.js";
import { createAdminMenu, createTabs, createTitleBar, showCurrent } from "./page.js";

const content = document.getElementById("content");

const pages = new Map(); // by their name in the address, which is "" for the main one
const dayPicker = createDayPicker(moveToDay, typeDay);
const pageName = element("h2", "page-name"); // the one of a page of the menu
const pageAction = element("div", "page-action"); // its main button
let tabBar, adminMenu, bar; // from startPages()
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
 * - `hasDay` is true in a page that loads again for each day. The Day picker is then in the place of
 *   the tabs, and `show` receives the day, which is today if the address has none.
 */
export function startPages({ title, main, tabs = [], admin = [], others = [] }) {
  document.title = title;
  for (const page of [{ ...main, name: "" }, ...tabs, ...admin, ...others]) {
    pages.set(page.name, page);
  }
  adminMenu = createAdminMenu(admin);
  tabBar = createTabs(tabs);
  bar = element("div", "page-bar", dayPicker.node, tabBar, pageName, pageAction);
  content.before(createTitleBar(title, admin.length ? adminMenu : null), bar);
  addEventListener("hashchange", changePage);
  document.addEventListener("visibilitychange", openPageOfToday);
  openPage();
}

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
 * single step of the back button. The Day picker already has the day, and is not changed while it is
 * typed.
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
  const adminPage = showCurrent(adminMenu.menu, name)?.textContent ?? "";
  adminMenu.button.setAttribute("aria-current", adminPage ? "page" : "false");
  dayPicker.node.hidden = !hasDay;
  pageName.hidden = !adminPage || hasDay;
  pageName.textContent = adminPage;
  tabBar.hidden = Boolean(adminPage) || hasDay || !tabBar.childElementCount;
  pageAction.hidden = !action; // or else it still takes its gap
  pageAction.replaceChildren(action?.(openPage, value) ?? "");
  bar.hidden = [...bar.children].every((part) => part.hidden);
  showCurrent(tabBar, name); // once it is in sight, because it may scroll
}

/** Open the page of the address. Its day also goes to the Day picker, which can have an old one. */
async function openPage() {
  const { page, value } = readAddress();
  if (page.hasDay) dayPicker.setDay(value);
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
  content.inert = true;
  if (!content.hasChildNodes()) content.append(createPageMessage("loading", "Loading…"));
  try {
    const node = await page.show(openPage, value);
    if (load !== latestPage) return;
    content.replaceChildren(node);
  } catch (error) {
    if (load !== latestPage) return;
    const retry = createButton("Try again", openPage);
    content.replaceChildren(createPageMessage("error", error.message, retry));
  } finally {
    if (load === latestPage) content.inert = false;
  }
}

/** The address is the one of another page. */
async function changePage() {
  forgetDialog();
  document.querySelectorAll("dialog").forEach((dialog) => dialog.close());
  if (adminMenu.menu.isConnected) adminMenu.menu.togglePopover(false);
  await openPage();
  scrollTo(0, 0);
}

/** The page can stay open until the next day. */
function openPageOfToday() {
  const isOld = !document.hidden && latestDay !== today();
  if (isOld && !document.querySelector("dialog")) openPage();
}
