# Components

The parts that a page is made of: their names, what each one is for, how it behaves, and the function that makes it. [`sizes.md`](./sizes.md) has their sizes, and [`colors.md`](./colors.md) their colors.

**The catalog shows all of them working**, with every variant, in light and dark mode: `http://homeserver/template/`. [`testing.md`](../technical/testing.md#the-catalog) says how to see the one of a branch.

**Each name is the same everywhere:** here, in the catalog, in the function and in the class. A Goal bar is made by `createGoalBar()`, and its class is `.goal-bar`. So one sentence is enough to describe a page: "a Table with a Search, and a tap opens the item in a Dialog, with an Input list".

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

The title, which opens the main page. At the right are the admin button, if there is an Admin menu, and the home icon, which goes back to the home page of the server. `startPages()` makes it, with `createTitleBar()`.

### Tabs

A link for each page that is used often, below the Title bar. At their right is the main button of the page, such as the "+" to add something. The tabs that do not fit are reached with a swipe. `startPages()` makes them, with `createTabs()`.

### Admin menu

The admin button opens a menu with the pages that are used less, or that change how the others work. When one of them is open, the button is on, and the name of the page is in the place of the Tabs, with its main button at the right. `startPages()` makes it, with `createAdminMenu()`.

A page that only opens from another one, such as the details of an item, is neither in the menu nor in the Tabs.

### Day picker

For a page that shows a day. It has the previous day, the date and the next day. `createDayPicker()` makes it. If the page loads again for each day, it goes in the place of the Tabs, with the main button of the page at its right, and `startPages()` makes it.

### Heading

The name of a section. It can have a button at its right, such as a "+". `createHeading()` makes it: an `h2` in a page, and an `h3` in a Dialog or below the name of an admin page.

### Group heading

A smaller one, for the group or the date of what is below it. `createGroupHeading()` makes it, and `createTableGroup()` makes it with its Table.

### Card

A surface for what belongs together and is not a list, such as some Goal bars. `createCard()` makes it. A Table and the items of an Action list already have their own.

### Bottom bar

Buttons that stay at the bottom of the screen when the rest scrolls, in a page or in a Dialog. They are icons, always in this order: at the left delete and the Toggle buttons, and at the right add, edit and save. The one to save is always the `check` icon, instead of a "Save" button. `createBottomBar()` makes it. In a page, it is the last thing in what the page returns. A Dialog already has one.

### Page message

What a page or a section shows instead of its content: it is loading, it is empty, or it could not load. The last two can have a button, such as "Try again". `createPageMessage()` makes it. `startPages()` already shows the ones for loading and for an error, and a Table the one for empty.

### Problem message

Why a change was not saved, in the color of the errors. `createProblemMessage()` makes it. It goes above the list, and is empty until there is something to say. A Dialog already has one, next to its title.

## Lists and values

### Tiles

A few important values, side by side, each with a label above and maybe a note below. `createTiles()` makes them, and `createTile()` each one.

### Action list

Items with all of their buttons in sight: maybe a Checkbox at the left, then the text, and at the right the buttons, such as edit and delete. `createActionList()` makes it, and `createActionItem()` each item. It is for a few items. For many, or when a tap opens the item, a Table is better.

### Sortable list

An Action list where the items move, by dragging their handle or with the keyboard. `createSortableList()` makes it.

### Table

A Card with a line for each item, for when there are many or each one has a value. `createTable()` makes it, and `createTableLine()` each line, which has:

- the title at the left, and the value at the right,
- a note below, which can have a second text at its right,
- maybe a Checkbox at the left. While it is off, the text of the line is muted.

These variants can be together, except the first one with any other:

- **Read-only:** a tap does nothing.
- **A tap opens the item**, usually in a Dialog, so there is no edit button. All of the line is the button, except its Checkbox.
- **Swipe to delete**, only if it is useful to delete from there. A short swipe to the left uncovers the delete button, and one of more than half of the line asks at once. The keyboard can reach the button. It needs `onRemove`.
- **In groups:** a Table below each Group heading, made by `createTableGroup()`.

### Search

It finds the items of a list while its text is typed. At its right it has an "x" of its own, only while it has text, which deletes the text and keeps the focus. `createSearch()` makes it. It goes in a `filters` row above the list, with a "+" at its right if there is one.

A Table with a Search is made by `createSearchTable()`. The text is still there after a change, a reload or the back button.

### Value list

Values to read, one for each line, such as "Distance 12 km", with no card and no lines between them. `createValueList()` makes it, and `createEntry()` each line.

- The text is at the left, and at the right edge are the number and then its unit. The numbers are aligned to the right, and the units have a column of their own.
- Below a Heading they are indented. Without one, they are not.

### Input list

A Value list to change the values, with a control in the place of the number. It is for numbers and short options. A text or a date needs more room, so it goes in a [Field](#field). `createInputList()` makes it, and `createEntry()` each line.

- The unit is a text after the input, or a Dropdown if it can change.
- All the lines have the same columns, except one with a Dropdown, or else it would make the others wider.
- `createEntry()` always says which control the text is for, or else a tap acts on the first one.

### Goal bar

How much of a goal is done, and what is only planned, with the numbers above the bar and the note below it. The two marks are at 90% and 110% of the goal, where it is on track. Above that, the label has a Warning mark. Without a goal there is no bar, and only the value is shown. `createGoalBar()` makes it. It goes in a Card, alone or with others.

### Warning mark

An exclamation after the name of a value that is outside of its limits. It is not an error. `createWarningMark()` makes it.

### Favorite mark

A solid heart after the name of a favorite, which never goes alone to the next line. `createFavoriteMark()` makes it, with the name. The button to change it is a [Toggle button](#toggle-button).

## Forms and dialog

### Button

- **With a text:** `createButton()`. The main one of a section has the class `main`, and there is one at most.
- **With an icon:** `createIconButton()`. Its label says what it does, for a screen reader.
- **To save a form:** `createSaveButton()`, which goes in the Bottom bar of the Dialog. Enter also saves.

### Field

A control with its label above, for what needs the whole width. `createField()` makes it, with any of these, or a component of this section:

- **Text:** `createTextInput()`, and `createLongTextInput()` for several lines.
- **Number:** `createNumberInput()`, with its limits. `createMeasure()` adds the unit after it, which is a text or a Dropdown.
- **Name:** `createNameInput()`, which cannot be empty.

The browser shows at the field what is not valid, and the API also has to refuse it. Two short ones can go side by side, in a `pair`.

### Date field

A date, with its label above. `createDateField()` makes it, and `createDateInput()` makes one without a label. A browser writes the date of an input in its own format, so these show it as text.

### Dropdown

One option of many, or of a few when there is little room. `createDropdown()` makes it, and never a `<select>`, which each browser shows in its own way. The list has the look of the Admin menu.

### Single choice

A few options that are always in sight, where only one can be on. `createSingleChoice()` makes it.

### Multiple choice

Options that are always in sight, where any number of them can be on. `createMultipleChoice()` makes it, and `createWeekdayChoice()` the one with the days of the week, in one line.

### Toggle button

One icon button that stays on, such as the one for a favorite. Nothing is saved until its Dialog is. `createToggleButton()` makes it.

### Checkbox

Something that is done or not, in the line of an item. It is saved at once, and goes back if saving fails. `createCheckbox()` makes it, with the icons `check_box_filled`, a solid square, and `check_box_outline_blank`.

### Field group

Fields that are used less, below a name that opens them. `createFieldGroup()` makes it. It opens by itself if one of its fields is not valid.

### Dialog

To add, change or see one item, above the page. `showDialog()` makes it.

- The title is at the top, with the "X" at its right. A note can go below the title, such as a date.
- The other buttons are in its [Bottom bar](#bottom-bar).
- The title and the Bottom bar stay in place when the rest scrolls. The page behind does not scroll.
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
| `filters` | What is above a list, such as a Search with its "+" |
| `icons` | Several icon buttons in a row |
| `note` | A less important text. With `below`, one that explains the list above it |

## A new component

Something that these cannot do is proposed to the owner first, with a name. If only one project needs it, it is in the files of that project, and `project/spec.md` describes it.

If every project can use it, it goes in the template: its function and its class in `app/static/shared/`, its samples in `catalog-components.js`, its section here with the same name, and its sizes in `sizes.md`. The tests fail while one of them is missing. Its samples have every case that it can have: normal, empty, with a long text, with a large number, with an unknown value, disabled, while it loads, and with an error.
