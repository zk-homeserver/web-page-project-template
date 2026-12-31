import { isDialogLoading } from "./api.js";
import { fullDate, number } from "./format.js";

/** Create an element. Text is never read as HTML, and empty children are left out. */
export function element(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((child) => child != null && child !== ""));
  return node;
}

/** A button with a text. With "main" as its class, it is the main one. */
export function createButton(text, onClick, className) {
  const node = element("button", className, text);
  node.type = "button";
  if (onClick) node.addEventListener("click", onClick);
  return node;
}

/** The shape of a file in icons/. A new one also goes in the style.css next to that folder. */
export function icon(name) {
  const node = element("span", "icon");
  node.dataset.icon = name;
  return node;
}

/** A button without text. The label says what it does. */
export function createIconButton(name, label, onClick, className = "") {
  const node = createButton(icon(name), onClick, `icon-button ${className}`.trim());
  node.setAttribute("aria-label", label);
  node.title = label;
  return node;
}

let forms = 0;

/** The button to save a form. It is out of the form, and Enter also has to save. */
export function createSaveButton(label, form) {
  const node = createIconButton("check", label, null, "main");
  form.id = `form-${++forms}`; // or else it sends the one of the dialog behind
  node.type = "submit";
  node.setAttribute("form", form.id);
  return node;
}

/**
 * A checkbox. It changes at once, and `onChange` receives the new value and saves it. If it returns
 * false or fails, the checkbox goes back to the last value that was saved. A tap in the meantime is
 * not lost: its value is sent after the previous one.
 */
export function createCheckbox(label, checked, onChange) {
  const node = createIconButton("checkbox", label, toggle, "checkbox");
  node.setAttribute("role", "checkbox");
  let saved = checked;
  let busy = false;
  show(checked);

  function show(value) {
    checked = value;
    node.setAttribute("aria-checked", checked);
    node.firstElementChild.dataset.icon = checked ? "checkbox_toggled" : "checkbox";
  }

  async function save() {
    while (checked !== saved) {
      const value = checked;
      let isSaved = false;
      try {
        isSaved = (await onChange(value)) !== false;
      } catch (error) {
        console.error(error);
      }
      if (isSaved) saved = value;
      else show(saved);
    }
  }

  async function toggle() {
    show(!checked);
    if (busy) return;
    busy = true;
    await save();
    busy = false;
  }

  return node;
}

/**
 * A button that stays on, such as favorite. It is not a checkbox: nothing is saved until its dialog
 * is. `onChange` receives if it is on.
 */
export function createToggleButton(name, label, isOn, onChange) {
  const node = createIconButton(
    name,
    label,
    () => {
      isOn = !isOn;
      node.setAttribute("aria-pressed", isOn);
      onChange?.(isOn);
    },
    "toggle-button",
  );
  node.setAttribute("aria-pressed", isOn);
  return node;
}

/**
 * The Title of a page, with its main button at the right, if it has one. pages.js makes the one of each
 * page. Only a page whose name is in the data, such as the one of an item, makes its own, as the first
 * thing in what it returns.
 */
export const createTitle = (text, action) =>
  element("div", "title", element("h2", "", text), action);

/** The name of a Section, with a normal button at the right, such as a "+", if it has one */
export const createSection = (text, action) =>
  element("div", "section", element("h3", "", text), action);

/**
 * What a page or a section shows instead of its content. `kind` is "loading", "empty" or "error", and
 * `action` is a button below the text, such as "Try again".
 */
export function createPageMessage(kind, text, action) {
  const node = element("div", `page-message ${kind}`, element("p", "", text), action);
  node.setAttribute("role", kind === "error" ? "alert" : "status");
  return node;
}

/**
 * One or two important values, which `createCard()` makes. With more, use this several times. A Card
 * has always the same width, so one alone can be at the "left", in the "center" or at the "right".
 */
export function createCards(cards, align = "left") {
  if (cards.length > 2) throw new Error("There can be two Cards together at most.");
  const node = element("div", "cards", ...cards);
  node.dataset.align = align;
  return node;
}

/** The value is a text, such as `number(72.5, 1)`, which gives "–" when it is not known. */
export const createCard = (label, value, note) =>
  element(
    "div",
    "card",
    element("div", "label", label),
    element("div", "value", value),
    note && element("div", "note", note),
  );

/**
 * The buttons that stay at the bottom of a page or a dialog, in this order: delete and the ones that
 * stay on, which go to the left, and then add, edit and save. In a page, it is the last thing in what
 * the page returns.
 */
