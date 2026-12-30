import { createActionItem, createActionList } from "./actions.js";
import { loadForDialog } from "./api.js";
import { createDatePicker } from "./day.js";
import {
  createButton,
  createCard,
  createCards,
  createCheckbox,
  createChooseWeekday,
  createCyclableSelection,
  createDateField,
  createDateInput,
  createFavoriteMark,
  createField,
  createFieldGroup,
  createGoalBar,
  createIconButton,
  createLongTextInput,
  createMeasure,
  createNameInput,
  createNumberInput,
  createPageMessage,
  createProblemMessage,
  createSaveButton,
  createSearchBar,
  createSection,
  createTextInput,
  createTitle,
  createToggleButton,
  createToolBar,
  createWarningMark,
  element,
  icon,
  openFromPage,
  sendFromPage,
  showDialog,
} from "./dom.js";
import { createDropdown } from "./dropdown.js";
import { number, today } from "./format.js";
import { createMainMenu, createSideBar, createTabs, createTitleBar, showCurrentPage } from "./page.js";
import { createSortableActionList } from "./sortable.js";
import { createSearchTable, createTable, createTableLine } from "./table.js";

// The texts of the samples are the names of the parts, to use them when describing a page.
const LONG = "A long text that does not fit in one line, to see where it continues";
const LARGE = 1234567;

const createOptions = (count, text = "Option") =>
  Array.from({ length: count }, (_, index) => ({ value: index + 1, text: `${text} ${index + 1}` }));
const OPTIONS = createOptions(3);
const UNITS = ["kg", "g", "ml"].map((text) => ({ value: text, text }));
const createTabLinks = (...texts) => texts.map((text) => ({ name: text, text }));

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

const createMainButton = () => createIconButton("add", "Main button", null, "main");
const createNormalButton = () => createIconButton("add", "Normal button");

const PAGES = [
  { name: "1", title: "Page 1", note: "Tab 1, Tab 2, Tab 3" },
  { name: "2", title: "Page 2", note: "A brief description of the page" },
  { name: "3", title: "Page 3" },
];

/** A Title bar, where the button opens a Side bar */
function createSideBarSample(pages, mainTitle = "Main title") {
  const sideBar = createSideBar(mainTitle, pages);
  showCurrentPage(sideBar, "2");
  return createTitleBar(mainTitle, createMainMenu(sideBar));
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
    action: createNormalButton(),
  });
  table.show(["Title 1", "Title 2", "Title 3"].map((name) => ({ name, note: "Note" })));
  const input = table.node.querySelector("input");
  input.value = search;
  input.dispatchEvent(new Event("input"));
  return table.node;
}

function createSortableSample(names, onMove, { problem, actions = createIcons } = {}) {
  const items = names.map((name) => ({ name }));
  const createItem = ({ name }, handle) => createActionItem(name, "Note", actions(), handle);
  return element("div", "", problem, createSortableActionList(items, createItem, onMove));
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
  const build = ({ toolBar, send }) => {
    const form = element("form", "form", ...content());
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      send(save);
    });
    toolBar.append(...buttons(send));
    if (save) toolBar.append(createSaveButton("Save", form));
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

const createIconName = (name) => element("span", "icon-name", icon(name), name);

const COLORS = [
  ["--bg", "The page and dialogs"],
  ["--surface", "Cards, tables and the items of a list"],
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
  ["--problem", "Errors, and the button to delete"],
  ["--warning", "Warning mark"],
  ["--favorite", "Favorite mark"],
  ["--shadow", "Around a menu that is open"],
  ["--backdrop", "Over the page, behind a dialog"],
];

