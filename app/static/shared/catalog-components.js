import { loadForDialog } from "./api.js";
import { createDayPicker } from "./day.js";
import {
  createActionItem,
  createActionList,
  createBottomBar,
  createButton,
  createCard,
  createCheckbox,
  createDateField,
  createDateInput,
  createEntry,
  createFavoriteMark,
  createField,
  createFieldGroup,
  createGoalBar,
  createGroupHeading,
  createHeading,
  createIconButton,
  createInputList,
  createLongTextInput,
  createMeasure,
  createMultipleChoice,
  createNameInput,
  createNumberInput,
  createPageMessage,
  createProblemMessage,
  createSaveButton,
  createSearch,
  createSingleChoice,
  createTextInput,
  createTile,
  createTiles,
  createToggleButton,
  createValueList,
  createWarningMark,
  createWeekdayChoice,
  element,
  icon,
  openFromPage,
  sendFromPage,
  showDialog,
} from "./dom.js";
import { createDropdown } from "./dropdown.js";
import { number, today } from "./format.js";
import { createAdminMenu, createTabs, createTitleBar, showCurrent } from "./page.js";
import { createSortableList } from "./sortable.js";
import { createSearchTable, createTable, createTableGroup, createTableLine } from "./table.js";

// The texts of the samples are the names of the parts, to use them when describing a page.
const LONG = "A long text that does not fit in one line, to see where it continues";
const LARGE = 1234567;

const createOptions = (count, text = "Option") =>
  Array.from({ length: count }, (_, index) => ({ value: index + 1, text: `${text} ${index + 1}` }));
const OPTIONS = createOptions(3);
const UNITS = ["kg", "g", "ml"].map((text) => ({ value: text, text }));
const createLinks = (...texts) => texts.map((text) => ({ name: text.replace(" ", "-"), text }));

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
const nothing = () => {};

async function fail() {
  await wait(500);
  throw new Error("The server did not answer.");
}

const disable = (control) => Object.assign(control, { disabled: true });
const createIcons = (isDisabled = false) =>
  ["edit", "delete"].map((name) =>
    Object.assign(createIconButton(name, `Icon button: ${name}`), { disabled: isDisabled }),
  );
const createForm = (...children) => element("div", "form", ...children);
const createSamples = (...children) => element("div", "samples", ...children);
const createScreen = (...children) => element("div", "screen", ...children);
const createText = (text) => element("p", "", text);

/** The tabs or the Day picker, with the main button of the page */
const createPageBar = (node, name = "add") =>
  element(
    "div",
    "page-bar",
    node,
    element("div", "page-action", createIconButton(name, "Main button", null, "main")),
  );

function createTabsSample(names, current) {
  const node = createTabs(createLinks(...names));
  requestAnimationFrame(() => showCurrent(node, current)); // once it has a size
  return element("div", "page-bar", node);
}

function createAdminMenuSample(current) {
  const adminMenu = createAdminMenu(createLinks("Page 1", "Page 2", "Page 3"));
  const isOpen = showCurrent(adminMenu.menu, current);
  adminMenu.button.setAttribute("aria-current", isOpen ? "page" : "false");
  return createTitleBar("Title", adminMenu);
}

/** Deleting asks first, and then the line is only hidden until the page loads again. */
const createRemovableLine = (title) => {
  const line = createTableLine({
    title,
    value: "Value",
    note: "Swipe to the left",
    onRemove: () => line.remove(),
  });
  return line;
};

function createSearchSample(search = "") {
  const table = createSearchTable("item", ({ name, note }) => createTableLine({ title: name, note }), {
    action: createIconButton("add", "Add"),
  });
  table.show(["Title 1", "Title 2", "Title 3"].map((name) => ({ name, note: "Note" })));
  const input = table.node.querySelector("input");
  input.value = search;
  input.dispatchEvent(new Event("input"));
  return table.node;
}

function createSortableSample(names, onMove, problem) {
  const items = names.map((name) => ({ name }));
  const createItem = ({ name }, handle) => createActionItem(name, "Note", createIcons(), handle);
  return element("div", "", problem, createSortableList(items, createItem, onMove));
}

