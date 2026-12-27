import { element, iconButton } from "./dom.js";

// Pixels from the top or bottom where dragging scrolls the page or the dialog
const SCROLL_EDGE = 90;

/**
 * A list to move its items, with the handle at the left of each one, or with the keyboard.
 *
 * `createItem` receives an item, which has a `name`, and its handle, and returns its `<li>`.
 * `onMove` receives the items in their new order. If it returns false, they go back to the last one.
 */
export function createSortableList(items, createItem, onMove) {
  const list = element("ol", "list");
  const itemOf = new Map(); // by <li>
  let saved = []; // each <li>, in the latest order that was saved

  for (const item of items) {
    const label = `Move ${item.name}. Drag it, or use the up and down keys.`;
    const handle = iconButton("drag_handle", label, null, "handle");
    const row = createItem(item, handle);
    handle.addEventListener("pointerdown", (event) => drag(event, row));
    handle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") row.previousElementSibling?.before(row);
      else if (event.key === "ArrowDown") row.nextElementSibling?.after(row);
      else return;
      event.preventDefault();
      handle.focus();
      save();
    });
    itemOf.set(row, item);
    saved.push(row);
  }
  list.append(...saved);

  async function save() {
    const before = saved;
    const order = [...list.children];
    if (order.every((row, index) => row === before[index])) return;
    saved = order;
    if ((await onMove(order.map((row) => itemOf.get(row)))) !== false || saved !== order) return;
    saved = before;
    list.replaceChildren(...before);
  }

  /** Move a row while the pointer is down. The list keeps the pointer, because rows move in it. */
  function drag(event, row) {
    event.preventDefault();
    list.setPointerCapture(event.pointerId);
    list.classList.add("dragging");
    row.classList.add("dragged");
    const dialog = list.closest("dialog"); // if it is in one, that scrolls instead of the page
    let y = event.clientY;

    const place = () => {
      const isBelow = (other) => {
        const { top, height } = other.getBoundingClientRect();
        return other !== row && y < top + height / 2;
      };
      const next = [...list.children].find(isBelow) ?? null;
      if (next !== row.nextElementSibling) list.insertBefore(row, next);
    };
    const move = ({ clientY }) => {
      y = clientY;
      place();
    };
    const scrolling = setInterval(() => {
      const { top, bottom } = dialog?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
      if (y < top + SCROLL_EDGE) (dialog ?? window).scrollBy(0, -8);
      else if (y > bottom - SCROLL_EDGE) (dialog ?? window).scrollBy(0, 8);
      else return;
      place();
    }, 16);
    const stop = () => {
      clearInterval(scrolling);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerup", stop);
      list.removeEventListener("pointercancel", stop);
      list.classList.remove("dragging");
      row.classList.remove("dragged");
      save();
    };
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerup", stop);
    list.addEventListener("pointercancel", stop);
  }

  return list;
}