const ICONS = [
  "add",
  "arrow_down",
  "check",
  "check_box",
  "check_box_filled",
  "check_box_outline_blank",
  "close",
  "delete",
  "drag_handle",
  "edit",
  "favorite",
  "favorite_filled",
  "home",
  "menu",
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
    note: "The bars, the titles and the messages",
    components: [
      {
        name: "Title bar",
        code: "createTitleBar",
        use: "The Main title opens the main page, and the home icon goes to the home page of the server.",
        scenarios: {
          Normal: () => createTitleBar("Main title"),
          "With a Main menu": () => createSideBarSample(PAGES),
          "Long title": () => createSideBarSample(PAGES, LONG),
        },
      },
      {
        name: "Main menu",
        code: "createMainMenu",
        use: "The button that opens the Side bar, to go to another page.",
        scenarios: {
          "Tap to open it": () => createSamples(createMainMenu(createSideBar("Main title", PAGES))),
        },
      },
      {
        name: "Side bar",
        code: "createSideBar",
        use: "The Main title and every page, with maybe a note below each one. A tap outside closes it.",
        scenarios: {
          "Tap the menu to open it": () => createSideBarSample(PAGES),
          "Many pages": () =>
            createSideBarSample(
              createOptions(20, "Page").map(({ value, text }) => ({
                name: String(value),
                title: text,
                note: "Note",
              })),
            ),
          "Long text": () => createSideBarSample([{ name: "1", title: LONG, note: LONG }], LONG),
        },
      },
      {
        name: "Title",
        code: "createTitle",
        use: "The name of the page. It can have the main button of the page at its right.",
        scenarios: {
          Normal: () => createTitle("Title"),
          "With a main button": () => createTitle("Title", createMainButton()),
          "Long text": () => createTitle(LONG, createMainButton()),
        },
      },
      {
        name: "Tabs",
        code: "createTabs",
        use: "The parts of a page, always below its Title. They can have a main button at their right.",
        scenarios: {
          "Below a Title": () => [
            createTitle("Title"),
            createTabs(createTabLinks("Tab 1", "Tab 2", "Tab 3"), "Tab 1"),
          ],
          "With a main button": () =>
            createTabs(createTabLinks("Tab 1", "Tab 2", "Tab 3"), "Tab 2", createMainButton()),
          "More than fit": () =>
            createTabs(
              createTabLinks("First tab", "Second tab", "Third tab", "Fourth tab", "Fifth tab"),
              "Third tab",
            ),
        },
      },
      {
        name: "Date picker",
        code: "createDatePicker",
        use: "For a page that shows a day: the previous one, the date and the next one.",
        scenarios: {
          Normal: () => createDatePicker(nothing, nothing).node,
          "Another day": () => {
            const { node, setDay } = createDatePicker(nothing, nothing);
            setDay("2026-12-05");
            return node;
          },
        },
      },
      {
        name: "Section",
        code: "createSection",
        use: "The name of a part of a page or of a tab. It can have a normal button at its right.",
        scenarios: {
          Normal: () => createSection("Section"),
          "With a button": () => createSection("Section", createNormalButton()),
          "Long text": () => createSection(LONG, createNormalButton()),
        },
      },
      {
        name: "Tool bar",
        code: "createToolBar",
        use: "Buttons that stay at the bottom of a page or a dialog, always in the same order.",
        scenarios: {
          "On a page": () =>
            createScreen(
              ...createOptions(8, "Content").map(({ text }) => createText(text)),
              createToolBar(
                createIconButton("delete", "Delete"),
                createToggleButton("favorite", "Toggle button", true),
                createIconButton("add", "Add"),
                createIconButton("edit", "Edit"),
                createIconButton("check", "Save", null, "main"),
              ),
            ),
          "While it saves": () =>
            Object.assign(
              createToolBar(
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
            createPageMessage("empty", "There are no items yet.", createMainButton()),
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
    note: "What a page shows",
    components: [
      {
        name: "Cards",
        code: "createCards, createCard",
        use: "One or two important values. A Card has always the same width.",
        scenarios: {
          "One, at the left": () => createCards([createCard("Label", "12.5", "Note")]),
          "One, in the center": () => createCards([createCard("Label", "12.5", "Note")], "center"),
          Two: () =>
            createCards([createCard("Label", "12.5", "Note"), createCard("Label", "12.5", "Note")]),
          "Unknown value": () => createCards([createCard("Label", number(null), "Note")]),
        },
      },
      {
        name: "Action list",
        code: "createActionList, createActionItem",
        use: "Items with a menu of actions. A Table is better when a tap opens the item.",
        scenarios: {
          "With actions": () =>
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
          "Disabled actions": () =>
            createActionList(createActionItem("Title", "Note", createIcons(true))),
          Empty: () => createPageMessage("empty", "There are no items yet."),
        },
      },
      {
        name: "Sortable action list",
        code: "createSortableActionList, createActionItem",
        use: "An Action list where the items move, by dragging their handle or with the keyboard.",
        scenarios: {
          "With actions": () => createSortableSample(["Title 1", "Title 2", LONG], nothing),
          "Without actions": () =>
            createSortableSample(["Title 1", "Title 2"], nothing, { actions: () => [] }),
          "The order is not saved": () => {
            const problem = createProblemMessage();
            const save = () => sendFromPage(fail, problem, "Items");
            return createSortableSample(["Title 1", "Title 2", "Title 3"], save, { problem });
          },
        },
      },
      {
        name: "Table",
        code: "createTable, createTableLine",
        use: "A line for each item, for many items or when each one has a value.",
        scenarios: {
          "Read-only, with one item": () =>
            createTable([createTableLine({ title: "Title", note: "Note" })]),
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
          Empty: () => createTable([], "There are no items yet."),
        },
      },
      {
        name: "Search bar",
        code: "createSearchBar, createSearchTable",
        use: "Finds the items of a list while its text is typed. It can have a normal button at its right.",
        scenarios: {
          "With a table and a button": () => createSearchSample(),
          "No results": () => createSearchSample("Other"),
          Alone: () => createSearchBar("Search", nothing),
          "With text": () => createSearchBar("Search", nothing, LONG),
        },
      },
      {
        name: "Goal bar",
        code: "createGoalBar",
        use: "A line of a Table with how much of a goal is done. Between the two marks, it is on track.",
        scenarios: {
          "With something planned": () => createGoalSample({ value: 50, planned: 20 }),
          "On track": () => createGoalSample({ value: 80 }),
          Zero: () => createGoalSample({ value: 0 }),
          "Above the goal": () => createGoalSample({ value: 95 }),
          "More than fits": () => createGoalSample({ value: 200, planned: 20 }),
          "Without a goal": () => createGoalSample({ value: 50, goal: null }),
          "Unknown value": () => createGoalSample({ value: null }),
          Several: () =>
            createTable([
              createGoalBar({ label: "Label 1", value: 50, goal: 80, unit: "kg" }),
              createGoalBar({ label: LONG, value: 12345, goal: 20000, unit: "kg" }),
              createGoalBar({ label: "Label 3", value: 7.5, goal: 8, unit: "h", digits: 1 }),
            ]),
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
    note: "What changes something",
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
              createField(
                "Number with a unit that changes",
                createMeasure(createNumberInput(12), createCyclableSelection("Unit", UNITS, "g")),
              ),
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
        name: "Cyclable selection",
        code: "createCyclableSelection",
        use: "One option of a few. Each tap changes it to the next one.",
        scenarios: {
          Normal: () => createField("Label", createCyclableSelection("Label", OPTIONS, 1)),
          "As a unit": () =>
            createField(
              "Label",
              createMeasure(createNumberInput(12), createCyclableSelection("Unit", UNITS, "g")),
            ),
          "Long option": () =>
            createField(
              "Label",
              createCyclableSelection("Label", [{ value: 0, text: LONG }, ...OPTIONS], 1),
            ),
          Disabled: () =>
            createField("Label", disable(createCyclableSelection("Label", OPTIONS, 1))),
        },
      },
      {
        name: "Choose weekday",
        code: "createChooseWeekday",
        use: "The days of the week, to choose one or any number of them.",
        scenarios: {
          Single: () => createField("Label", createChooseWeekday("Label", 1)),
          Multiple: () => createField("Label", createChooseWeekday("Label", [1, 3], nothing, true)),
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
          Closed: () => createFieldGroup("Hidden fields", createField("Label", createTextInput())),
          Open: () =>
            Object.assign(
              createFieldGroup("Hidden fields", createField("Label", createTextInput())),
              { open: true },
            ),
        },
      },
      {
        name: "Dialog",
        code: "showDialog",
        use: "To add, change or see one item. Its title, which it always has, and its Tool bar stay in place.",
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
                createField("Label", createMeasure(createNumberInput(12), "kg")),
                createFieldGroup("Hidden fields", createField("Label", createTextInput())),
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
                createTable([
                  createTableLine({ title: "Title", value: "12 kg" }),
                  createTableLine({ title: "Title", value: "1,234 ml" }),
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
    note: "What all of the components use",
    components: [
      {
        name: "Colors",
        use: "The only ones that a page uses. Each one has a value for light and one for dark.",
        scenarios: { "All of them": () => createTable(COLORS.map(createColorLine)) },
      },
      {
        name: "Text",
        use: "The only sizes that a text has, apart from the value of a Card, which has 24 px.",
        scenarios: {
          "All of them": () => [
            element("p", "text-22", "Main title, 22 px"),
            element("p", "text-20", "Title, 20 px"),
            element("p", "text-18", "Section, or Title of a dialog, 18 px"),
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
            createTable(ICONS.map((name) => createTableLine({ title: createIconName(name) }))),
        },
      },
    ],
  },
];

/** The unit is always the same, and the goal is 80 if there is no other one. */
function createGoalSample(values) {
  return createTable([createGoalBar({ label: "Label", goal: 80, unit: "kg", ...values })]);
}
