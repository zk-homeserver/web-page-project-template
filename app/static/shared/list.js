import {
  createButton,
  createIconButton,
  createPageMessage,
  createSearchBar,
  createSection,
  element,
} from "./dom.js";
import { matches } from "./format.js";
import { closePopover, isPopoverOpen, openPopover } from "./popover.js";
import { makeSortable } from "./sortable.js";
import { makeSwipeable } from "./swipe.js";

// Safari only knows that an item is being tapped, for its color, if something listens to the touches.
document.addEventListener("touchstart", () => {}, { passive: true });

/** The title of an item as a text, because it can be an element */
const nameOf = ({ title }) => title.textContent ?? title;

const isKnown = (text) => text != null && text !== ""; // a value can be the number 0

/**
 * A List. Each item is an object, where all but its `title` is optional:
 *
 * - `note` is a less important text below the title.
 * - `value` is at the right of the title, and `valueNote` at the right of the note, or alone there.
 * - `onOpen` makes the item a button, for example to open it in a dialog.
 * - `check` is a Checkbox at its left, from `createCheckbox()`, to select it.
 * - `actions` are the icon buttons of its menu, in this order: edit, swap and delete.
 * - `onRemove` lets the user delete it with a swipe to the left, which asks `question` first. If it
 *   returns false, the item stays.
 *
 * With `isGrouped`, the items are together in one surface, or else each one has its own.
 *
 * With `onMove`, the user can put them in order, with a handle at the left of each one. It receives the
 * same objects in their new order, and saves it. If it returns false or fails, they go back to the last
 * order that was saved.
 *
 * A Checkbox, a menu or a handle mean that the List is being edited, and then no item has a value.
 * `empty` is the text when there are no items.
 */
export function createList(items, { isGrouped = false, onMove, empty = "There is nothing yet." } = {}) {
  if (!items.length) return createPageMessage("empty", empty);
  const isEdited = onMove || items.some(({ check, actions }) => check || actions?.length);
  if (isEdited && items.some(({ value, valueNote }) => isKnown(value) || valueNote)) {
    throw new Error("The items of a List that is being edited have no value.");
  }
  const rows = items.map((item) => createItem(item, Boolean(onMove)));
  const list = element("ol", isGrouped ? "list grouped" : "list", ...rows);
  if (onMove) makeSortable(list, items, onMove);
  return list;
}

function createItem(item, isSortable) {
  const { title, note, value, valueNote, onOpen, check, actions, onRemove } = item;
  const name = nameOf(item);
  const texts = element(
    onOpen ? "button" : "div",
    "texts",
    element("span", "", title),
    isKnown(value) ? element("span", "value", value) : null,
    note && element("span", "note", note),
    valueNote && element("span", "note value", valueNote),
  );
  if (onOpen) {
    texts.type = "button";
    texts.addEventListener("click", onOpen);
  }
  const moves = `Move ${name}. Drag it, or use the up and down keys.`;
  const front = element(
    "div",
    "front",
    isSortable ? createIconButton("drag_handle", moves, null, "handle") : null,
    check,
    texts,
    actions?.length ? createActionsButton(name, actions) : null,
  );
  const row = element("li", "item", front);
  if (onRemove) {
    row.append(createIconButton("delete", `Delete ${name}`));
    makeSwipeable(row, item.question ?? `Delete ${name}?`, onRemove);
  }
  return row;
}

/** The button of an item that opens the menu with its actions. */
function createActionsButton(name, actions) {
  const button = createIconButton("arrow", `Actions of ${name}`);
  const menu = element("div", "", ...actions);
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", `Actions of ${name}`);
  button.setAttribute("aria-expanded", "false");

  function closeWithKeyboard() {
    button.focus(); // or else it would be nowhere
    closePopover();
  }

  button.addEventListener("click", ({ detail }) => {
    if (isPopoverOpen(button)) return closePopover();
    openPopover(button, menu);
    if (!detail) actions.find(({ disabled }) => !disabled)?.focus(); // the keyboard sends 0
  });
  // Before the action, which can ask something or open a dialog
  menu.addEventListener("click", ({ detail }) => (detail ? closePopover() : closeWithKeyboard()), true);
  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault(); // or else it also closes the dialog
    closeWithKeyboard();
  });
  menu.addEventListener("focusout", ({ relatedTarget }) => {
    const isInside = menu.contains(relatedTarget) || button.contains(relatedTarget);
    if (relatedTarget && !isInside && isPopoverOpen(button)) closePopover();
  });
  return button;
}

/**
 * A List with a Search bar above it, which only leaves the items with its text in their title or their
 * note. `kind` is what it has, such as "item". Its `show` receives all the items, as `createList()` has
 * them, once they are loaded. `action` is a button at the right of the search, such as a "+". Items with
 * the same `section`, which is a name, are together in a List of their own, below that name. `empty` is
 * the text when there are no items.
 *
 * With `isPage`, which is for a page and not for a dialog, the browser keeps the search with the address
 * of the page. So it is still there after a change, a reload or the back button.
 */
export function createSearchList(
  kind,
  { isGrouped = false, isPage = false, action, empty = `There are no ${kind}s yet.` } = {},
) {
  const result = element("div");
  let search = (isPage && history.state?.search) || "";
  let items = null; // until they are loaded

  function show(newItems) {
    items = newItems;
    const found = items.filter((item) => matches(search, `${nameOf(item)} ${item.note ?? ""}`));
    const noneText = items.length ? `There is no ${kind} with this name.` : empty;
    if (!found.length) return result.replaceChildren(createList(found, { empty: noneText }));
    const sections = Map.groupBy(found, ({ section }) => section);
    result.replaceChildren(
      ...[...sections].flatMap(([name, group]) => [
        name ? createSection(name) : "",
        createList(group, { isGrouped }),
      ]),
    );
  }

  function onSearch(text) {
    search = text;
    if (items) show(items);
    if (isPage) history.replaceState({ ...history.state, search }, "");
  }

  const filters = element("div", "filters", createSearchBar("Search", onSearch, search), action);
  return { node: element("div", "", filters, result), show };
}

const PAGE_SIZE = 50;

/**
 * How many items a page with a long List has to show, such as a history. It starts with 50, and "Load
 * more" adds 50 each time. The browser keeps it with the address of the page, so they are still there
 * after a change, a reload or the back button.
 */
export const loadedCount = () => history.state?.count ?? PAGE_SIZE;

/**
 * The button below a long List, which loads the page again with more items. Use it only when there are
 * more, so ask the API for one more than `loadedCount()`, and do not show that one.
 */
export function createLoadMore(reload) {
  const load = () => {
    button.disabled = true; // a second tap would add more
    history.replaceState({ ...history.state, count: loadedCount() + PAGE_SIZE }, "");
    reload();
  };
  const button = createButton("Load more", load, "load-more");
  return button;
}
