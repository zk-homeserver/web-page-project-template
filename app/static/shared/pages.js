import { forgetDialog } from "./api.js";
import { addressDay, createDatePicker, dayAddress } from "./day.js";
import { createButton, createPageMessage, createTitle, element } from "./dom.js";
import { today } from "./format.js";
import {
  createMainMenu,
  createTabs,
  createTitleBar,
  keepAtTop,
} from "./page.js";

const content = document.getElementById("content");

const allPages = new Map(); // by their name in the address, which is "" for the main one
const datePicker = createDatePicker(moveToDay, typeDay);
const titlePlace = element("div");
const tabsPlace = element("div");
let mainMenu; // from startPages(), if there is more than one page
let isDayTyped = false; // whether the field of the day changed the address since the page was opened
let latestPage = 0;
let latestChange = 0;
let latestDay; // when the page was loaded

/**
 * Show the pages of a project. `mainTitle` is its name, which opens the page `main`. `pages` are the
 * ones in the Main menu, and `others` the ones that only open from another page, such as the one of an
 * item. Without `pages`, there is no Main menu.
 *
 * Each page is { name, title, note, show, action, tabs, hasDay }:
 *
 * - `name` is in the address after "#", such as "#entries", so the page survives a reload. The main
 *   page has none.
 * - `title` is its Title, and its text in the Main menu. The ones of `pages` always have it. The main
 *   page is only in the Main menu if it has one.
 * - `note` is a less important text below it, only in the Main menu. It can say what the page has.
 *   Without it, a page with tabs has their names there.
 * - `show` returns what the page shows. It receives a function that loads the page again, for after
 *   a change, and what the address has after the name, such as the id in "#entries/12", or "".
 * - `action` returns the main button of the page, at the right of its Title. It receives the same as
 *   `show`. It can be left out.
 * - `tabs` are the parts of the page, each one as { name, text, show }, and then the page has no
 *   `show`. The first one opens with the page, and the address of another one is "#entries/week".
 * - `hasDay` is true in a page that loads again for each day. The Date picker is then below its Title,
 *   and `show` receives the day, which is today if the address has none.
 */
export function startPages({ mainTitle, main, pages = [], others = [] }) {
  document.title = mainTitle;
  const mainPage = { ...main, name: "" };
  for (const page of [mainPage, ...pages, ...others]) {
    // The main button is in the Title, and the Tabs are always below one.
    if (!page.title && (pages.includes(page) || page.action || page.tabs)) {
      throw new Error(`The page "${page.name}" needs a title.`);
    }
    allPages.set(page.name, page);
  }
  if (pages.length) {
    const inMenu = main.title ? [mainPage, ...pages] : pages;
    mainMenu = createMainMenu(
      mainTitle,
      inMenu.map(({ name, title, note, tabs = [] }) => ({
        name,
        title,
        note: note ?? tabs.map(({ text }) => text).join(", "),
      })),
    );
  }
  const titleBar = createTitleBar(mainTitle, mainMenu?.button);
  content.before(keepAtTop(titleBar, titlePlace), datePicker.node, tabsPlace);
  addEventListener("hashchange", changePage);
  document.addEventListener("visibilitychange", openPageOfToday);
  openPage();
}

/** The page of the address, its tab if it has them, and what is after their names. */
function readAddress() {
  const [name, ...rest] = location.hash.slice(1).split("/");
  const page = allPages.get(name) ?? allPages.get("");
  const parts = allPages.has(name) ? rest : [];
  let tab = null;
  if (page.tabs) {
    const tabName = parts.shift();
    tab = page.tabs.find((other) => other.name === tabName) ?? page.tabs[0];
  }
  const [value = ""] = parts;
  return { page, tab, value: page.hasDay ? addressDay(value) : value };
}

const addressOf = (page, tab) => (tab ? `${page.name}/${tab.name}` : page.name);

/** The address of the open page with another day */
function addressWithDay(day) {
  const { page, tab } = readAddress();
  return dayAddress(addressOf(page, tab), day);
}

/** The arrows. The address does not change if the page of today is still open on the next day. */
function moveToDay(day) {
  const { hash } = location;
  location.hash = addressWithDay(day);
  if (location.hash === hash) openPage();
}

/**
 * The field. A browser sends a day for each digit that leaves a valid date, and all of them are a
 * single step of the back button. The Date picker already has the day, and is not changed while it is
 * typed.
 */
function typeDay(day) {
  const address = addressWithDay(day);
  if (isDayTyped) history.replaceState(null, "", address);
  else history.pushState(null, "", address);
  isDayTyped = true;
  forgetDialog(); // there is no "hashchange" here
  loadPage();
}

/** What is above the content: the Title, the Date picker and the Tabs, always in this order. */
function showTop({ page, tab, value }) {
  const { title, action, tabs, hasDay } = page;
  mainMenu?.setCurrent(page.name);
  if (title) titlePlace.replaceChildren(createTitle(title, action?.(openPage, value)));
  titlePlace.inert = !title; // until the page is loaded, it is the one of the page before
  datePicker.node.hidden = !hasDay;
  const hadFocus = tabsPlace.contains(document.activeElement);
  tabsPlace.replaceChildren(tab ? createPageTabs() : "");
  if (hadFocus) tabsPlace.querySelector("[aria-current]")?.focus();

  function createPageTabs() {
    // Another tab keeps the day.
    const addressOfTab = (other) =>
      hasDay ? dayAddress(addressOf(page, other), value).slice(1) : addressOf(page, other);
    const links = tabs.map((other) => ({ name: addressOfTab(other), text: other.text }));
    return createTabs(links, addressOfTab(tab));
  }
}

/** Open the page of the address. Its day also goes to the Date picker, which can have an old one. */
async function openPage() {
  const { page, value } = readAddress();
  if (page.hasDay) datePicker.setDay(value);
  isDayTyped = false;
  await loadPage();
}

/** Load the page of the address and show it, unless another one was opened in the meantime. */
async function loadPage() {
  const load = ++latestPage;
  const address = readAddress();
  latestDay = today();
  showTop(address);
  // Without `inert`, a change in the old content could be too late to be in the new one.
  content.inert = true;
  if (!content.hasChildNodes()) content.append(createPageMessage("loading", "Loading…"));
  try {
    const node = await (address.tab ?? address.page).show(openPage, address.value);
    if (load !== latestPage) return;
    // A page whose name is in the data makes its own Title, which goes where the others are.
    if (!address.page.title) titlePlace.replaceChildren(node.querySelector(":scope > .title") ?? "");
    content.replaceChildren(node);
  } catch (error) {
    if (load !== latestPage) return;
    if (!address.page.title) titlePlace.replaceChildren();
    const retry = createButton("Try again", openPage);
    content.replaceChildren(createPageMessage("error", error.message, retry));
  } finally {
    if (load === latestPage) content.inert = titlePlace.inert = false;
  }
}

/** The address is the one of another page. */
async function changePage() {
  forgetDialog();
  document.querySelectorAll("dialog").forEach((dialog) => dialog.close());
  const change = ++latestChange;
  await openPage();
  if (change === latestChange) scrollTo(0, 0); // a slow page can end after another one was opened
}

/** The page can stay open until the next day. */
function openPageOfToday() {
  const isOld = !document.hidden && latestDay !== today();
  if (isOld && !document.querySelector("dialog")) openPage();
}
