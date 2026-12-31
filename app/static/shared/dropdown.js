import { element, icon } from "./dom.js";
import { closePopover, isPopoverOpen, openPopover } from "./popover.js";

let dropdowns = 0;

/**
 * A dropdown of our own, instead of a <select>. Each option is { value, text }, and can also have
 * `short`, which the button shows instead of `text`: "bar", and "bar (45 g)" in the list. The chosen
 * value is in `value` of the button that it returns, and `onChange` receives it when it changes.
 *
 * The focus stays in the button. Without options, it is disabled.
 */
export function createDropdown(label, options, value, onChange) {
  const text = element("span");
  const button = element("button", "dropdown", text, icon("arrow"));
  const list = element("div", "dropdown-list");
  const items = options.map((option) => element("div", "", option.text));
  let active = null; // the option where the keyboard is

  button.type = "button";
  button.disabled = !options.length;
  button.value = value;
  list.id = `dropdown-${++dropdowns}`;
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

  function show() {
    const option = options[chosen()];
    text.textContent = option?.short ?? option?.text ?? "";
    items.forEach((item, index) => item.setAttribute("aria-selected", index === chosen()));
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
    openPopover(button, list, () => setActive(null));
    button.focus({ preventScroll: true }); // Safari does not do it on a tap
    if (withKeyboard) setActive(Math.max(chosen(), 0));
  }

  function close() {
    if (isPopoverOpen(button)) closePopover();
  }

  function choose(index) {
    const isNew = index !== chosen();
    button.value = options[index].value;
    show();
    close();
    if (isNew) onChange?.(options[index].value);
  }

  button.addEventListener("click", ({ detail }) =>
    isPopoverOpen(button) ? close() : open(detail === 0),
  );
  button.addEventListener("blur", close);
  button.addEventListener("keydown", (event) => {
    const { key } = event;
    const current = active ?? Math.max(chosen(), 0);
    if (!isPopoverOpen(button)) {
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
