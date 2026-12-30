import { api, loadForDialog } from "./shared/api.js";
import {
  createActionItem,
  createField,
  createIconButton,
  createNameInput,
  createPageMessage,
  createProblemMessage,
  createSaveButton,
  element,
  newId,
  openFromPage,
  sendFromPage,
  showDialog,
} from "./shared/dom.js";
import { createSortableList } from "./shared/sortable.js";

/** EXAMPLE: a page with a list in the order that the user chooses. */
export async function showItems(reload) {
  const items = await api("items");
  if (!items.length) return createPageMessage("empty", "There are no items yet.");
  const problem = createProblemMessage();

  function createItem({ id, name }, handle) {
    const edit = () => openFromPage(() => openItem(id), reload);
    const remove = async () => {
      if (!confirm(`Delete ${name}?`)) return;
      const change = () => api(`items/${id}`, { method: "DELETE" });
      if (await sendFromPage(change, problem, name)) reload();
    };
    const buttons = [
      createIconButton("edit", `Edit ${name}`, edit),
      createIconButton("delete", `Delete ${name}`, remove),
    ];
    return createActionItem(name, "", buttons, handle);
  }

  function saveOrder(ordered) {
    const body = { ids: ordered.map(({ id }) => id) };
    return sendFromPage(() => api("items/order", { method: "PUT", body }), problem, "Items");
  }

  return element("section", "", problem, createSortableList(items, createItem, saveOrder));
}

/** The "+" of that page. */
export const addItem = (reload) => openFromPage(openItem, reload, true);

/**
 * Add an item, or change the name of the one with an id, which is loaded again: the one of the list
 * can be old, and would replace what was changed on another device.
 */
async function openItem(existingId) {
  const items = await loadForDialog(async () => (existingId ? api("items") : []));
  if (!items) return;
  const item = items.find(({ id }) => id === existingId);
  if (existingId && !item) throw new Error("This does not exist any more.");
  return showDialog(item ? "Edit item" : "New item", ({ bottomBar, send }) => {
    const id = existingId ?? newId(); // now, and not on each attempt to save it
    const name = createNameInput(item?.name);
    name.autocomplete = "off";
    name.autofocus = !item;
    const form = element("form", "form", createField("Name", name));

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      send(() => api(`items/${id}`, { method: "PUT", body: { name: name.value } }));
    });

    bottomBar.append(createSaveButton("Save item", form));
    return [form];
  });
}
