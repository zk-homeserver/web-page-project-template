import { api, loadForDialog } from "./shared/api.js";
import {
  createDateField,
  createField,
  createIconButton,
  createNumberInput,
  createSaveButton,
  element,
  openFromPage,
  showDialog,
} from "./shared/dom.js";
import { fullDate, number, today } from "./shared/format.js";
import { createList, createLoadMore, loadedCount } from "./shared/list.js";

/** EXAMPLE: a page with a long List, where a tap opens an item. */
export async function showEntries(reload) {
  const count = loadedCount();
  const entries = await api(`entries?limit=${count + 1}`); // one more, to know if there are more
  const rows = entries.slice(0, count).map(({ day, value }) => ({
    title: fullDate(day),
    value: number(value, 1),
    onOpen: () => openFromPage(() => openEntry(day), reload),
  }));
  return element(
    "div",
    "",
    createList(rows, { isGrouped: true, empty: "There are no entries yet." }),
    entries.length > count ? createLoadMore(reload) : null,
  );
}

/** The "+" of that page. */
export const addEntry = (reload) => openFromPage(openEntry, reload, true);

/**
 * Add an entry, or change or delete the one of a day, which is loaded again: the one of the list can
 * be old, and would replace what was changed on another device.
 */
async function openEntry(existingDay) {
  const loaded = await loadForDialog(async () => (existingDay ? api(`entries/${existingDay}`) : {}));
  if (!loaded) return;
  const entry = existingDay ? loaded : null;
  return showDialog(
    entry ? "Edit entry" : "New entry",
    ({ toolBar, send }) => {
      let day = existingDay ?? today();
      const value = createNumberInput(entry?.value);
      value.required = true;
      value.autofocus = !entry;
      const form = element(
        "form",
        "form",
        entry ? null : createDateField("Date", day, (newDay) => (day = newDay)),
        createField("Value", value),
      );

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const request = { method: "PUT", body: { value: value.valueAsNumber } };
        send(() => api(`entries/${day}`, request));
      });

      function remove() {
        if (!confirm(`Delete the entry of ${fullDate(day)}?`)) return;
        send(() => api(`entries/${day}`, { method: "DELETE" }));
      }

      if (entry) toolBar.append(createIconButton("delete", "Delete entry", remove));
      toolBar.append(createSaveButton("Save entry", form));
      return [form];
    },
    entry && fullDate(entry.day),
  );
}
