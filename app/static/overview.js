import { api } from "./shared/api.js";
import {
  createActionItem,
  createActionList,
  createCheckbox,
  createHeading,
  createIconButton,
  createPageMessage,
  createProblemMessage,
  createTile,
  createTiles,
  element,
  sendFromPage,
} from "./shared/dom.js";
import { fullDate, number } from "./shared/format.js";
import { addItem } from "./items.js";

/** EXAMPLE: the main page, with Tiles and an Action list with checkboxes. */
export async function showOverview(reload) {
  const [overview, items] = await Promise.all([api("overview"), api("items")]);
  const add = createIconButton("add", "New item", () => addItem(reload));
  return element(
    "div",
    "",
    createSummary(overview),
    createHeading("h2", "Items", add),
    createChecklist(items),
  );
}

function createSummary({ entries, average, latest, latest_day: latestDay }) {
  if (!entries) return createPageMessage("empty", "There is no data yet.");
  return createTiles(
    createTile("Latest", number(latest, 1), fullDate(latestDay)),
    createTile("Average", number(average, 1)),
    createTile("Entries", number(entries)),
  );
}

function createChecklist(items) {
  if (!items.length) return createPageMessage("empty", "There are no items yet.");
  const problem = createProblemMessage();
  const rows = items.map((item) => {
    const save = (done) =>
      sendFromPage(
        () => api(`items/${item.id}/done`, { method: "PUT", body: { done } }),
        problem,
        item.name,
      );
    const check = createCheckbox(`${item.name}: done`, item.done, save);
    return createActionItem(item.name, "", [], check);
  });
  return element("section", "", problem, createActionList(...rows));
}
