import { createIconButton, createPageMessage, createSearchBar, element } from "./dom.js";
import { matches } from "./format.js";
import { makeSwipeable } from "./swipe.js";

// Safari only knows that a line is being tapped, for its color, if something listens to the touches.
document.addEventListener("touchstart", () => {}, { passive: true });

/**
 * A line for each item, which `createTableLine()` makes, or `empty` if there is none. A Goal bar is
 * also a line.
 */
export const createTable = (lines, empty = "There is nothing yet.") =>
  lines.length ? element("div", "table", ...lines) : createPageMessage("empty", empty);

/**
 * A line of a table: its title and its value, with a note below. All but the title is optional:
 *
 * - `noteValue` is a second text at the right of the note, also when there is no note.
 * - `check` is a checkbox at the left, from `createCheckbox()`. The text is muted while it is off.
 * - `onOpen` makes the rest of the line a button, for example to open the item in a dialog.
 * - `onRemove` lets the user delete it with a swipe to the left, which asks `question` first. If it
 *   returns false, the line stays.
 */
export function createTableLine({
  title,
  value,
  note,
  noteValue,
  check,
  onOpen,
  onRemove,
  question,
}) {
  const text = element(
    onOpen ? "button" : "div",
    "open",
    element("span", "", title),
    value && element("span", "value", value),
    note && element("span", "note", note),
    noteValue && element("span", "note value", noteValue),
  );
  if (onOpen) {
    text.type = "button";
    text.addEventListener("click", onOpen);
  }
  const line = element("div", "table-line", element("div", "front", check, text));
  if (onRemove) {
    const name = text.firstElementChild.textContent.trim(); // the title can be an element
    line.append(createIconButton("delete", `Delete ${name}`));
    makeSwipeable(line, question ?? `Delete ${name}?`, onRemove);
  }
  return line;
}

/**
 * A table with a Search bar above it, by the `name` of the items and their `note`, if they have one.
 * `kind` is what it has, such as "item", and `toLine` makes the line of one. Its `show` receives all
 * the items, once they are loaded. `action` is a button at the right of the search, such as a "+".
 *
 * With `isPage`, the browser keeps the search with the address of the page, so it is still there
 * after a change, a reload or the back button.
 */
export function createSearchTable(kind, toLine, { isPage = false, action } = {}) {
  const result = element("div");
  let search = (isPage && history.state?.search) || "";
  let items = null; // until they are loaded

  function show(newItems) {
    items = newItems;
    const found = items.filter(({ name, note = "" }) => matches(search, `${name} ${note}`));
    const text = items.length ? `There is no ${kind} with this name.` : `There are no ${kind}s yet.`;
    result.replaceChildren(createTable(found.map(toLine), text));
  }

  function onSearch(text) {
    search = text;
    if (items) show(items);
    if (isPage) history.replaceState({ ...history.state, search }, "");
  }

  const filters = element("div", "filters", createSearchBar("Search", onSearch, search), action);
  return { node: element("div", "", filters, result), show };
}
