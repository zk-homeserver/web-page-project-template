let opened = null; // what is open, as { button, node, onClose }

// A tap anywhere else closes it. When something scrolls, it follows its button, and closes when the
// button is out of sight, also below the title of a dialog.
document.addEventListener("pointerdown", ({ target }) => {
  if (!opened) return;
  if (!opened.button.contains(target) && !opened.node.contains(target)) closePopover();
});
document.addEventListener(
  "scroll",
  ({ target }) => {
    if (!opened || target === opened.node) return;
    const { button } = opened;
    const { left, top, width, height } = button.getBoundingClientRect();
    if (button.contains(document.elementFromPoint(left + width / 2, top + height / 2))) place();
    else closePopover();
  },
  true,
);
addEventListener("resize", () => opened && place());

/** The list of a Dropdown, or the menu of an item, next to its button */
function place() {
  const { button, node } = opened;
  const box = button.getBoundingClientRect();
  node.style.minWidth = `${box.width}px`;
  placeNextTo(node, box);
}

/**
 * Below a button, or above it when there is not enough room. `box` is where the button is. It starts where
 * the button does, or ends where it does if it does not fit, or always with `isAtEnd`.
 */
export function placeNextTo(node, { left, right, top, bottom }, isAtEnd = false) {
  const { offsetTop, height } = visualViewport; // without the keyboard of a phone
  const below = offsetTop + height - bottom - 12; // 4 px to the button, and 8 to the edge
  const above = top - offsetTop - 12;
  node.style.maxHeight = "";
  const opensUp = node.offsetHeight > below && above > below;
  node.style.maxHeight = `${opensUp ? above : below}px`;
  node.style.top = `${opensUp ? top - 4 - node.offsetHeight : bottom + 4}px`;
  const fits = !isAtEnd && left + node.offsetWidth <= document.documentElement.clientWidth - 8;
  node.style.left = `${Math.max(fits ? left : right - node.offsetWidth, 8)}px`;
}

export const isPopoverOpen = (button) => opened?.button === button;

/**
 * Open a list or a menu next to its button, where a screen reader finds it. It is in the page only
 * while it is open. As a popover, nothing cuts it, not even a dialog that scrolls. There is only one
 * open at a time.
 */
export function openPopover(button, node, onClose) {
  closePopover();
  opened = { button, node, onClose };
  node.classList.add("popover");
  node.popover = "manual";
  button.after(node);
  node.showPopover();
  place();
  button.setAttribute("aria-expanded", "true");
}

export function closePopover() {
  if (!opened) return;
  const { button, node, onClose } = opened;
  opened = null;
  node.remove();
  button.setAttribute("aria-expanded", "false");
  onClose?.();
}
