import { api } from "./api.js";
import { element } from "./dom.js";
import { fullDate, number } from "./format.js";

const tile = (title, value, note) =>
  element(
    "div",
    "tile",
    element("div", "label", title),
    element("div", "value", value),
    note && element("div", "note", note),
  );

/** EXAMPLE: the main page. */
export async function showOverview() {
  const { entries, average, latest, latest_day: latestDay } = await api("overview");
  if (!entries) return element("p", "note", "There is no data yet");
  return element(
    "section",
    "tiles",
    tile("Latest", number(latest, 1), fullDate(latestDay)),
    tile("Average", number(average, 1)),
    tile("Entries", number(entries)),
  );
}
