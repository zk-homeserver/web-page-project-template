import { api, loadForDialog } from "./shared/api.js";
import {
  createEntries,
  createEntry,
  createRow,
  dateField,
  element,
  iconButton,
  numberInput,
  openFromPage,
  saveButton,
  showDialog,
} from "./shared/dom.js";
import { fullDate, number, today } from "./shared/format.js";

/** EXAMPLE: a page with a list to edit. */
export async function showEntries(reload) {
  const entries = await api("entries");
  if (!entries.length) return element("p", "note", "There are no entries yet");
  const rows = entries.map(({ day, value }) => {
    const edit = () => openFromPage(() => openEntry(day), reload);
    const buttons = [iconButton("edit", `Edit ${fullDate(day)}`, edit)];
    return createRow(number(value, 1), fullDate(day), buttons);
  });
  return element("ol", "list", ...rows);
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
    ({ icons, send }) => {
      let day = existingDay ?? today();
      const value = numberInput(entry?.value);
      value.required = true;
      value.autofocus = !entry;
      const form = element(
        "form",
        "form",
        entry ? null : dateField("Date", day, (newDay) => (day = newDay)),
        createEntries("", [createEntry("Value", value)]),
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

      if (entry) icons.append(iconButton("delete", "Delete entry", remove));
      icons.append(saveButton("Save entry", form));
      return [form];
    },
    entry && fullDate(entry.day),
  );
}
