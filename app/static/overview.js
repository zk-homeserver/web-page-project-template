import { api } from "./shared/api.js";
import {
  createCheckbox,
  createHeading,
  createRow,
  element,
  iconButton,
  problemText,
  sendFromPage,
} from "./shared/dom.js";
import { fullDate, number } from "./shared/format.js";
import { addItem } from "./items.js";

const tile = (title, value, note) =>
  element(
    "div",
    "tile",
    element("div", "label", title),
    element("div", "value", value),
    note && element("div", "note", note),
  );

/** EXAMPLE: the main page, with tiles and a section with checkboxes. */
export async function showOverview(reload) {
  const [overview, items] = await Promise.all([api("overview"), api("items")]);
  const add = iconButton("add", "New item", () => addItem(reload));
  return element(
    "div",
    "",
    createTiles(overview),
    createHeading("h2", "Items", add),
    createChecklist(items),
  );
}

function createTiles({ entries, average, latest, latest_day: latestDay }) {
  if (!entries) return element("p", "note", "There is no data yet");
  return element(
    "section",
    "tiles",
    tile("Latest", number(latest, 1), fullDate(latestDay)),
    tile("Average", number(average, 1)),
    tile("Entries", number(entries)),
  );
}

function createChecklist(items) {
  if (!items.length) return element("p", "note", "There are no items yet");
  const problem = problemText();
  const rows = items.map((item) => {
    const save = (done) =>
      sendFromPage(
        () => api(`items/${item.id}/done`, { method: "PUT", body: { done } }),
        problem,
        item.name,
      );
    return createRow(item.name, "", [], createCheckbox(`${item.name}: done`, item.done, save));
  });
  return element("section", "", problem, element("ol", "list", ...rows));
}