/** What a browser does with a field that is not valid is only seen after saving. */
function createFormSample(...children) {
  const save = createButton("Save", null, "main");
  save.type = "submit";
  const form = element("form", "form", ...children, save);
  form.addEventListener("submit", (event) => event.preventDefault());
  return form;
}

const createRequiredNumber = (value, limits) =>
  Object.assign(createNumberInput(value, limits), { required: true });

/** A button that opens a dialog. `save` is what its Save button does, and `load` what it waits for. */
function createDialogSample({ title, note, content, buttons = () => [], save, load = nothing }) {
  const build = ({ bottomBar, send }) => {
    const form = element("form", "form", ...content());
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      send(save);
    });
    bottomBar.append(...buttons(send));
    if (save) bottomBar.append(createSaveButton("Save", form));
    return [form];
  };
  const open = async () => {
    const loaded = await loadForDialog(async () => {
      await load();
      return true;
    });
    if (loaded) return showDialog(title, build, note);
  };
  return createButton("Open", () => openFromPage(open, nothing));
}

const createDeleteButton = (send) =>
  createIconButton("delete", "Delete", () => confirm("Delete Title?") && send(nothing));

const createColorLine = ([name, use]) => {
  const color = element("span", "swatch");
  color.style.background = `var(${name})`;
  return createTableLine({ title: name, value: color, note: use });
};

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
  ["--planned", "What is only planned, in a Goal bar"],
  ["--problem", "Errors"],
  ["--shadow", "Around a menu that is open"],
  ["--backdrop", "Over the page, behind a dialog"],
];

const ICONS = [
  "add",
  "arrow_drop_down",
  "check",
  "check_box",
  "check_box_filled",
  "check_box_outline_blank",
  "close",
  "delete",
  "dns",
  "drag_handle",
  "edit",
  "favorite",
  "favorite_filled",
  "home",
  "priority_high",
];

/**
 * Every component, in the sections of docs/styles/components.md. tests/shared/test_styles.py checks
 * that both have the same names, and that each one is also a class. `code` has the functions that make
 * it, and `scenarios` a function for each sample.
 */
