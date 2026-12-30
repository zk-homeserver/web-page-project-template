import { createIconButton, element } from "./dom.js";
import { closePopover, isPopoverOpen, openPopover } from "./popover.js";

/**
 * Items where each one can have a menu of actions. Each one is made by `createActionItem()`. For a list
 * to put in order, see `createSortableActionList()`.
 */
export const createActionList = (...items) => element("ol", "action-list", ...items);

/**
 * An item. `actions` are the buttons of its menu, in this order: edit and delete. With none, it has no
 * menu. `start` is the handle or the checkbox at the left.
 */
export function createActionItem(title, note, actions = [], start) {
  const name = element("strong", "", title);
  return element(
    "li",
    "action-item",
    start,
    element("div", "names", name, note && element("span", "note", note)),
    actions.length ? createActionsButton(name.textContent, actions) : null,
  );
}

/** The only button of an item, which opens the menu with the others. */
function createActionsButton(name, actions) {
  const button = createIconButton("arrow_down", `Actions of ${name}`);
  const menu = element("div", "action-menu", ...actions);
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", `Actions of ${name}`);
  button.setAttribute("aria-expanded", "false");

  function closeWithKeyboard() {
    button.focus(); // or else it would be nowhere
    closePopover();
  }

  button.addEventListener("click", ({ detail }) => {
    if (isPopoverOpen(button)) return closePopover();
    openPopover(button, menu);
    if (!detail) actions.find(({ disabled }) => !disabled)?.focus(); // the keyboard sends 0
  });
  // Before the action, which can ask something or open a dialog
  menu.addEventListener("click", ({ detail }) => (detail ? closePopover() : closeWithKeyboard()), true);
  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault(); // or else it also closes the dialog
    closeWithKeyboard();
  });
  menu.addEventListener("focusout", ({ relatedTarget }) => {
    const isInside = menu.contains(relatedTarget) || button.contains(relatedTarget);
    if (relatedTarget && !isInside && isPopoverOpen(button)) closePopover();
  });
  return button;
}
