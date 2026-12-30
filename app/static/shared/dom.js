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
  const node = createIconButton("check_box_outline_blank", label, toggle, "checkbox");
  node.setAttribute("role", "checkbox");
  let saved = checked;
  let busy = false;
  show(checked);

  function show(value) {
    checked = value;
    node.setAttribute("aria-checked", checked);
    node.firstElementChild.dataset.icon = checked ? "check_box_filled" : "check_box_outline_blank";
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

/** A name, with its Favorite mark if it is one. The heart is never alone in the next line. */
export function createFavoriteMark(name, isFavorite) {
  if (!isFavorite) return name;
  const heart = icon("favorite_filled");
  heart.classList.add("favorite-mark");
  heart.setAttribute("role", "img");
  heart.setAttribute("aria-label", "Favorite");
  const start = name.lastIndexOf(" ") + 1;
  const end = element("span", "keep", `${name.slice(start)} `, heart);
  return element("span", "", name.slice(0, start), end);
}

/**
 * The heading of a section, with its button at the right, such as a "+", if it has one. `tag` is
 * "h2" in a page, and "h3" in a dialog or below the name of an admin page.
 */
export const createHeading = (tag, text, action) =>
  element("div", "heading", element(tag, "", text), action);

/** A smaller heading, such as the group or the date of what is below it */
export const createGroupHeading = (text) => element("h3", "group-heading", text);

/**
 * What a page or a section shows instead of its content. `kind` is "loading", "empty" or "error", and
 * `action` is a button below the text, such as "Try again".
 */
export function createPageMessage(kind, text, action) {
  const node = element("div", `page-message ${kind}`, element("p", "", text), action);
  node.setAttribute("role", kind === "error" ? "alert" : "status");
  return node;
}

/** A surface for what belongs together and is not a list, such as some Goal bars */
export const createCard = (...children) => element("div", "card", ...children);

/** A few important values, side by side. Each one is made by `createTile()`. */
export const createTiles = (...tiles) => element("div", "tiles", ...tiles);

/** The value is a text, such as `number(72.5, 1)`, which gives "–" when it is not known. */
export const createTile = (label, value, note) =>
  element(
    "div",
    "tile",
    element("div", "label", label),
    element("div", "value", value),
    note && element("div", "note", note),
  );

/**
 * The buttons that stay at the bottom of a page or a dialog, in this order: delete and the ones that
 * stay on, which go to the left, and then add, edit and save. In a page, it is the last thing in what
 * the page returns.
 */
export const createBottomBar = (...buttons) => element("div", "bottom-bar", ...buttons);

/**
 * A control with its label above. A dropdown and the buttons to choose have a label of their own, so
 * a tap on this one does nothing.
 */
export const createField = (label, control) =>
  element(
    control.matches(".dropdown, .multiple-choice, .single-choice") ? "div" : "label",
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
  let problem = "";
  if (value <= above) problem = `It has to be more than ${number(above)}.`;
  else if (value < min) problem = `It cannot be less than ${number(min)}.`;
  else if (value >= below) problem = `It has to be less than ${number(below)}.`;
  else if (value > max) problem = `It can be ${number(max)} at most.`;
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

/** A number with its unit, which is a text or a dropdown. */
export const createMeasure = (control, unit) =>
  element(
    "span",
    "measure",
    control,
    typeof unit === "string" ? element("span", "note", unit) : unit,
  );

let entries = 0;

/**
 * A line of a Value list or an Input list: its text at the left, and at the right its value and its
 * unit. In a Value list, the value is a text. In an Input list, it is a control to change it, such as
 * `createNumberInput()` or a dropdown. The text can also be an element, with a checkbox or a button.
 */
export function createEntry(label, value, unit) {
  const content = createMeasure(
    typeof value === "string" ? element("span", "number", value) : value,
    unit,
  );
  const isInput = value instanceof HTMLInputElement;
  // With a dropdown as its unit, only the text is the label.
  const isLabel = isInput && !(unit instanceof Node);
  const text = element(isInput && !isLabel ? "label" : "span", "", label);
  const entry = element(isLabel ? "label" : "div", "entry", text, content);
  if (isInput) {
    value.id = `entry-${++entries}`;
    // Or else a tap acts on the first control, which can be the one in the text.
    (isLabel ? entry : text).htmlFor = value.id;
  }
  return entry;
}

const createEntries = (className, title, entries, action) =>
  element(
    "section",
    "",
    title && createHeading("h3", title, action),
    element("div", className, ...entries),
  );

/**
 * Values to read, one for each line, which `createEntry()` makes. `title` is their heading, or "", and
 * `action` is the button of that heading.
 */
export const createValueList = (title, entries, action) =>
  createEntries("value-list", title, entries, action);

/** The same, with a control in each line, to change the values */
export const createInputList = (title, entries, action) =>
  createEntries("input-list", title, entries, action);

/** A search, with an "x" to delete its text. `onInput` receives the text each time it changes. */
export function createSearch(label, onInput, value = "") {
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
  return element("span", "search", input, clear);
}

/**
 * Several buttons, where any number of them can be on. Each option is { value, text }. `onChange`
 * receives the values that are on.
 */
export function createMultipleChoice(label, options, values, onChange) {
  const chosen = new Set(values);
  const buttons = options.map(({ value, text }) => {
    const node = createButton(text, () => {
      if (!chosen.delete(value)) chosen.add(value);
      node.setAttribute("aria-pressed", chosen.has(value));
      onChange?.([...chosen]);
    });
    node.setAttribute("aria-pressed", chosen.has(value));
    return node;
  });
  const group = element("div", "multiple-choice", ...buttons);
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", label);
  return group;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((text, index) => ({
  value: index + 1,
  text,
}));

/**
 * A Multiple choice of the days of the week, in one line. The values go from 1, which is Monday, to 7,
 * like the `isodow` of PostgreSQL.
 */
export function createWeekdayChoice(label, values, onChange) {
  const node = createMultipleChoice(label, WEEKDAYS, values, onChange);
  node.classList.add("week");
  return node;
}

let choices = 0;

/**
 * A few options where only one can be on, as radio buttons that look like the ones that stay on.
 * Each option is { value, text }. `onChange` receives the value of the one that is on. Without a
 * `value`, none is on, and the form is not sent until the user chooses one.
 */
export function createSingleChoice(label, options, value, onChange) {
  const name = `choices-${++choices}`;
  const labels = options.map((option) => {
    const input = element("input");
    const checked = option.value === value;
    Object.assign(input, { type: "radio", name, required: true, checked });
    input.addEventListener("change", () => onChange?.(option.value));
    return element("label", "", input, option.text);
  });
  const group = element("div", "single-choice", ...labels);
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", label);
  return group;
}

/** Fields that are used less, in a group that opens. It starts open with `open = true`. */
export function createFieldGroup(title, ...children) {
  const node = element("details", "field-group", element("summary", "", title), ...children);
  // While it is closed, the browser could not show what is wrong in one of its fields.
  node.addEventListener("invalid", () => (node.open = true), true);
  return node;
}

/** The exclamation of a value that is outside of its limits, after its name */
export const createWarningMark = () => element("span", "warning-mark", icon("priority_high"));

// A bar goes from 0 to 130% of the goal, with two marks at 90% and 110%, where it is on track.
const BAR = 1.3;
const LOW = 0.9;
const HIGH = 1.1;

/** What is done, and after it what is only planned. Both are parts of the goal, such as 0.5. */
function createBar(done, planned) {
  const first = Math.min(done / BAR, 1);
  const widths = { done: first, planned: Math.min(planned / BAR, 1 - first) };
  const parts = Object.entries(widths).map(([name, width]) => {
    const part = element("span", name);
    part.style.width = `${width * 100}%`;
    return part;
  });
  const marks = element("span", "marks");
  marks.style.left = `${(LOW / BAR) * 100}%`;
  marks.style.width = `${((HIGH - LOW) / BAR) * 100}%`;
  return element("div", "bar", element("span", "fill", ...parts), marks);
}

/**
 * How much of a goal is done, with its text: "50 of 80 km", and below the bar what is only planned.
 * Above 110% of the goal, the label has a Warning mark. Without a `goal`, there is no bar. `digits` are
 * the decimals of the numbers. It goes in a Card, alone or with others.
 */
export function createGoalBar({ label, value, goal, planned = 0, unit = "", digits = 0 }) {
  const isHigh = Boolean(goal) && value > goal * HIGH;
  const rest = goal ? `of ${number(goal, digits)} ${unit}` : unit;
  const notes = [
    isHigh && "Above the goal",
    planned > 0 && `${number(planned, digits)} ${unit} planned`,
  ];
  return element(
    "div",
    "goal-bar",
    element(
      "div",
      "amounts",
      element("span", "", label, isHigh ? " " : null, isHigh ? createWarningMark() : null),
      element("span", "", `${number(value, digits)} `, element("span", "note", rest)),
    ),
    goal ? createBar(value / goal, planned / goal) : null,
    element("div", "note", notes.filter(Boolean).join(" · ")),
  );
}

/**
 * Items with all of their buttons in the same row. Each one is made by `createActionItem()`. For a list
 * to put in order, see `createSortableList()`.
 */
export const createActionList = (...items) => element("ol", "action-list", ...items);

/** An item, with its buttons at the right. `start` is the handle or the checkbox at the left. */
export const createActionItem = (title, note, buttons, start) =>
  element(
    "li",
    "card action-item",
    start,
    element("div", "names", element("strong", "", title), note && element("span", "note", note)),
    element("div", "icons", ...buttons),
  );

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

/**
 * Show a dialog, and wait until it closes. `build` returns what is inside. It receives `close`, and
 * `bottomBar`, to append its buttons, as `createBottomBar()` says. `note` goes below the title, such as
 * the date of an entry.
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
  return new Promise((resolve) => {
    const dialog = element("dialog");
    const bottomBar = createBottomBar();
    const problem = createProblemMessage();
    let result;
    let isUnsure = false;
    const close = (value) => {
      result = value;
      dialog.close();
    };
    async function send(change) {
      if (bottomBar.inert) return;
      bottomBar.inert = true;
      try {
        await change();
        close(true);
      } catch (error) {
        if (!(error.status >= 400 && error.status < 500)) isUnsure = true;
        problem.textContent = error.message;
        bottomBar.inert = false;
        if (!dialog.open) alert(`A change in "${title}" may not be saved. ${error.message}`);
      }
    }
    const content = build({ close, bottomBar, send, problem });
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
    if (bottomBar.children.length) dialog.append(bottomBar);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(result ?? (bottomBar.inert || isUnsure ? "unsure" : undefined));
    });
    document.body.append(dialog);
    dialog.showModal();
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