export const createToolBar = (...buttons) => element("div", "tool-bar", ...buttons);

/**
 * A control with its label above. The ones to choose something have a label of their own, so a tap on
 * this one does nothing.
 */
export const createField = (label, control) =>
  element(
    control.matches(".dropdown, .cycle-button, .week-planner") ? "div" : "label",
    "field",
    element("span", "", label),
    control,
  );

/** A text to type. `options` are properties of the input, such as { placeholder: "Optional" }. */
export const createTextInput = (value, options) =>
  Object.assign(element("input"), { value: value ?? "", ...options });

/** A text with several lines */
export const createLongTextInput = (value, options) =>
  Object.assign(element("textarea"), { rows: 3, value: value ?? "", ...options });

/**
 * A number to type. With `limits`, such as { above: 0, max: 100 } or { min: 0, below: 100 }, the
 * browser shows what is wrong at the field, and does not send the form.
 */
export function createNumberInput(value, limits = {}) {
  const node = element("input");
  Object.assign(node, { type: "number", step: "any", inputMode: "decimal" });
  node.value = value ?? "";
  node.addEventListener("input", () => limitNumber(node, limits));
  limitNumber(node, limits);
  return node;
}

/**
 * Check the number of a field again, after changing it from outside. The API also has to refuse what
 * is not valid. A blank field is only a problem if it is `required`.
 */
export function limitNumber(input, { above, min, below, max }) {
  const value = input.valueAsNumber;
  const text = (limit) => number(limit, 10); // with its decimals
  let problem = "";
  if (value <= above) problem = `It has to be more than ${text(above)}.`;
  else if (value < min) problem = `It cannot be less than ${text(min)}.`;
  else if (value >= below) problem = `It has to be less than ${text(below)}.`;
  else if (value > max) problem = `It can be ${text(max)} at most.`;
  input.setCustomValidity(problem);
}

/** The number of a field, or null while it is blank or not valid */
export const valueOf = (input) =>
  input.value && input.validity.valid ? input.valueAsNumber : null;

/** A name to type, which cannot be empty. */
export function createNameInput(value) {
  const node = createTextInput(value, { maxLength: 100 });
  const check = () => node.setCustomValidity(node.value.trim() ? "" : "Write a name.");
  node.addEventListener("input", check);
  check();
  return node;
}

/** A number with its unit, which is a text, or a Cycle button if it can change. */
export const createMeasure = (control, unit) =>
  element(
    "span",
    "measure",
    control,
    typeof unit === "string" ? element("span", "note", unit) : unit,
  );

/** A Search bar, with an "x" to delete its text. `onInput` receives the text each time it changes. */
export function createSearchBar(label, onInput, value = "") {
  const input = element("input");
  Object.assign(input, { type: "search", placeholder: label, autocomplete: "off", value });
  input.setAttribute("aria-label", label);
  input.addEventListener("input", () => onInput(input.value));
  const clear = createIconButton(
    "close",
    "Clear the search",
    () => {
      input.value = "";
      input.focus();
      onInput("");
    },
    "clear",
  );
  return element("span", "search-bar", input, clear);
}

/**
 * One option of a few, which changes to the next one with each tap, such as the unit of a number. Each
 * option is { value, text }. The chosen value is in `value` of the button that it returns, and
 * `onChange` receives it when it changes.
 */
