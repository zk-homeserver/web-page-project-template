# Components

The parts that a page is made of: their names, what each one is for, how it behaves, and the function that makes it. [`sizes.md`](./sizes.md) has their sizes, and [`colors.md`](./colors.md) their colors.

**The catalog shows all of them working**, with every variant, in light and dark mode: `http://homeserver/template/`. [`testing.md`](../technical/testing.md#the-catalog) says how to see the one of a branch.

**Each name is the same everywhere:** here, in the catalog, in the function and in the class. A Goal bar is made by `createGoalBar()`, and its class is `.goal-bar`. So one sentence is enough to describe a page: "a Table with a Search bar, and a tap opens the item in a Dialog, with a Choose weekday".

Use these parts before making a new one, and always through their function, so that all the pages look and work the same. [What the tests check](../technical/testing.md#what-is-checked-about-the-styles) finds most of what does not.

## Everywhere

- **A phone comes first.** Everything has to work at 375 px wide, with buttons of about 44 px, and text of at least 16 px in the inputs, because an iPhone zooms in otherwise.
- **A computer shows the same page**, as wide as a large phone, and in the middle of the window.
- **Light and dark mode** follow the device or browser. There is no button to change it.
- **Every date** is shown like `Dec 5, 2026`, without the day of the week.
- **An unknown value is never zero.** It is "–" in a text, and blank in a field.
- **Deleting always asks first**, with the `confirm()` of the browser.
- **A long text continues in the next line**, and is not cut. Only the chosen option of a Dropdown is.

## The page

### Title bar

The Main title, which is the name of the project and opens the main page. At the right are the Main menu, if there is more than one page, and the home icon, which goes back to the home page of the server. `startPages()` makes it, with `createTitleBar()`.

### Main menu

The button that opens the Side bar. While it is open, the button looks like it does under the pointer. `startPages()` makes it, with `createMainMenu()`.

### Side bar

To go from one page to another. It has the Main title, and below it all the pages, one below the other. `startPages()` makes it, with `createSideBar()`.

- It is at the left, from the top of the screen to the bottom, and works like a Dialog: it has its colors, and the page behind is dark and cannot be used. A tap outside closes it.
- Each page can have a note below its name, such as a short description. A page with Tabs has their names there, unless it has a note of its own.
- The Main title stays in place when there are many pages and they scroll.
- The page that is open is marked. The main page is there only if it has a Title.

A page that only opens from another one, such as the details of an item, is not in the Side bar.

### Title

The name of the page, below the Title bar. It can have the main button of the page at its right, such as the "+" to add something. `startPages()` makes it, with `createTitle()`.

**Every page of the Side bar has one**, or `startPages()` fails. The main page can be without it, but then it has no main button and no Tabs. A page that opens from another one makes its own if its name is in the data, such as the one of an item.

### Tabs

The parts of a page, when it has too much for one. **They are always below its Title**, never above it, and never go to another page. The first one opens with the page. The ones that do not fit are reached with a swipe. `startPages()` makes them, with `createTabs()`.

They can have a main button at their right, if it is only for that tab. The one that is for all of the page goes in the Title.

### Date picker

For a page that shows a day. It has the previous day, the date and the next day, and goes below the Title. `createDatePicker()` makes it. If the page loads again for each day, `startPages()` makes it.

### Section

The name of a part of a page or of a tab, with what it has below it. It can have a normal button at its right, such as a "+". `createSection()` makes it. A Dialog has none, because its title has the same size: use a [Field group](#field-group) there.

### Tool bar

Buttons that stay at the bottom of the screen when the rest scrolls, in a page or in a Dialog. They are icons, always in this order: at the left delete and the Toggle buttons, and at the right add, edit and save. The one to save is always the `check` icon, instead of a "Save" button. `createToolBar()` makes it. In a page, it is the last thing in what the page returns. A Dialog already has one.

### Page message

What a page or a section shows instead of its content: it is loading, it is empty, or it could not load. The last two can have a button, such as a "+" or "Try again". `createPageMessage()` makes it. `startPages()` already shows the ones for loading and for an error, and a Table the one for empty.

### Problem message

Why a change was not saved, in the color of the errors. `createProblemMessage()` makes it. It goes above the list, and is empty until there is something to say. A Dialog already has one, next to its title.

## Lists and values

### Cards

One or two important values, side by side, each with a label above and maybe a note below. `createCards()` makes them, and `createCard()` each one.

- **A Card has always the same width**, so one alone does not take the whole row. It can be at the left, in the center or at the right.
- **There are two together at most.** For three or more, use it several times, one below the other, with one or two in each.

### Action list

Items with what can be done with each one: maybe a Checkbox at the left, then the text, and at the right the `arrow_down` button, which opens a menu. The menu has the icon buttons, one below the other: edit, and then delete. An item without actions, such as one with only a Checkbox, has no button. `createActionList()` makes it, and `createActionItem()` each item.

It is for a few items. For many, or when a tap opens the item, a Table is better.

### Sortable action list

An Action list where the items move, by dragging their handle or with the keyboard. Its items can also be without actions. `createSortableActionList()` makes it.

### Table

A line for each item, for when there are many or each one has a value. It is also for only one thing to read, such as a text with a note. `createTable()` makes it, and `createTableLine()` each line, which has:

- the title at the left, and the value at the right,
- a note below, which can have a second text at its right,
- maybe a Checkbox at the left. While it is off, the text of the line is muted.

While a line is tapped, all of it has the color that it has under the pointer on a computer. These variants can be together, except the first one with any other:

- **Read-only:** a tap does nothing.
- **A tap opens the item**, usually in a Dialog, so there is no edit button. All of the line is the button, except its Checkbox.
- **Swipe to delete**, only if it is useful to delete from there. A short swipe to the left uncovers the delete button, and one of more than half of the line asks at once. The keyboard can reach the button. It needs `onRemove`.
- **In groups:** a Section for each group, with its Table.

### Search bar

It finds the items of a list while its text is typed. At its right it has an "x" of its own, only while it has text, which deletes the text and keeps the focus. `createSearchBar()` makes it. It goes in a `filters` row above the list. It can have a normal button at its right, such as a "+", which is in the same place as the one of a Section.

A Table with a Search bar is made by `createSearchTable()`. The text is still there after a change, a reload or the back button.

### Goal bar

How much of a goal is done, and what is only planned, with the numbers above the bar and the note below it. The two marks are at 90% and 110% of the goal, where it is on track. Above that, the label has a Warning mark. Without a goal there is no bar, and only the value is shown. `createGoalBar()` makes it. It is a line of a Table, alone or with others.

### Warning mark

An exclamation in a color of its own, after the name of a value that is outside of its limits. It is not an error. `createWarningMark()` makes it.

### Favorite mark

A solid heart in a color of its own, after the name of a favorite, which never goes alone to the next line. `createFavoriteMark()` makes it, with the name. The button to change it is a [Toggle button](#toggle-button).

## Forms and dialog

### Button

- **With a text:** `createButton()`. The main one of a section has the class `main`, and there is one at most.
- **With an icon:** `createIconButton()`. Its label says what it does, for a screen reader. The one to delete always has the color of the problems.
- **To save a form:** `createSaveButton()`, which goes in the Tool bar of the Dialog. Enter also saves.

### Field

A control with its label above, for what needs the whole width. `createField()` makes it, with any of these, or a component of this section:

- **Text:** `createTextInput()`, and `createLongTextInput()` for several lines.
- **Number:** `createNumberInput()`, with its limits. `createMeasure()` adds the unit after it, which is a text, or a Cyclable selection if it can change.
- **Name:** `createNameInput()`, which cannot be empty.

The browser shows at the field what is not valid, and the API also has to refuse it. Two short ones can go side by side, in a `pair`.

### Date field

A date, with its label above. `createDateField()` makes it, and `createDateInput()` makes one without a label. A browser writes the date of an input in its own format, so these show it as text.

### Dropdown

One option of many, or of a few when there is little room. `createDropdown()` makes it, and never a `<select>`, which each browser shows in its own way.

### Cyclable selection

One option of a few, which changes to the next one with each tap, and after the last one to the first. It only has the text of the option, at the left. It is for what has two or three short options, such as a unit. For more, a Dropdown shows all of them. `createCyclableSelection()` makes it.

### Choose weekday

The days of the week, in one line, to choose one, or any number of them. `createChooseWeekday()` makes both.

For other options, a Dropdown chooses one, and a Table with a Checkbox in each line any number of them.

### Toggle button

One icon button that stays on, such as the one for a favorite. Nothing is saved until its Dialog is. `createToggleButton()` makes it.

### Checkbox

Something that is done or not, in the line of an item. It is saved at once, and goes back if saving fails. `createCheckbox()` makes it, with the icons `check_box_filled`, a solid square, and `check_box_outline_blank`.

### Field group

Fields that are used less, below a name that opens them, with an arrow that says if it is open. `createFieldGroup()` makes it. It opens by itself if one of its fields is not valid.

### Dialog

To add, change or see one item, above the page. `showDialog()` makes it.

- **It always has a title**, or `showDialog()` fails. It is at the top, with the "X" at its right. A note can go below it, such as a date.
- The other buttons are in its [Tool bar](#tool-bar).
- The title and the Tool bar stay in place when the rest scrolls. The page behind does not scroll.
- Everything is at the same distance from its sides, and its width is always the same.
- When it opens, nothing in it is highlighted, except a field with `autofocus`.
- If saving fails, a Problem message is shown next to the title, and the form stays open with what was typed.
- If the address changes, for example with the back button, the Dialog closes.

## Colors and icons

### Colors

[`colors.md`](./colors.md) has them, with what each one is for. No other ones are used.

### Text

[`sizes.md`](./sizes.md#text) has its sizes. No other ones are used.

### Icons

They are in `app/static/shared/icons/`, and the ones that only one project has in its `app/static/icons/`. `icon()` shows one, and `createIconButton()` a button with it. Each one is an SVG file, and only its shape is used, with the color of the text.

**The owner of the project provides them**, so ask for one that is missing. The only two that were made here are the `_filled` ones, from the outlines of `check_box_outline_blank` and `favorite`. [`page.md`](../technical/page.md#icons) says how to add one.

The icon of the page is `app/static/favicon.svg`, in a single color and with a transparent background.

## Without a function

These classes only place what is inside of them. They go in `element()`, such as `element("div", "pair", …)`:

| Class | Use for |
| ----- | ------- |
| `form` | The fields of a form, one below the other |
| `pair` | Two Fields side by side |
| `filters` | What is above a list, such as a Search bar with its "+" |
| `icons` | Several icon buttons in a row |
| `note` | A less important text. With `below`, one that explains the list above it |

## A new component

Something that these cannot do is proposed to the owner first, with a name. If only one project needs it, it is in the files of that project, and `project/spec.md` describes it.

If every project can use it, it goes in the template: its function and its class in `app/static/shared/`, its samples in `catalog-components.js`, its section here with the same name, and its sizes in `sizes.md`. The tests fail while one of them is missing. Its samples have the cases that look different: normal, empty, with a long text, with an unknown value, disabled, while it loads, or with an error.