export const SECTIONS = [
  {
    name: "page",
    text: "The page",
    components: [
      {
        name: "Title bar",
        code: "createTitleBar",
        use: "The title opens the main page, and the home icon goes to the home page of the server.",
        scenarios: {
          Normal: () => createTitleBar("Title"),
          "With an Admin menu": () =>
            createTitleBar("Title", createAdminMenu(createLinks("Page 1", "Page 2"))),
          "Long title": () => createTitleBar(LONG, createAdminMenu(createLinks("Page 1"))),
        },
      },
      {
        name: "Tabs",
        code: "createTabs",
        use: "The pages that are used often. At their right is the main button of the page.",
        scenarios: {
          "Several, with a main button": () =>
            createPageBar(createTabsSample(["Tab 1", "Tab 2", "Tab 3"], "Tab-2").firstChild),
          One: () => createTabsSample(["Tab 1"], "Tab-1"),
          "None is open": () => createTabsSample(["Tab 1", "Tab 2"], ""),
          "More than fit": () =>
            createTabsSample(["First tab", "Second tab", "Third tab", "Fourth tab", "Fifth tab"], "Third-tab"),
        },
      },
      {
        name: "Admin menu",
        code: "createAdminMenu",
        use: "The admin button opens a menu with the pages that are used less.",
        scenarios: {
          "Tap to open it": () => createAdminMenuSample(),
          "On one of its pages": () => createAdminMenuSample("Page-2"),
        },
      },
      {
        name: "Day picker",
        code: "createDayPicker",
        use: "For a page that shows a day: the previous one, the date and the next one.",
        scenarios: {
          Normal: () => createDayPicker(nothing, nothing).node,
          "With a main button": () => createPageBar(createDayPicker(nothing, nothing).node),
          "Another day": () => {
            const { node, setDay } = createDayPicker(nothing, nothing);
            setDay("2026-12-05");
            return node;
          },
        },
      },
      {
        name: "Heading",
        code: "createHeading",
        use: "The name of a section. It can have a button at its right.",
        scenarios: {
          "In a page": () => createHeading("h2", "Heading"),
          "In a page, with a button": () =>
            createHeading("h2", "Heading", createIconButton("add", "Add")),
          "In a dialog, or on an admin page": () => createHeading("h3", "Heading"),
          "The same, with a button": () =>
            createHeading("h3", "Heading", createIconButton("add", "Add")),
          "Long text": () => createHeading("h2", LONG, createIconButton("add", "Add")),
        },
      },
      {
        name: "Group heading",
        code: "createGroupHeading",
        use: "A smaller heading, such as the group or the date of the table below it.",
        scenarios: {
          "Above a table": () =>
            createTableGroup("Group heading", [createTableLine({ title: "Title" })]),
          "Long text": () => createGroupHeading(LONG),
        },
      },
      {
        name: "Card",
        code: "createCard",
        use: "A surface for what belongs together and is not a list.",
        scenarios: {
          "With text": () => createCard(createText("Text"), element("p", "note", "Note")),
          "With inputs": () => createCard(createForm(createField("Label", createTextInput("Text")))),
        },
      },
      {
        name: "Bottom bar",
        code: "createBottomBar",
        use: "Buttons that stay at the bottom of a page or a dialog, always in the same order.",
        scenarios: {
          "On a page": () =>
            createScreen(
              ...createOptions(8, "Content").map(({ text }) => createText(text)),
              createBottomBar(
                createIconButton("delete", "Delete"),
                createToggleButton("favorite", "Toggle button", true),
                createIconButton("add", "Add"),
                createIconButton("edit", "Edit"),
                createIconButton("check", "Save", null, "main"),
              ),
            ),
          "Only one button": () =>
            createBottomBar(createIconButton("check", "Save", null, "main")),
          "While it saves": () =>
            Object.assign(
              createBottomBar(
                createIconButton("delete", "Delete"),
                createIconButton("check", "Save", null, "main"),
              ),
              { inert: true },
            ),
        },
      },
      {
        name: "Page message",
        code: "createPageMessage",
        use: "Instead of the content of a page or a section: it loads, it is empty, or it failed.",
        scenarios: {
          Loading: () => createPageMessage("loading", "Loading…"),
          Empty: () => createPageMessage("empty", "There are no items yet."),
          "Empty, with a button": () =>
            createPageMessage("empty", "There are no items yet.", createButton("Add", null, "main")),
          Error: () =>
            createPageMessage("error", "The server did not answer.", createButton("Try again")),
        },
      },
      {
        name: "Problem message",
        code: "createProblemMessage",
        use: "Why a change was not saved, above the list or next to the title of the dialog.",
        scenarios: {
          Normal: () => createProblemMessage("The server did not answer."),
          "Long text": () => createProblemMessage(LONG),
        },
      },
    ],
  },
  {
    name: "lists",
    text: "Lists and values",
    components: [
      {
        name: "Tiles",
        code: "createTiles, createTile",
        use: "A few important values, side by side.",
        scenarios: {
          Two: () =>
            createTiles(createTile("Label", "12.5", "Note"), createTile("Label", "12.5", "Note")),
          One: () => createTiles(createTile("Label", "12.5", "Note")),
          "Three, without a note": () =>
            createTiles(...createOptions(3, "Label").map(({ text }) => createTile(text, "12.5"))),
          "Large number": () =>
            createTiles(createTile("Label", number(LARGE)), createTile("Label", `${number(LARGE)} kg`)),
          "Unknown value": () =>
            createTiles(createTile("Label", number(null), "Note"), createTile("Label", "0", "Note")),
          "Long text": () => createTiles(createTile(LONG, "12.5", LONG), createTile("Label", "12.5")),
        },
      },
      {
        name: "Action list",
        code: "createActionList, createActionItem",
        use: "Items with all of their buttons in sight. A Table is better when a tap opens the item.",
        scenarios: {
          "With buttons": () =>
            createActionList(
              createActionItem("Title", "Note", createIcons()),
              createActionItem("Title", "", createIcons()),
            ),
          "With a checkbox": () =>
            createActionList(
              createActionItem("Title", "Note", [], createCheckbox("Checkbox", true, nothing)),
              createActionItem("Title", "", createIcons(), createCheckbox("Checkbox", false, nothing)),
            ),
          "Long text": () => createActionList(createActionItem(LONG, LONG, createIcons())),
          "Disabled buttons": () =>
            createActionList(createActionItem("Title", "Note", createIcons(true))),
          Empty: () => createPageMessage("empty", "There are no items yet."),
        },
      },
      {
        name: "Sortable list",
        code: "createSortableList, createActionItem",
        use: "An Action list where the items move, by dragging their handle or with the keyboard.",
        scenarios: {
          Normal: () => createSortableSample(["Title 1", "Title 2", LONG], nothing),
          "One item": () => createSortableSample(["Title 1"], nothing),
          "The order is not saved": () => {
            const problem = createProblemMessage();
            const save = () => sendFromPage(fail, problem, "Items");
            return createSortableSample(["Title 1", "Title 2", "Title 3"], save, problem);
          },
        },
      },
      {
        name: "Table",
        code: "createTable, createTableLine, createTableGroup",
        use: "A card with a line for each item, for many items or when each one has a value.",
        scenarios: {
          "Read-only": () =>
            createTable([
              createTableLine({ title: "Title", value: "Value", note: "Note", noteValue: "Note value" }),
              createTableLine({ title: "Title", value: "Value", note: "Note" }),
              createTableLine({ title: "Title", value: "Value" }),
              createTableLine({ title: "Title" }),
            ]),
          "A tap opens the item": () =>
            createTable([
              createTableLine({ title: "Title", value: "Value", note: "Note", onOpen: nothing }),
              createTableLine({ title: "Title", value: "Value", onOpen: nothing }),
            ]),
          "With a checkbox": () =>
            createTable(
              [true, false].map((isOn) =>
                createTableLine({
                  title: "Title",
                  value: "Value",
                  note: "Note",
                  check: createCheckbox("Checkbox", isOn, nothing),
                  onOpen: nothing,
                }),
              ),
            ),
          "Swipe to delete": () => createTable(["Title 1", "Title 2"].map(createRemovableLine)),
          "Long text and long value": () =>
            createTable([
              createTableLine({ title: LONG, value: number(LARGE), note: LONG, noteValue: LONG }),
              createTableLine({ title: "Title", value: LONG }),
            ]),
          "Unknown value": () => createTable([createTableLine({ title: "Title", value: number(null) })]),
          "In groups": () => [
            ...createTableGroup("Group 1", [createTableLine({ title: "Title", value: "Value" })]),
            ...createTableGroup("Group 2", [createTableLine({ title: "Title", value: "Value" })]),
          ],
          Empty: () => createTable([], "There are no items yet."),
        },
      },
      {
        name: "Search",
        code: "createSearch, createSearchTable",
        use: "Finds the items of a list while its text is typed. It can have an add button.",
        scenarios: {
          "With a table and an add button": () => createSearchSample(),
          "No results": () => createSearchSample("Other"),
          Alone: () => createSearch("Search", nothing),
          "With text": () => createSearch("Search", nothing, LONG),
        },
      },
      {
        name: "Value list",
        code: "createValueList, createEntry",
        use: "Values to read, one for each line, with no card and no lines between them.",
        scenarios: {
          "With a heading": () =>
            createValueList("Heading", [
              createEntry("Label", "12", "kg"),
              createEntry("Label", "1,234", "ml"),
              createEntry("Label", "Value"),
            ]),
          "With a button": () =>
            createValueList(
              "Heading",
              [createEntry("Label", "12", "kg")],
              createIconButton("edit", "Edit"),
            ),
          "Without a heading": () => createValueList("", [createEntry("Label", "12", "kg")]),
          "Long text and large number": () =>
            createValueList("Heading", [
              createEntry(LONG, number(LARGE), "kg"),
              createEntry("Label", "12", "kg"),
            ]),
          "Unknown value": () => createValueList("Heading", [createEntry("Label", number(null), "kg")]),
        },
      },
      {
        name: "Input list",
        code: "createInputList, createEntry",
        use: "A Value list to change the values: numbers and short options, one for each line.",
        scenarios: {
          Normal: () =>
            createInputList("Heading", [
              createEntry("Number", createNumberInput(12), "kg"),
              createEntry("Empty", createNumberInput(), "ml"),
              createEntry("Dropdown as unit", createNumberInput(12), createDropdown("Unit", UNITS, "g")),
              createEntry("Dropdown", createDropdown("Dropdown", OPTIONS, 1)),
              createEntry(LONG, createNumberInput(12345), "kg"),
            ]),
          Disabled: () =>
            createInputList("Heading", [
              createEntry("Number", disable(createNumberInput(12)), "kg"),
              createEntry("Dropdown", disable(createDropdown("Dropdown", OPTIONS, 1))),
            ]),
          "Not valid: tap Save": () =>
            createFormSample(
              createInputList("", [
                createEntry("From 1 to 10", createRequiredNumber(12, { min: 1, max: 10 }), "kg"),
              ]),
            ),
        },
      },
      {
        name: "Goal bar",
        code: "createGoalBar",
        use: "How much of a goal is done. The two marks are where it starts and ends to be on track.",
        scenarios: {
          "With something planned": () => createGoalSample({ value: 50, planned: 20 }),
          "On track": () => createGoalSample({ value: 80 }),
          Zero: () => createGoalSample({ value: 0 }),
          "Above the goal": () => createGoalSample({ value: 95 }),
          "More than fits": () => createGoalSample({ value: 200, planned: 20 }),
          "Without a goal": () => createGoalSample({ value: 50, goal: null }),
          "Unknown value": () => createGoalSample({ value: null }),
          "Several in a Card": () =>
            createCard(
              createGoalBar({ label: "Label 1", value: 50, goal: 80, unit: "kg" }),
              createGoalBar({ label: LONG, value: 12345, goal: 20000, unit: "kg" }),
              createGoalBar({ label: "Label 3", value: 7.5, goal: 8, unit: "h", digits: 1 }),
            ),
        },
      },
      {
        name: "Warning mark",
        code: "createWarningMark",
        use: "After the name of a value that is outside of its limits. It is not an error.",
        scenarios: {
          "In a text": () => element("p", "", "Label ", createWarningMark()),
          "In a table": () =>
            createTable([
              createTableLine({
                title: element("span", "", "Title ", createWarningMark()),
                value: "Value",
              }),
            ]),
          "In a Value list": () =>
            createValueList("", [
              createEntry(element("span", "", "Label ", createWarningMark()), "12", "kg"),
            ]),
        },
      },
      {
        name: "Favorite mark",
        code: "createFavoriteMark",
        use: "A heart after the name of a favorite, which never goes alone to the next line.",
        scenarios: {
          "In a table": () =>
            createTable([
              createTableLine({ title: createFavoriteMark("Title", true), value: "Value" }),
              createTableLine({ title: createFavoriteMark(LONG, true), value: "Value" }),
              createTableLine({ title: createFavoriteMark("Not a favorite", false), value: "Value" }),
            ]),
        },
      },
    ],
  },
  {
    name: "forms",
    text: "Forms and dialog",
    components: [
      {
        name: "Button",
        code: "createButton, createIconButton, createSaveButton",
        use: "Each section has one main button at most. An icon button has no text.",
        scenarios: {
          "Normal, main and disabled": () =>
            createSamples(
              createButton("Normal"),
              createButton("Main", null, "main"),
              disable(createButton("Disabled")),
            ),
          "Icon: normal, main and disabled": () =>
            createSamples(
              createIconButton("edit", "Normal"),
              createIconButton("add", "Main", null, "main"),
              disable(createIconButton("edit", "Disabled")),
            ),
          "Long text": () => createButton(LONG),
        },
      },
      {
        name: "Field",
        code: "createField, createTextInput, createLongTextInput, createNumberInput, createNameInput, createMeasure",
        use: "A control with its label above, for what needs the whole width.",
        scenarios: {
          "Text, long text and number": () =>
            createForm(
              createField("Text", createTextInput("Text")),
              createField("Empty, with a placeholder", createTextInput("", { placeholder: "Placeholder" })),
              createField("Long text", createLongTextInput(LONG)),
              createField("Number", createNumberInput(12)),
              createField("Number with a unit", createMeasure(createNumberInput(12), "kg")),
            ),
          "Side by side": () =>
            element(
              "div",
              "pair",
              createField("Label", createMeasure(createNumberInput(12), "kg")),
              createField("Label", createMeasure(createNumberInput(), "ml")),
            ),
          Disabled: () =>
            createForm(
              createField("Text", disable(createTextInput("Text"))),
              createField("Long text", disable(createLongTextInput("Text"))),
            ),
          "Not valid: tap Save": () =>
            createFormSample(
              createField("Name, which cannot be empty", createNameInput()),
              createField("Number, from 1 to 10", createRequiredNumber(12, { min: 1, max: 10 })),
            ),
        },
      },
      {
        name: "Date field",
        code: "createDateField, createDateInput",
        use: "A date, which is always shown in the same format.",
        scenarios: {
          Normal: () => createDateField("Label", today(), nothing),
          Empty: () => createDateField("Label", null, nothing),
          Disabled: () => {
            const { node, input } = createDateInput("Label", today(), nothing);
            disable(input);
            return createField("Label", node);
          },
        },
      },
      {
        name: "Dropdown",
        code: "createDropdown",
        use: "One option of many, or of a few when there is little room.",
        scenarios: {
          Normal: () => createField("Label", createDropdown("Label", OPTIONS, 1)),
          "Many options": () => createField("Label", createDropdown("Label", createOptions(30), 12)),
          "Long option": () =>
            createField("Label", createDropdown("Label", [{ value: 0, text: LONG }, ...OPTIONS], 0)),
          Disabled: () => createField("Label", disable(createDropdown("Label", OPTIONS, 1))),
        },
      },
      {
        name: "Single choice",
        code: "createSingleChoice",
        use: "A few options that are always in sight, where only one can be on.",
        scenarios: {
          "Two options": () => createField("Label", createSingleChoice("Label", createOptions(2), 1)),
          "Four options": () => createField("Label", createSingleChoice("Label", createOptions(4), 2)),
          "None is on": () => createField("Label", createSingleChoice("Label", OPTIONS)),
          "Long text": () =>
            createField(
              "Label",
              createSingleChoice("Label", [{ value: 0, text: LONG }, { value: 1, text: "Option" }], 0),
            ),
        },
      },
      {
        name: "Multiple choice",
        code: "createMultipleChoice, createWeekdayChoice",
        use: "Options that are always in sight, where any number of them can be on.",
        scenarios: {
          Normal: () =>
            createField("Label", createMultipleChoice("Label", createOptions(5), [1, 3])),
          "None is on": () => createField("Label", createMultipleChoice("Label", OPTIONS, [])),
          "All are on": () => createField("Label", createMultipleChoice("Label", OPTIONS, [1, 2, 3])),
          "Long text": () =>
            createField(
              "Label",
              createMultipleChoice("Label", [{ value: 0, text: LONG }, ...OPTIONS], [0]),
            ),
          "Days of the week": () => createField("Label", createWeekdayChoice("Label", [1, 3])),
        },
      },
      {
        name: "Toggle button",
        code: "createToggleButton",
        use: "One icon button that stays on, such as the one for a favorite.",
        scenarios: {
          "On, off and disabled": () =>
            createSamples(
              createToggleButton("favorite", "On", true),
              createToggleButton("favorite", "Off", false),
              disable(createToggleButton("favorite", "Disabled", true)),
            ),
        },
      },
      {
        name: "Checkbox",
        code: "createCheckbox",
        use: "Something that is done or not. It is saved at once, and goes back if saving fails.",
        scenarios: {
          "On and off": () =>
            createSamples(createCheckbox("On", true, nothing), createCheckbox("Off", false, nothing)),
          Disabled: () =>
            createSamples(
              disable(createCheckbox("On, disabled", true, nothing)),
              disable(createCheckbox("Off, disabled", false, nothing)),
            ),
          "Saving fails": () => {
            const problem = createProblemMessage();
            const save = () => sendFromPage(fail, problem, "Title");
            const check = createCheckbox("Checkbox", false, save);
            return [problem, createActionList(createActionItem("Title", "Tap the checkbox", [], check))];
          },
        },
      },
      {
        name: "Field group",
        code: "createFieldGroup",
        use: "Fields that are used less, in a group that opens.",
        scenarios: {
          Closed: () => createFieldGroup("Optional fields", createField("Label", createTextInput())),
          Open: () =>
            Object.assign(
              createFieldGroup("Optional fields", createField("Label", createTextInput())),
              { open: true },
            ),
        },
      },
      {
        name: "Dialog",
        code: "showDialog",
        use: "To add, change or see one item. Its Bottom bar and its title stay in place.",
        scenarios: {
          "To add an item": () =>
            createDialogSample({
              title: "New item",
              content: () => [createField("Name", createNameInput())],
              save: nothing,
            }),
          "To edit an item": () =>
            createDialogSample({
              title: "Edit item",
              note: "Note",
              content: () => [
                createField("Name", createNameInput("Title")),
                createInputList("Heading", [createEntry("Label", createNumberInput(12), "kg")]),
                createFieldGroup("Optional fields", createField("Label", createTextInput())),
              ],
              buttons: (send) => [
                createDeleteButton(send),
                createToggleButton("favorite", "Favorite", true),
              ],
              save: nothing,
            }),
          "To see an item": () =>
            createDialogSample({
              title: "Title",
              note: "Note",
              content: () => [
                createValueList("", [
                  createEntry("Label", "12", "kg"),
                  createEntry("Label", "1,234", "ml"),
                ]),
              ],
              buttons: () => [createIconButton("edit", "Edit")],
            }),
          "Long content": () =>
            createDialogSample({
              title: LONG,
              content: () =>
                createOptions(20, "Label").map(({ text }) => createField(text, createTextInput())),
              save: nothing,
            }),
          "Saving fails": () =>
            createDialogSample({
              title: "Edit item",
              content: () => [createField("Name", createNameInput("Title"))],
              save: fail,
            }),
          "It loads and saves slowly": () =>
            createDialogSample({
              title: "Edit item",
              content: () => [createField("Name", createNameInput("Title"))],
              load: () => wait(1500),
              save: () => wait(1500),
            }),
        },
      },
    ],
  },
  {
    name: "styles",
    text: "Colors and icons",
    components: [
      {
        name: "Colors",
        use: "The only ones that a page uses. Each one has a value for light and one for dark.",
        scenarios: { "All of them": () => createTable(COLORS.map(createColorLine)) },
      },
      {
        name: "Text",
        use: "The only sizes that a text has, apart from the value of the Tiles, which has 24 px.",
        scenarios: {
          "All of them": () => [
            element("p", "text-22", "Title of the page, 22 px"),
            element("p", "text-20", "Heading, 20 px"),
            element("p", "text-18", "Title of a dialog, 18 px"),
            createText("Text, 16 px"),
            element("p", "note", "Note or label, 14 px"),
            element("p", "", Object.assign(element("a", "", "Link"), { href: "#" })),
          ],
        },
      },
      {
        name: "Icons",
        use: "The ones of the template. A project can have more, which its owner provides.",
        scenarios: {
          "All of them": () =>
            createTable(ICONS.map((name) => createTableLine({ title: name, value: icon(name) }))),
        },
      },
    ],
  },
];

/** The unit is always the same, and the goal is 80 if there is no other one. */
function createGoalSample(values) {
  return createCard(createGoalBar({ label: "Label", goal: 80, unit: "kg", ...values }));
}
