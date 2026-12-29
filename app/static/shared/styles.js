import { addressDay, createDayRow, dayAddress } from "./day.js";
import {
  button,
  createBar,
  createCheckbox,
  createChoices,
  createEntries,
  createEntry,
  createGroup,
  createHeading,
  createRow,
  createToggleButton,
  createToggles,
  createWarning,
  dateField,
  dateInput,
  element,
  field,
  iconButton,
  measure,
  nameWithHeart,
  numberInput,
  openFromPage,
  problemText,
  saveButton,
  showDialog,
  valueOf,
} from "./dom.js";
import { createDropdown } from "./dropdown.js";
import { number, today } from "./format.js";
import { createSortableList } from "./sortable.js";
import { createLine, createSearchTable, createSection, createTable } from "./table.js";

const LONG_NAME = "Whole wheat tortilla with chia and flaxseed, no added sugar, family size";

const COLORS = [
  ["--bg", "The page and dialogs"],
  ["--surface", "Cards and tables"],
  ["--raised", "Inputs, dropdowns and menus"],
  ["--border", "Lines of a table"],
  ["--text", "Normal text"],
  ["--muted", "Less important text"],
  ["--accent", "Main button, and what is chosen"],
  ["--accent-hover", "The same, under the pointer"],
  ["--on-accent", "Text and icons on them"],
  ["--accent-soft", "Normal buttons"],
  ["--accent-text", "Links"],
  ["--planned", "What is only planned, in a bar"],
  ["--problem", "Errors"],
];

const MEALS = ["Breakfast", "Lunch", "Snack", "Dinner"].map((text) => ({ value: text, text }));
const UNITS = ["g", "ml"].map((text) => ({ value: text, text }));
const SERVINGS = [
  { value: "bar", text: "bar (45 g)", short: "bar" },
  { value: "g", text: "g" },
];
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((text) => ({ value: text, text }));
const MODES = ["Automatic", "Manual"].map((text) => ({ value: text, text }));

const createFoods = () => [
  {
    name: "Pancakes",
    note: "130 g Hot cake mix, 120 ml Milk",
    calories: 785,
    done: true,
    isFavorite: true,
  },
  { name: "Greek yogurt", note: "La Vaquita · 170 g", calories: 124, done: true },
  { name: LONG_NAME, note: "Panadería San Juan · 1,000 g", calories: 12345, done: false },
  { name: "Banana", note: "120 g", calories: 107, done: false },
];

/**
 * Most of the components, with made-up data, to see how they look. Nothing is saved: a reload brings
 * all of it back.
 */
export async function showStyles(reload, value) {
  return element(
    "div",
    "",
    showDayRow(addressDay(value)),
    ...showTables(),
    showInfoRows(),
    showInputRows(),
    showFields(),
    showButtons(),
    showBar(),
    ...showLists(),
    showText(),
    showTiles(),
    showColors(),
  );
}

const section = (title, ...children) =>
  element("section", "", createHeading("h3", title), ...children);

/** Its day is in the address, so it survives a reload. A page of a day would also load its data. */
function showDayRow(day) {
  const openDay = (newDay) => history.replaceState(history.state, "", dayAddress("styles", newDay));
  const row = createDayRow(openDay, openDay);
  row.setDay(day);
  return section("Row of the day", row.node);
}

/** The search is above a table where the lines have a checkbox, open a dialog and can be deleted. */
function showTables() {
  let foods = createFoods();
  const restore = iconButton("add", "Bring all of them back", () => {
    foods = createFoods();
    show();
  });
  const table = createSearchTable("food", createFoodLine, { isPage: true, action: restore });
  const show = () => table.show(foods);

  function createFoodLine(food) {
    return createLine({
      title: nameWithHeart(food.name, food.isFavorite),
      value: `${number(food.calories)} kcal`,
      note: food.note,
      check: createCheckbox(`${food.name}: eaten`, food.done, (done) => {
        food.done = done;
      }),
      onOpen: () => openFromPage(() => openFood(food, () => remove(food)), show),
      onRemove: () => remove(food),
      question: `Delete ${food.name} from Breakfast?`,
    });
  }

  function remove(food) {
    foods = foods.filter((other) => other !== food);
    show();
  }

  show();
  return [
    section(
      "Search and table",
      table.node,
      element("p", "note below", "Swipe a line to the left to delete it, or tap it to open it."),
    ),
    section(
      "Table to read",
      createTable([
        createLine({ title: "Oats", value: "11 g", note: "80 g", noteValue: "On track" }),
        createLine({ title: "Banana", value: "3 g" }),
        createLine({ title: "Total", value: "14 g" }),
      ]),
    ),
  ];
}

const createMacronutrients = (calories) =>
  createEntries("Macronutrients", [
    createEntry("Calories", number(calories), "kcal"),
    createEntry("Protein", "17", "g"),
    createEntry("Carbs", "7", "g"),
    createEntry("Fats", "3", "g"),
  ]);

const showInfoRows = () => createMacronutrients(124);

const showInputRows = () =>
  createEntries("Nutrition facts", [
    createEntry("Serving", numberInput(100, { above: 0 }), createDropdown("Unit", UNITS, "g")),
    createEntry("Calories", numberInput(12345), "kcal"),
    createEntry("Protein", numberInput(3.1), "g"),
    createEntry("Carbs", numberInput(4.8), "g"),
    createEntry(LONG_NAME, numberInput(), "mg"),
    createEntry("Usual in", createDropdown("Usual in", MEALS, "Breakfast")),
  ]);

