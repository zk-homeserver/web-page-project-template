import { api, loadForDialog } from "./shared/api.js";
import {
  createActionItem,
  createActionList,
  createDateField,
  createEntry,
  createIconButton,
  createInputList,
  createNumberInput,
  createPageMessage,
  createSaveButton,
  element,
  openFromPage,
  showDialog,
} from "./shared/dom.js";
import { fullDate, number, today } from "./shared/format.js";

/** EXAMPLE: a page with a list to edit. */
export async function showEntries(reload) {
  const entries = await api("entries");
  if (!entries.length) return createPageMessage("empty", "There are no entries yet.");
  const rows = entries.map(({ day, value }) => {
    const edit = () => openFromPage(() => openEntry(day), reload);
    const buttons = [createIconButton("edit", `Edit ${fullDate(day)}`, edit)];
    return createActionItem(number(value, 1), fullDate(day), buttons);
  });
  return createActionList(...rows);
}

/** The "+" of that page. */
export const addEntry = (reload) => openFromPage(openEntry, reload, true);

/**
 * Add an entry, or change or delete the one of a day, which is loaded again: the one of the list can
 * be old, and would replace what was changed on another device.
 */
async function openEntry(existingDay) {
  const entries = await loadForDialog(async () => (existingDay ? api("entries") : []));
  if (!entries) return;
  const entry = entries.find((other) => other.day === existingDay);
  if (existingDay && !entry) throw new Error("This does not exist any more.");
  return showDialog(
    entry ? "Edit entry" : "New entry",
    ({ bottomBar, send }) => {
      let day = existingDay ?? today();
      const value = createNumberInput(entry?.value);
      value.required = true;
      value.autofocus = !entry;
      const form = element(
        "form",
        "form",
        entry ? null : createDateField("Date", day, (newDay) => (day = newDay)),
        createInputList("", [createEntry("Value", value)]),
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

      if (entry) bottomBar.append(createIconButton("delete", "Delete entry", remove));
      bottomBar.append(createSaveButton("Save entry", form));
      return [form];
    },
    entry && fullDate(entry.day),
  );
}
