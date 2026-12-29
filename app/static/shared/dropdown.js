import { element, icon } from "./dom.js";

let openDropdown = null; // the one that is open, as { button, list, close, place }
let dropdowns = 0;

// A tap anywhere else closes it. When something scrolls, the list follows its button, and closes when
// the button is out of sight, also below the title of a dialog.
document.addEventListener("pointerdown", ({ target }) => {
  if (!openDropdown) return;
  const { button, list, close } = openDropdown;
  if (!button.contains(target) && !list.contains(target)) close();
});
document.addEventListener(
  "scroll",
  ({ target }) => {
    if (!openDropdown || target === openDropdown.list) return;
    const { button, close, place } = openDropdown;
    const { left, top, width, height } = button.getBoundingClientRect();
    if (button.contains(document.elementFromPoint(left + width / 2, top + height / 2))) place();
    else close();
  },
  true,
);
addEventListener("resize", () => openDropdown?.place());

/**
 * A dropdown of our own, instead of a <select>. Each option is { value, text }, and can also have
 * `short`, which the button shows instead of `text`: "bar", and "bar (45 g)" in the list. The chosen
 * value is in `value` of the button that it returns, and `onChange` receives it when it changes.
 *
 * The focus stays in the button. The list is next to it, where a screen reader finds it, and only
 * while it is open. As a popover, nothing cuts it, not even a dialog that scrolls.
 */
export function createDropdown(label, options, value, onChange) {
  const text = element("span");
  const button = element("button", "dropdown", text, icon("arrow_drop_down"));
  const list = element("div", "dropdown-list");
  const items = options.map((option) => element("div", "", option.text));
  let active = null; // the option where the keyboard is

  button.type = "button";
  button.value = value;
  list.id = `dropdown-${++dropdowns}`;
  list.popover = "manual";
  list.append(...items);
  button.setAttribute("role", "combobox");
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-controls", list.id);
  button.setAttribute("aria-expanded", "false");
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", label);
  items.forEach((item, index) => {
    item.id = `${list.id}-${index}`;
    item.setAttribute("role", "option");
  });

  const chosen = () => options.findIndex((option) => String(option.value) === button.value);
  const isOpen = () => openDropdown?.button === button;

  function show() {
    const option = options[chosen()];
    text.textContent = option?.short ?? option?.text ?? "";
    items.forEach((item, index) => item.setAttribute("aria-selected", index === chosen()));
  }

  /** Below the button, or above it when there is not enough room. */
  function place() {
    const { left, right, top, bottom, width } = button.getBoundingClientRect();
    const { offsetTop, height } = visualViewport; // without the keyboard of a phone
    const below = offsetTop + height - bottom - 12; // 4 px to the button, and 8 to the edge
    const above = top - offsetTop - 12;
    list.style.minWidth = `${width}px`;
    list.style.maxHeight = "";
    const opensUp = list.offsetHeight > below && above > below;
    list.style.maxHeight = `${opensUp ? above : below}px`;
    list.style.top = `${opensUp ? top - 4 - list.offsetHeight : bottom + 4}px`;
    const fits = left + list.offsetWidth <= document.documentElement.clientWidth - 8;
    list.style.left = `${Math.max(fits ? left : right - list.offsetWidth, 8)}px`;
  }

  function setActive(index) {
    items[active]?.classList.remove("active");
    active = index;
    items[active]?.classList.add("active");
    items[active]?.scrollIntoView({ block: "nearest" });
    if (active === null) button.removeAttribute("aria-activedescendant");
    else button.setAttribute("aria-activedescendant", items[active].id);
  }

  function open(withKeyboard) {
    openDropdown?.close();
    openDropdown = { button, list, close, place };
    button.after(list);
    list.showPopover();
    place();
    button.setAttribute("aria-expanded", "true");
    button.focus({ preventScroll: true }); // Safari does not do it on a tap
    if (withKeyboard) setActive(Math.max(chosen(), 0));
  }

  function close() {
    if (!isOpen()) return;
    openDropdown = null;
    list.remove();
    button.setAttribute("aria-expanded", "false");
    setActive(null);
  }

  function choose(index) {
    const isNew = index !== chosen();
    button.value = options[index].value;
    show();
    close();
    if (isNew) onChange?.(options[index].value);
  }

  button.addEventListener("click", ({ detail }) => (isOpen() ? close() : open(detail === 0)));
  button.addEventListener("blur", close);
  button.addEventListener("keydown", (event) => {
    const { key } = event;
    const current = active ?? Math.max(chosen(), 0);
    if (!isOpen()) {
      if (key !== "ArrowDown" && key !== "ArrowUp") return; // Enter and the space are a click
      open(true);
    } else if (key === "Escape") close(); // and not the dialog
    else if (key === "Enter" || key === " ") choose(current);
    else if (key === "Home") setActive(0);
    else if (key === "End") setActive(items.length - 1);
    else if (key === "ArrowDown") setActive(Math.min(current + 1, items.length - 1));
    else if (key === "ArrowUp") setActive(Math.max(current - 1, 0));
    else return;
    event.preventDefault();
  });

  // The button keeps the focus.
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    event.preventDefault(); // or else, in a <label>, it goes to the input
    const index = items.indexOf(event.target);
    if (index >= 0) choose(index);
  });
  show();
  return button;
}