export function createCycleButton(label, options, value, onChange) {
  // All the texts are in the same place, so the button is always as wide as the widest one.
  const texts = options.map(({ text }) => element("span", "", text));
  const node = createButton("", next, "cycle-button");
  node.append(...texts);
  let chosen = Math.max(options.findIndex((option) => option.value === value), 0);
  show();

  function show() {
    node.value = options[chosen].value;
    node.setAttribute("aria-label", `${label}: ${options[chosen].text}`);
    texts.forEach((text, index) => text.classList.toggle("chosen", index === chosen));
  }

  function next() {
    chosen = (chosen + 1) % options.length;
    show();
    onChange?.(options[chosen].value);
  }

  return node;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
let weekPlanners = 0;

/**
 * The days of the week, in one line, to choose one. They go from 1, which is Monday, to 7, like the
 * `isodow` of PostgreSQL. `onChange` receives the chosen one. Without a `value`, none is on, and the
 * form is not sent until the user chooses one.
 *
 * With `isMultiple`, any number of them can be on, also none, and both `value` and what `onChange`
 * receives are a list, such as [1, 3].
 */
export function createWeekPlanner(label, value, onChange, isMultiple = false) {
  const chosen = new Set(isMultiple ? value : [value]);
  const name = `week-planner-${++weekPlanners}`;
  const days = WEEKDAYS.map((text, index) => {
    const day = index + 1;
    const input = element("input");
    const type = isMultiple ? "checkbox" : "radio";
    Object.assign(input, { type, name, required: !isMultiple, checked: chosen.has(day) });
    input.addEventListener("change", () => {
      if (!isMultiple) return onChange?.(day);
      if (!chosen.delete(day)) chosen.add(day);
      onChange?.([...chosen].sort());
    });
    return element("label", "", input, text);
  });
  const group = element("div", "week-planner", ...days);
  group.setAttribute("role", isMultiple ? "group" : "radiogroup");
  group.setAttribute("aria-label", label);
  return group;
}

/** Fields that are used less, in a group that opens. It starts open with `open = true`. */
export function createFieldGroup(title, ...children) {
  const node = element(
    "details",
    "field-group",
    element("summary", "", icon("arrow"), title),
    ...children,
  );
  // While it is closed, the browser could not show what is wrong in one of its fields.
  node.addEventListener("invalid", () => (node.open = true), true);
  return node;
}

/**
 * A date to change. A browser writes the date of an input in its own format, so the input is
 * transparent, above the text. A tap on it opens the date picker of the phone. `day` can be null,
 * when there is none yet. `text` makes the text of a day.
 *
 * It returns the `node`, and `setDay` to change the day from outside, without calling `onChange`.
 * With its `input`, `onChange` can refuse a day with `setCustomValidity()`.
 */
export function createDateInput(label, day, onChange, text = fullDate) {
  const shown = element("span");
  const input = element("input");
  let refusal = ""; // why the day is not valid, while another one is being typed
  const range = { min: "1900-01-01", max: "9999-12-31" };
  Object.assign(input, { type: "date", required: true, ...range });
  input.setAttribute("aria-label", label);
  // Without this, a computer only opens the date picker from its icon, which is transparent.
  input.addEventListener("click", () => input.showPicker());
  input.addEventListener("change", () => {
    if (input.validity.customError) refusal = input.validationMessage;
    input.setCustomValidity("");
    // It is empty, or its year is still being typed, such as 0202.
    if (!input.validity.valid) return;
    refusal = "";
    day = input.value;
    showDay();
    onChange(day);
  });
  input.addEventListener("blur", () => {
    input.value = day ?? "";
    if (refusal) input.setCustomValidity(refusal);
    refusal = "";
  });

  function showDay() {
    shown.textContent = day ? text(day) : "Choose a date";
    shown.className = day ? "" : "empty";
  }

  function setDay(value) {
    day = value;
    input.value = day ?? "";
    input.setCustomValidity("");
    refusal = "";
    showDay();
  }

  setDay(day);
  return { node: element("span", "date-field", shown, input), input, setDay };
}

/** A date to change, with its label above */
export const createDateField = (label, day, onChange) =>
  createField(label, createDateInput(label, day, onChange).node);

/** Why something failed, next to it. It is empty until then, and a screen reader says it. */
export function createProblemMessage(text) {
  const node = element("p", "problem-message", text);
  node.setAttribute("role", "alert");
  return node;
}

/**
 * Send a change that has no dialog, such as a checkbox, and show in `problem` why it failed. If its
 * page is not open any more, another one is loading, or a dialog covers it, nobody would see it
 * there, so it is an alert. `name` is what was changed. The result is whether it was saved.
 */
export async function sendFromPage(change, problem, name) {
  const oldText = problem.firstChild; // one that appears in the meantime stays
  try {
    await change();
    oldText?.remove();
    return true;
  } catch (error) {
    const dialog = [...document.querySelectorAll("dialog[open]")].at(-1);
    const isCovered = isDialogLoading() || (dialog && !dialog.contains(problem));
    if (!problem.isConnected || problem.closest("[inert]") || isCovered) {
      alert(`A change in "${name}" may not be saved. ${error.message}`);
    } else {
      problem.textContent = error.message;
      problem.scrollIntoView({ block: "nearest" }); // the list can be longer than the screen
    }
    return false;
  }
}

/** Whether a finger on `node` scrolls it, or something around it, up to the dialog */
function isScrollable(node, dialog) {
  if (!dialog.contains(node)) return false;
  const { scrollWidth, clientWidth, scrollHeight, clientHeight } = node;
  const isLarger = scrollHeight > clientHeight || scrollWidth > clientWidth;
  if (isLarger && (node.matches("input") || /auto|scroll/.test(getComputedStyle(node).overflow))) {
    return true;
  }
  return node !== dialog && isScrollable(node.parentElement, dialog);
}

let isPageHeld = false; // while a finger is on something that does not scroll

/**
 * Keep the page behind a dialog where it is. For a computer, style.css is enough. Safari on an iPhone
 * ignores it, and scrolls the page if there is nothing to scroll under the finger.
 */
function holdPage({ currentTarget: dialog, target, touches: [{ clientX: x, clientY: y }] }) {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  const isOutside = target === dialog && (x < left || x > right || y < top || y > bottom);
  // With the keyboard open, or after zooming in, a finger also moves what is seen of the dialog.
  const { height, scale } = visualViewport;
  const isPartSeen = scale > 1 || document.documentElement.clientHeight - height > 150;
  isPageHeld = !isPartSeen && (isOutside || !isScrollable(target, dialog));
}

function stopScroll(event) {
  if (isPageHeld && event.touches.length === 1 && event.cancelable) event.preventDefault();
}

/**
 * Open a dialog. The browser gives the focus to its first button, such as the "X", and a phone then
 * highlights it as if it was chosen. So the dialog has it, unless it has a field with `autofocus`.
 */
export function openDialog(dialog) {
  dialog.addEventListener("touchstart", holdPage, { passive: true });
  dialog.addEventListener("touchmove", stopScroll, { passive: false });
  if (!dialog.querySelector(".screen-edge")) {
    dialog.append(element("div", "screen-edge"), element("div", "screen-edge"));
  }
  document.body.append(dialog);
  dialog.tabIndex = -1;
  dialog.showModal();
  if (!dialog.querySelector("[autofocus]")) dialog.focus();
}

/**
 * Show a dialog, and wait until it closes. It always has a `title`. `build` returns what is inside. It
 * receives `close`, and `toolBar`, to append its buttons, as `createToolBar()` says. `note` goes below
 * the title, such as the date of an entry.
 *
 * `build` also receives `send`, for every change of the dialog, such as `send(() => api(...))`. It
 * closes the dialog with true, or shows the problem. Until then, it ignores a second tap or Enter.
 * The place of that message is `problem`, for a dialog that shows one by itself. If the dialog is
 * not open any more, for example because the user opened another page, the problem is an alert.
 *
 * The result is what `close` receives, or if the user closes the dialog:
 *
 * - "unsure" when a change was maybe saved, so the page has to load again: it was still being sent,
 *   or there was no answer that says that it was not.
 * - undefined when nothing changed.
 */
export function showDialog(title, build, note) {
  if (!title) throw new Error("A dialog needs a title.");
  return new Promise((resolve) => {
    const dialog = element("dialog");
    dialog.setAttribute("aria-label", title);
    const toolBar = createToolBar();
    const problem = createProblemMessage();
    let result;
    let isUnsure = false;
    const close = (value) => {
      result = value;
      dialog.close();
    };
    async function send(change) {
      if (toolBar.inert) return;
      toolBar.inert = true;
      try {
        await change();
        close(true);
      } catch (error) {
        if (!(error.status >= 400 && error.status < 500)) isUnsure = true;
        problem.textContent = error.message;
        toolBar.inert = false;
        if (!dialog.open) alert(`A change in "${title}" may not be saved. ${error.message}`);
      }
    }
    const content = build({ close, toolBar, send, problem });
    const dismiss = createIconButton("close", "Close", () => close());
    // The problem is with the title, which does not scroll.
    const top = element(
      "div",
      "",
      element("h2", "", title),
      note && element("p", "note", note),
      problem,
    );
    dialog.append(element("div", "dialog-header", top, dismiss), ...content);
    if (toolBar.children.length) dialog.append(toolBar);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(result ?? (toolBar.inert || isUnsure ? "unsure" : undefined));
    });
    openDialog(dialog);
  });
}

/**
 * Open a dialog from a page, and load the page again if something changed. If the dialog could not
 * open, the page also loads again, and says what is wrong if it still is. After adding an item, the
 * search of the page is empty, or else it could hide it.
 */
export async function openFromPage(open, reload, isNew = false) {
  try {
    if (!(await open())) return;
    if (isNew) history.replaceState({ ...history.state, search: "" }, "");
  } catch (error) {
    console.error(error);
  }
  reload();
}

/** A random UUID. The browser only has crypto.randomUUID() with HTTPS, which the server lacks. */
export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const digits = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return digits.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}
