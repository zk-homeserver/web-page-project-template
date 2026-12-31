import { loadForDialog } from "./api.js";
import { createDatePicker } from "./day.js";
import {
  createButton,
  createCard,
  createCards,
  createCheckbox,
  createCycleButton,
  createDateField,
  createDateInput,
  createField,
  createFieldGroup,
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
  createWeekPlanner,
  element,
  icon,
  openFromPage,
  sendFromPage,
  showDialog,
} from "./dom.js";
import { createDropdown } from "./dropdown.js";
import { fullDate, number, today } from "./format.js";
import { createList, createLoadMore, createSearchList } from "./list.js";
import { createMainMenu, createTabs, createTitleBar } from "./page.js";

// The texts of the samples are the names of the parts, to use them when describing a page.
const LONG = "A long text that does not fit in one line, to see where it continues";
const LARGE = 1234567;

const createOptions = (count, text = "Option") =>
  Array.from({ length: count }, (_, index) => ({ value: index + 1, text: `${text} ${index + 1}` }));
const OPTIONS = createOptions(3);
const PERIODS = [
  { value: 30, text: "Last 30 days" },
  { value: 90, text: "Last 90 days" },
  { value: 365, text: "Last year" },
];
const UNITS = ["kg", "g", "ml"].map((text) => ({ value: text, text }));
const createTabLinks = (...texts) => texts.map((text) => ({ name: text, text }));

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
const nothing = () => {};

async function fail() {
  await wait(500);
  throw new Error("The server did not answer.");
}

const disable = (control) => Object.assign(control, { disabled: true });
const createActions = (isDisabled = false) =>
  ["edit", "swap", "delete"].map((name) =>
    Object.assign(createIconButton(name, `Action: ${name}`), { disabled: isDisabled }),
  );
const createCheck = (isOn) => createCheckbox("Checkbox", isOn, nothing);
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

/** The button of a Main menu, where the links go nowhere */
function createMenuSample(pages, mainTitle) {
  const { button, setCurrent } = createMainMenu(mainTitle, pages);
  setCurrent("2");
  button.addEventListener("click", () => {
    const menu = [...document.querySelectorAll("dialog[open]")].at(-1);
    menu.addEventListener("click", (event) => event.preventDefault());
  });
  return button;
}

const createBarSample = (pages, mainTitle = "Main title") =>
  createTitleBar(mainTitle, createMenuSample(pages, mainTitle));

/** The same variants for the items that are apart, and for the ones that are together */
function createListSamples(kind, isGrouped) {
  const create = (items, onMove) => createList(items, { isGrouped, onMove });
  const samples = {
    "to read": () =>
      create([
        { title: "Title", value: "Value", note: "Note", valueNote: "Value note" },
        { title: "Title", value: "Value", note: "Note" },
        { title: "Title", value: "Value" },
        { title: "Title" },
      ]),
    "a tap opens one": () =>
      create([
        { title: "Title", value: "Value", note: "Note", onOpen: nothing },
        { title: "Title", value: "Value", onOpen: nothing },
      ]),
    "with actions": () =>
      create([
        { title: "Title", note: "Note", actions: createActions() },
        { title: "Title", actions: createActions() },
      ]),
    "to select": () =>
      create([
        { title: "Title", note: "Note", check: createCheck(true) },
        { title: "Title", check: createCheck(false) },
      ]),
    "to sort": () =>
      create([{ title: "Title 1", note: "Note" }, { title: "Title 2" }, { title: "Title 3" }], nothing),
    "all of it together": () =>
      create(
        [true, false].map((isOn, index) => ({
          title: `Title ${index + 1}`,
          note: "Note",
          check: createCheck(isOn),
          actions: createActions(),
          onOpen: nothing,
        })),
        nothing,
      ),
    "swipe to delete": () => {
      const list = create(
        ["Title 1", "Title 2"].map((title, index) => ({
          title,
          value: "Value",
          note: "Swipe to the left",
          onRemove: () => rows[index].remove(), // until the page loads again
        })),
      );
      const rows = [...list.children];
      return list;
    },
    "long texts": () =>
      create([
        { title: LONG, value: number(LARGE), note: LONG, valueNote: LONG },
        { title: "Title", value: LONG },
      ]),
  };
  return Object.fromEntries(
    Object.entries(samples).map(([name, sample]) => [`${kind}: ${name}`, sample]),
  );
}

