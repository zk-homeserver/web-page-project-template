import { fullDate } from "./format.js";

/** Create an element. Text is never read as HTML, and empty children are left out. */
export function element(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((child) => child != null && child !== ""));
  return node;
}

export function button(text, onClick, className) {
  const node = element("button", className, text);
  node.type = "button";
  if (onClick) node.addEventListener("click", onClick);
  return node;
}

/** The shape of a file in static/icons/. A new one also goes in style.css. */
export function icon(name) {
  const node = element("span", "icon");
  node.dataset.icon = name;
  return node;
}

/** A button without text. The label says what it does. */
export function iconButton(name, label, onClick, className = "") {
  const node = button(icon(name), onClick, `icon-button ${className}`.trim());
  node.setAttribute("aria-label", label);
  node.title = label;
  return node;
}

/** The button to save a form. It is out of the form, and Enter also has to save. */
export function saveButton(label, form) {
  const node = iconButton("save", label, null, "primary");
  form.id = label.replaceAll(" ", "-").toLowerCase();
  node.type = "submit";
  node.setAttribute("form", form.id);
  return node;
}

/** A control with its label. */
export const field = (label, control) =>
  element("label", "field", element("span", "", label), control);

/** A row of a list, with its buttons at the right. `handle` is the one to move it, at the left. */
export const createRow = (title, note, buttons, handle) =>
  element(
    "li",
    "card row",
    handle,
    element("div", "names", element("strong", "", title), note && element("span", "note", note)),
    element("div", "icons", ...buttons),
  );

/**
 * A date to change, with its label. A browser writes the date of an input in its own format, so the
 * input is transparent, above the text. A tap on it opens the date picker of the phone.
 */
export function dateField(label, day, onChange) {
  const text = element("span", "", fullDate(day));
  const input = element("input");
  const range = { min: "1900-01-01", max: "9999-12-31" };
  Object.assign(input, { type: "date", required: true, ...range, value: day });
  input.setAttribute("aria-label", label);
  // Without this, a computer only opens the date picker from its icon, which is transparent.
  input.addEventListener("click", () => input.showPicker());
  input.addEventListener("change", () => {
    // It is empty, or its year is still being typed, such as 0202.
    if (!input.validity.valid) return;
    day = input.value;
    text.textContent = fullDate(day);
    onChange(day);
  });
  input.addEventListener("blur", () => (input.value = day));
  return field(label, element("span", "date", text, input));
}

/** Where a problem is shown. A screen reader says it when it appears. */
export function problemText(text) {
  const node = element("p", "problem", text);
  node.setAttribute("role", "alert");
  return node;
}

/**
 * Show a dialog, and wait until it closes. `build` returns what is inside. It receives `close`, and
 * `icons`, for the buttons at the bottom: delete, which goes to the left, add, edit and save. The
 * result is what `close` receives, or undefined if the dialog is dismissed.
 */
export function showDialog(title, build) {
  return new Promise((resolve) => {
    const dialog = element("dialog");
    const icons = element("div", "icons");
    let result;
    const close = (value) => {
      result = value;
      dialog.close();
    };
    const content = build({ close, icons });
    const dismiss = iconButton("close", "Close", () => close());
    dialog.append(element("div", "dialog-header", element("h2", "", title), dismiss), ...content);
    if (icons.children.length) dialog.append(icons);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(result);
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
