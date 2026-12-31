// Pixels where dragging scrolls the page or the dialog: from the bottom, and from the title, at the top
const BOTTOM_EDGE = 90;
const TOP_EDGE = 40;

/**
 * Move the rows of a list with the handle that each one has, by dragging it or with the keyboard.
 * `items` has what each row is, in the same order.
 *
 * `onMove` receives the items in their new order, and saves it. If it returns false or fails, the rows
 * go back to the last order that was saved. What is moved in the meantime is sent after it.
 */
export function makeSortable(list, items, onMove) {
  let saved = [...list.children]; // in the last order that was saved
  let wanted; // the same, in the order that the user chose
  let busy = false;
  const itemOf = new Map(saved.map((row, index) => [row, items[index]]));

  for (const row of saved) {
    const handle = row.querySelector(".handle");
    handle.addEventListener("pointerdown", (event) => drag(event, row));
    handle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") row.previousElementSibling?.before(row);
      else if (event.key === "ArrowDown") row.nextElementSibling?.after(row);
      else return;
      event.preventDefault();
      handle.focus();
      save();
    });
  }

  async function save() {
    wanted = [...list.children];
    if (busy) return;
    busy = true;
    while (wanted.some((row, index) => row !== saved[index])) {
      const order = wanted;
      let isSaved = false;
      try {
        isSaved = (await onMove(order.map((row) => itemOf.get(row)))) !== false;
      } catch (error) {
        console.error(error);
      }
      if (isSaved) {
        saved = order;
      } else {
        wanted = saved;
        list.replaceChildren(...saved);
      }
    }
    busy = false;
  }

  /** Move a row while the pointer is down. The list keeps the pointer, because rows move in it. */
  function drag(event, row) {
    event.preventDefault();
    list.setPointerCapture(event.pointerId);
    list.classList.add("dragging");
    row.classList.add("dragged");
    const dialog = list.closest("dialog"); // if it is in one, that scrolls instead of the page
    const title = (dialog ?? document).querySelector(dialog ? ".dialog-header" : ".page-top");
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
      const top = title?.getBoundingClientRect().bottom ?? 0;
      const bottom = dialog?.getBoundingClientRect().bottom ?? innerHeight;
      if (y < top + TOP_EDGE) (dialog ?? window).scrollBy(0, -8);
      else if (y > bottom - BOTTOM_EDGE) (dialog ?? window).scrollBy(0, 8);
      else return;
      place();
    }, 16);
    const stop = () => {
      clearInterval(scrolling);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("pointerup", stop);
      list.removeEventListener("pointercancel", stop);
      // After its last scroll was noticed, or else the Title bar comes back and covers the row
      requestAnimationFrame(() => list.classList.remove("dragging"));
      row.classList.remove("dragged");
      save();
    };
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerup", stop);
    list.addEventListener("pointercancel", stop);
  }
}
