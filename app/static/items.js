import { api } from "./api.js";
import {
  createRow,
  element,
  field,
  iconButton,
  problemText,
  saveButton,
  showDialog,
} from "./dom.js";
import { createSortableList } from "./sortable.js";

/** EXAMPLE: a page with a list in the order that the user chooses. */
export async function showItems(reload) {
  const items = await api("items");
  if (!items.length) return element("p", "note", "There are no items yet");
  const problem = problemText();

  /** Send a change. If it fails, say why. */
  async function send(path, request) {
    try {
      await api(path, request);
      problem.textContent = "";
      return true;
    } catch (error) {
      problem.textContent = error.message;
      return false;
    }
  }

  function createItem(item, handle) {
    const edit = async () => (await editItem(item)) && reload();
    const remove = async () => {
      if (!confirm(`Delete ${item.name}?`)) return;
      if (await send(`items/${item.id}`, { method: "DELETE" })) reload();
    };
    const buttons = [
      iconButton("edit", `Edit ${item.name}`, edit),
      iconButton("delete", `Delete ${item.name}`, remove),
    ];
    return createRow(item.name, "", buttons, handle);
  }

  const list = createSortableList(items, createItem, (ordered) =>
    send("items/order", { method: "PUT", body: { ids: ordered.map(({ id }) => id) } }),
  );
  return element("section", "", problem, list);
}

/** The "+" of that page. */
export async function addItem(reload) {
  if (await editItem()) reload();
}

/** Add an item, or change the name of one that exists. The result is true if something changed. */
function editItem(item) {
  return showDialog(item ? "Edit item" : "New item", ({ close, icons }) => {
    const name = element("input");
    Object.assign(name, { required: true, maxLength: 100, autocomplete: "off" });
    name.pattern = ".*\\S.*"; // not only spaces
    name.value = item?.name ?? "";
    name.autofocus = !item;
    const problem = problemText();
    const form = element("form", "form", field("Name", name));

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const request = { method: item ? "PUT" : "POST", body: { name: name.value } };
      try {
        await api(item ? `items/${item.id}` : "items", request);
        close(true);
      } catch (error) {
        problem.textContent = error.message;
      }
    });

    icons.append(saveButton("Save item", form));
    return [problem, form];
  });
}
