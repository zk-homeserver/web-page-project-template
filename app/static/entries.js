import { api } from "./api.js";
import {
  createRow,
  dateField,
  element,
  field,
  iconButton,
  problemText,
  saveButton,
  showDialog,
} from "./dom.js";
import { fullDate, number, today } from "./format.js";

/** EXAMPLE: a page with a list to edit. */
export async function showEntries(reload) {
  const entries = await api("entries");
  if (!entries.length) return element("p", "note", "There are no entries yet");
  const rows = entries.map((entry) => {
    const edit = async () => (await editEntry(entry)) && reload();
    const buttons = [iconButton("edit", `Edit ${fullDate(entry.day)}`, edit)];
    return createRow(number(entry.value, 1), fullDate(entry.day), buttons);
  });
  return element("ol", "list", ...rows);
}

/** The "+" of that page. */
export async function addEntry(reload) {
  if (await editEntry()) reload();
}

/** Add an entry, or change or delete one that exists. The result is true if something changed. */
function editEntry(entry) {
  return showDialog(entry ? "Edit entry" : "New entry", ({ close, icons }) => {
    let day = entry?.day ?? today();
    const value = element("input");
    Object.assign(value, { type: "number", step: "any", required: true });
    value.value = entry?.value ?? "";
    value.inputMode = "decimal";
    value.autofocus = !entry;
    const problem = problemText();
    const form = element(
      "form",
      "form",
      entry
        ? element("p", "note", fullDate(day))
        : dateField("Date", day, (newDay) => (day = newDay)),
      field("Value", value),
    );

    async function send(request) {
      try {
        await api(`entries/${day}`, request);
        close(true);
      } catch (error) {
        problem.textContent = error.message;
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      send({ method: "PUT", body: { value: Number(value.value) } });
    });

    function remove() {
      if (confirm(`Delete the entry of ${fullDate(day)}?`)) send({ method: "DELETE" });
    }

    if (entry) icons.append(iconButton("delete", "Delete entry", remove));
    icons.append(saveButton("Save entry", form));
    return [problem, form];
  });
}