/** A dialog with all of its parts. */
function openFood(food, onRemove) {
  let { isFavorite } = food;
  const build = ({ icons, send }) => {
    const quantity = numberInput(1, { above: 0, max: 99_999 });
    quantity.required = true;
    const form = element(
      "form",
      "form",
      createEntries("", [
        createEntry("Quantity", quantity, createDropdown("Unit", SERVINGS, "bar")),
      ]),
      createMacronutrients(food.calories),
      field("Meal", createDropdown("Meal", MEALS, "Breakfast")),
      field("Notes", element("textarea")),
      createOptional(),
    );
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      send(async () => (food.isFavorite = isFavorite));
    });
    const remove = () => confirm(`Delete ${food.name}?`) && send(async () => onRemove());
    icons.append(
      iconButton("delete", "Delete food", remove),
      createToggleButton("favorite", "Favorite", isFavorite, (isOn) => (isFavorite = isOn)),
      saveButton("Save food", form),
    );
    return [form];
  };
  return showDialog(food.name, build, food.note);
}

/** Two fields side by side, in a group that opens */
const createOptional = () =>
  createGroup(
    "Optional fields",
    element(
      "div",
      "pair",
      field("Fiber", measure(numberInput(24, { min: 0 }), "g")),
      field("Sodium", measure(numberInput(null, { min: 0 }), "mg")),
    ),
  );

function showFields() {
  const text = (value, placeholder = "") => Object.assign(element("input"), { value, placeholder });
  const disabled = Object.assign(text("Not possible now"), { disabled: true });
  const days = createToggles("Days of the week", DAYS, ["Mo", "We"]);
  days.classList.add("days");
  return section(
    "Fields",
    element(
      "div",
      "form",
      field("Text", text("Milk")),
      field("Empty, with a placeholder", text("", "Generic")),
      field("Disabled", disabled),
      field("Long text", Object.assign(element("textarea"), { rows: 3, value: LONG_NAME })),
      dateField("Date", today(), () => {}),
      field("Empty date", dateInput("Empty date", null, () => {}).node),
      field("Dropdown", createDropdown("Dropdown", MEALS, "Lunch")),
      field("Several options", createToggles("Several options", MEALS, ["Breakfast", "Snack"])),
      field("Days of the week", days),
      field("One option", createChoices("One option", MODES, "Automatic")),
      createOptional(),
    ),
  );
}

function showButtons() {
  const disabled = Object.assign(button("Disabled"), { disabled: true });
  return section(
    "Buttons",
    element("div", "samples", button("Normal"), button("Main", null, "primary"), disabled),
    element(
      "div",
      "samples",
      iconButton("add", "Add", null, "primary"),
      iconButton("check", "Save", null, "primary"),
      iconButton("edit", "Edit"),
      iconButton("delete", "Delete"),
      createCheckbox("On", true, () => {}),
      createCheckbox("Off", false, () => {}),
      createToggleButton("favorite", "Stays on", true),
      createToggleButton("favorite", "Stays off", false),
    ),
  );
}

/** A value with its goal. It has an exclamation when it is outside of its limits. */
function showBar() {
  const GOAL = 80;
  const PLANNED = 20;
  const input = numberInput(50, { min: 0, max: 99_999 });
  const card = element("div", "card");
  function show() {
    const value = valueOf(input); // null while it is not valid
    const isHigh = value > GOAL * 1.1;
    card.replaceChildren(
      element("div", "note", "Value ", isHigh ? createWarning() : null),
      element("div", "", `${number(value)} `, element("span", "note", `of ${GOAL} km`)),
      createBar(value / GOAL, PLANNED / GOAL),
      element("div", "note", isHigh ? "High" : `${PLANNED} km more are planned`),
    );
  }
  input.addEventListener("input", show);
  show();
  return section(
    "Bar with a goal",
    element("div", "form", card, createEntries("", [createEntry("Value", input, "km")])),
  );
}

function showLists() {
  const buttons = (name) => [
    iconButton("edit", `Edit ${name}`),
    iconButton("delete", `Delete ${name}`),
  ];
  const items = [{ name: "First" }, { name: "Second" }, { name: LONG_NAME }];
  return [
    section(
      "List",
      element(
        "ol",
        "list",
        createRow("With a note", "And its buttons", buttons("With a note")),
        createRow("With a checkbox", "", [], createCheckbox("Done", true, () => {})),
      ),
    ),
    section(
      "List to put in order",
      createSortableList(
        items,
        ({ name }, handle) => createRow(name, "", buttons(name), handle),
        () => true,
      ),
    ),
  ];
}

function showText() {
  const link = Object.assign(element("a", "", "a link"), { href: "#styles" });
  return element(
    "section",
    "",
    createHeading("h3", "Heading with a button", iconButton("add", "Add")),
    element("p", "", "Normal text, with ", link, "."),
    element("p", "note", "A note, a hint or a date"),
    problemText("A problem: the server did not answer."),
    ...createSection("Smaller heading, for a group", [createLine({ title: "Its table" })]),
  );
}

function showTiles() {
  const tile = (title, value, note) =>
    element(
      "div",
      "tile",
      element("div", "label", title),
      element("div", "value", value),
      element("div", "note", note),
    );
  return section(
    "Tiles",
    element("div", "tiles", tile("Latest", "72.5", "Dec 5, 2026"), tile("Average", "71", "7 days")),
  );
}

function showColors() {
  const lines = COLORS.map(([name, use]) => {
    const color = element("span", "swatch");
    color.style.background = `var(${name})`;
    return createLine({ title: name, value: color, note: use });
  });
  return section("Colors", createTable(lines));
}