function createSearchSample(search = "") {
  const list = createSearchList("item", { action: createNormalButton() });
  list.show(["Title 1", "Title 2", "Title 3"].map((title) => ({ title, note: "Note" })));
  const input = list.node.querySelector("input");
  input.value = search;
  input.dispatchEvent(new Event("input"));
  return list.node;
}

/** A Section that shows a day. Only the List changes, so the Date picker keeps what is typed in it. */
function createDaySample() {
  const list = element("div");
  const show = (day) =>
    list.replaceChildren(createList([{ title: "Title", value: fullDate(day) }], { isGrouped: true }));
  show(today());
  return [createSection("Section"), createDatePicker(show, show).node, list];
}

/** A long List, which here has 3 more with each tap */
function createLoadMoreSample() {
  const items = createOptions(8, "Title").map(({ text }) => ({ title: text, value: "Value" }));
  const node = element("div");
  const show = (count) =>
    node.replaceChildren(
      createList(items.slice(0, count), { isGrouped: true }),
      count < items.length ? createLoadMore(() => show(count + 3)) : "",
    );
  show(3);
  return node;
}

/** What a browser does with a field that is not valid is only seen after saving. */
function createFormSample(...children) {
  const form = element("form", "form", ...children);
  form.addEventListener("submit", (event) => event.preventDefault());
  return [form, createToolBar(createSaveButton("Save", form))];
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

const createColorItem = ([name, use]) => {
  const color = element("span", "swatch");
  color.style.background = `var(${name})`;
  return { title: name, value: color, note: use };
};

const createIconName = (name) => element("span", "icon-name", icon(name), name);

const COLORS = [
  ["--bg", "The page and dialogs"],
  ["--surface", "Cards and lists"],
  ["--raised", "Inputs, dropdowns and menus"],
  ["--border", "Lines of a grouped list"],
  ["--text", "Normal text"],
  ["--muted", "Less important text"],
  ["--accent", "Main button, and what is chosen"],
  ["--accent-hover", "The same, under the pointer"],
  ["--on-accent", "Text and icons on them"],
  ["--accent-soft", "Normal buttons"],
  ["--accent-text", "Links"],
  ["--problem", "Errors"],
  ["--shadow", "Around a menu that is open"],
  ["--backdrop", "Over the page, behind a dialog"],
  ["--dimmed", "The page behind a dialog, for the bars of Safari"],
];

const ICONS = [
  "add",
  "arrow",
  "check",
  "checkbox",
  "checkbox_toggled",
  "close",
  "delete",
  "drag_handle",
  "edit",
  "favorite",
  "home",
  "menu",
  "swap",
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
        use: "The Main title, which opens the main page, and the Main menu. It comes back after scrolling up.",
        scenarios: {
          Normal: () => createBarSample(PAGES),
          "Only one page, without a menu": () => createTitleBar("Main title"),
          "Long title": () => createBarSample(PAGES, LONG),
        },
      },
      {
        name: "Main menu",
        code: "createMainMenu",
        use: "To go to another page. It opens below its button, with every page, and maybe a note below each one. Its home icon goes to the home page of the server.",
        scenarios: {
          "Tap the button to open it": () => createBarSample(PAGES),
          "Two pages without a note": () =>
            createBarSample(PAGES.slice(1).map(({ name, title }) => ({ name, title }))),
          "Many pages": () =>
            createBarSample(
              createOptions(20, "Page").map(({ value, text }) => ({
                name: String(value),
                title: text,
                note: "Note",
              })),
            ),
          "Long text": () => createBarSample([{ name: "2", title: LONG, note: LONG }], LONG),
        },
      },
      {
        name: "Title",
        code: "createTitle",
        use: "The name of the page, always at the top. It can have the main button of the page at its right.",
        scenarios: {
          Normal: () => createTitle("Title"),
          "With a main button": () => createTitle("Title", createMainButton()),
          "Long text": () => createTitle(LONG, createMainButton()),
        },
      },
      {
        name: "Tabs",
        code: "createTabs",
        use: "The parts of a page, always below its Title.",
        scenarios: {
          "Below a Title": () => [
            createTitle("Title"),
            createTabs(createTabLinks("Tab 1", "Tab 2", "Tab 3"), "Tab 1"),
          ],
          "More than fit": () =>
            createTabs(
              createTabLinks("First tab", "Second tab", "Third tab", "Fourth tab", "Fifth tab"),
              "Third tab",
            ),
        },
      },
      {
        name: "Section",
        code: "createSection",
        use: "The name of a part of a page, a tab or a dialog. It can have a normal button at its right.",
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
          One: () => createCards([createCard("Label", "12.5", "Note")]),
          Two: () =>
            createCards([createCard("Label", "12.5", "Note"), createCard("Label", "12.5", "Note")]),
          "One, in the center": () => createCards([createCard("Label", "12.5", "Note")], "center"),
          "One, at the right": () => createCards([createCard("Label", "12.5", "Note")], "right"),
          "Large number": () =>
            createCards([createCard("Label", number(LARGE)), createCard("Label", `$${number(LARGE)}`)]),
          "Unknown value": () => createCards([createCard("Label", number(null), "Note")]),
        },
      },
      {
        name: "List",
        code: "createList",
        use: "Items to read, to open or to edit, each one apart or all of them grouped.",
        scenarios: {
          "Only one item": () => createList([{ title: "Title", note: "Note" }]),
          ...createListSamples("Items", false),
          ...createListSamples("Grouped", true),
          "Grouped: in sections": () =>
            ["Section 1", "Section 2"].flatMap((name) => [
              createSection(name),
              createList([{ title: "Title", value: "Value" }, { title: "Title" }], { isGrouped: true }),
            ]),
          "Unknown value": () => createList([{ title: "Title", value: number(null) }]),
          "Disabled actions": () => createList([{ title: "Title", actions: createActions(true) }]),
          "The order is not saved": () => {
            const problem = createProblemMessage();
            const items = ["Title 1", "Title 2", "Title 3"].map((title) => ({ title }));
            const onMove = () => sendFromPage(fail, problem, "Items");
            return [problem, createList(items, { onMove })];
          },
          "Two together": () => [
            createList([{ title: "Title", value: "Value" }]),
            createList([{ title: "Title", value: "Value" }], { isGrouped: true }),
          ],
          Empty: () => createList([], { empty: "There are no items yet." }),
        },
      },
      {
        name: "Load more",
        code: "createLoadMore",
        use: "The button below a long List, such as a history, which starts with its newest items.",
        scenarios: {
          "Below a list": createLoadMoreSample,
          "While it loads": () => disable(createLoadMore(nothing)),
        },
      },
      {
        name: "Search bar",
        code: "createSearchBar, createSearchList",
        use: "Filters the items of a List while its text is typed. It can have a normal button at its right.",
        scenarios: {
          "With a list and a button": () => createSearchSample(),
          "No results": () => createSearchSample("Other"),
          "With sections": () => {
            const list = createSearchList("item", { isGrouped: true });
            const titles = ["Title 1", "Title 2", "Title 3"];
            list.show(titles.map((title, index) => ({ title, section: `Section ${index < 2 ? 1 : 2}` })));
            return list.node;
          },
          Alone: () => createSearchBar("Search", nothing),
          "With text": () => createSearchBar("Search", nothing, LONG),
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
        use: "An icon that does something, or a text for what no icon says. Each section has one main button at most.",
        scenarios: {
          "With a text: normal, main and disabled": () =>
            createSamples(
              createButton("Normal"),
              createButton("Main", null, "main"),
              disable(createButton("Disabled")),
            ),
          "With an icon: normal, main and disabled": () =>
            createSamples(
              createIconButton("edit", "Normal"),
              createIconButton("add", "Main", null, "main"),
              disable(createIconButton("edit", "Disabled")),
            ),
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
                createMeasure(createNumberInput(12), createCycleButton("Unit", UNITS, "g")),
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
          "To choose a period, above what it changes": () => [
            element(
              "div",
              "pair",
              createDateField("From", "2026-12-05", nothing),
              createDateField("To", "2026-12-31", nothing),
            ),
            createCards([createCard("Label", "12.5")]),
          ],
          Empty: () => createDateField("Label", null, nothing),
          Disabled: () => {
            const { node, input } = createDateInput("Label", today(), nothing);
            disable(input);
            return createField("Label", node);
          },
        },
      },
      {
        name: "Date picker",
        code: "createDatePicker",
        use: "For a page or a Section that shows a day: the previous one, the date and the next one.",
        scenarios: {
          Normal: () => createDatePicker(nothing, nothing).node,
          "Another day": () => {
            const { node, setDay } = createDatePicker(nothing, nothing);
            setDay("2026-12-05");
            return node;
          },
          "In a section": createDaySample,
        },
      },
      {
        name: "Dropdown",
        code: "createDropdown",
        use: "One option of many, or of a few when there is little room.",
        scenarios: {
          Normal: () => createField("Label", createDropdown("Label", OPTIONS, 1)),
          "To choose a period, above what it changes": () => [
            element("div", "filters", createDropdown("Period", PERIODS, 30)),
            createCards([createCard("Label", "12.5")]),
          ],
          "Many options": () => createField("Label", createDropdown("Label", createOptions(30), 12)),
          "Long option": () =>
            createField("Label", createDropdown("Label", [{ value: 0, text: LONG }, ...OPTIONS], 0)),
          "Without options": () => createField("Label", createDropdown("Label", [])),
          Disabled: () => createField("Label", disable(createDropdown("Label", OPTIONS, 1))),
        },
      },
      {
        name: "Cycle button",
        code: "createCycleButton",
        use: "One option of a few. Each tap changes it to the next one.",
        scenarios: {
          Normal: () => createField("Label", createCycleButton("Label", OPTIONS, 1)),
          "As a unit": () =>
            createField(
              "Label",
              createMeasure(createNumberInput(12), createCycleButton("Unit", UNITS, "g")),
            ),
          "Long option": () =>
            createField(
              "Label",
              createCycleButton("Label", [{ value: 0, text: LONG }, ...OPTIONS], 1),
            ),
          Disabled: () =>
            createField("Label", disable(createCycleButton("Label", OPTIONS, 1))),
        },
      },
      {
        name: "Week planner",
        code: "createWeekPlanner",
        use: "The days of the week, to choose one or any number of them.",
        scenarios: {
          "Single choice": () => createField("Label", createWeekPlanner("Label", 1)),
          "Multiple choice": () => createField("Label", createWeekPlanner("Label", [1, 3], nothing, true)),
          Disabled: () => {
            const planner = createWeekPlanner("Label", [1, 3], nothing, true);
            planner.querySelectorAll("input").forEach(disable);
            return createField("Label", planner);
          },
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
            return [problem, createList([{ title: "Title", note: "Tap the checkbox", check }])];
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
                createList(
                  [
                    { title: "Title", value: "12 kg" },
                    { title: "Title", value: "1,234 ml" },
                  ],
                  { isGrouped: true },
                ),
              ],
              buttons: () => [createIconButton("edit", "Edit")],
            }),
          "With sections": () =>
            createDialogSample({
              title: "Edit item",
              content: () => [
                createField("Name", createNameInput("Title")),
                createSection("Section 1", createNormalButton()),
                createField("Label", createTextInput()),
                createSection("Section 2"),
                createList([{ title: "Title", note: "Note", actions: createActions() }]),
              ],
              save: nothing,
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
        scenarios: { "All of them": () => createList(COLORS.map(createColorItem), { isGrouped: true }) },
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
            createList(ICONS.map((name) => ({ title: createIconName(name) })), { isGrouped: true }),
        },
      },
    ],
  },
];
