# Components

The parts that a page is made of: their names, what each one is for, how it behaves, and the function that makes it. [`sizes.md`](./sizes.md) has their sizes, and [`colors.md`](./colors.md) their colors.

**The catalog shows all of them working**, with every variant, in light and dark mode: `http://homeserver/catalog/`. [`testing.md`](../technical/testing.md#the-catalog) says how to see the one of a branch.

**Each name is the same everywhere:** here, in the catalog, in the function and in the class. A Search bar is made by `createSearchBar()`, and its class is `.search-bar`. So one sentence is enough to describe a page: "a List with a Search bar, and a tap opens the item in a Dialog, with a Week planner".

**A page starts from these parts**, made by their function: they already work on a phone, in light and dark mode and with the keyboard, and the owner knows them from the other pages. **They are not its limit.** Where they do not do well what a project needs, it builds its own around them, as ["A new component"](#a-new-component) says. So what is below is how the parts of the template work, and not what a project can have.

## Everywhere

- **A phone comes first.** Everything has to work at 375 px wide, with buttons of about 44 px, and text of at least 16 px in the inputs, because an iPhone zooms in otherwise.
- **A computer shows the same page**, as wide as a large phone, and in the middle of the window.
- **Light and dark mode** follow the device or browser. There is no button to change it.
- **Every date** is shown like `Dec 5, 2026`, without the day of the week. Only the scale of a [chart](#charts) has shorter ones.
- **An unknown value is never zero.** It is "–" in a text, and blank in a field.
- **Deleting always asks first**, with the `confirm()` of the browser.
- **A long text continues in the next line**, and is not cut. Only the chosen option of a Dropdown is.

## The page

### Title bar

The Main title, which is the name of the project and opens the main page, with the Main menu at its right. It goes out of the screen when the page scrolls down, and comes back as soon as it scrolls up, also far from its start. `startPages()` makes it, with `createTitleBar()`.

A project with only one page has no Main menu, and has its home icon in its place.

### Main menu

To go from one page to another. Its button opens a dialog with the Main title, the home icon, which goes back to the home page of the server, and below them all the pages, one below the other. `startPages()` makes it, with `createMainMenu()`.

- It opens below its button and ends where its icon does, like the list of a Dropdown, and it is only as large as its texts need. Without room below, it opens above.
- It works like a Dialog: it has its colors, and the page behind is dark and cannot be used. A tap outside closes it. The button looks the same while it is open.
- Each page can have a note below its name, such as a short description. A page with Tabs has their names there, unless it has a note of its own.
- The Main title and the home icon stay in place when there are many pages and they scroll.
- The names are bold, so they are not like their notes. The page that is open has the fill of a button. The main page is there only if it has a Title.

A page that only opens from another one, such as the details of an item, is not in the Main menu.

### Title

The name of the page, below the Title bar. It can have the main button of the page at its right, such as the "+" to add something. **It stays at the top of the screen when the rest scrolls**, like a Tool bar at the bottom. `startPages()` makes it, with `createTitle()`.

**Every page of the Main menu has one**, or `startPages()` fails. The main page can be without it, but then it has no main button and no Tabs. A page that opens from another one makes its own if its name is in the data, such as the one of an item. It is the first thing in what the page returns, and `startPages()` puts it in the same place.

### Tabs

The parts of a page, when it has too much for one. **They are always below its Title**, never above it, and never go to another page. The first one opens with the page. The ones that do not fit are reached with a swipe. `startPages()` makes them, with `createTabs()`.

They have no button. The main button of the page goes in its Title.

### Section

The name of a part of a page, of a tab or of a Dialog, with what it has below it. It can have a normal button at its right, such as a "+". `createSection()` makes it.

### Tool bar

Buttons that stay at the bottom of the screen when the rest scrolls, in a page or in a Dialog. They are icons, always in this order: at the left delete and the Toggle buttons, and at the right add, edit and save. The one to save is always the `check` icon, instead of a "Save" button. `createToolBar()` makes it. In a page, it is the last thing in what the page returns. A Dialog already has one.

### Page message

What a page or a section shows instead of its content: it is loading, it is empty, or it could not load. The last two can have a button, such as a "+" or "Try again". `createPageMessage()` makes it. `startPages()` already shows the ones for loading and for an error, and a List the one for empty.

### Problem message

Why a change was not saved, in the color of the errors. `createProblemMessage()` makes it. It goes above the List, and is empty until there is something to say. A Dialog already has one, next to its title.

## Lists and values

### Cards

One or two important values, side by side, each with a label above and maybe a note below. `createCards()` makes them, and `createCard()` each one.

- **A Card has always the same width**, so one alone does not take the whole row. It can be at the left, in the center or at the right.
- **There are two together at most.** For three or more, use it several times, one below the other, with one or two in each.
- A value fits in one line up to about `$1,234,567`. A longer one goes in a List.

### List

Items one below the other, for what a page has several of, and also for only one thing to read. `createList()` makes it. Each item has a title, and maybe a note below it. **They are apart**, each one with a surface of its own, **or grouped**, all of them in one surface with thin lines between them, which takes less room when there are many. Both have the same variants, and can have several of them together:

- **To read:** an item can have a value at its right, and a Value note below it.
- **A tap opens the item**, usually in a Dialog. All of it is the button, except its Checkbox, its handle and its menu. While it is tapped, it has the color that it has under the pointer on a computer.
- **With actions:** the button with the `arrow` icon, at the right, opens a menu with icon buttons, one below the other, in this order: edit, swap, which changes the item for another one, and delete. The menu opens below the button, or above it when there is no room.
- **To select:** a Checkbox at the left. In a grouped List, the text of an item is muted while it is off.
- **To sort:** a handle at the left of each item, to move it by dragging or with the keyboard.
- **Swipe to delete:** a short swipe to the left uncovers the delete button, which is behind the item, and one of more than a third of the item asks at once. The keyboard can also reach the button.

**A menu, a Checkbox or a handle mean that the List is being edited**, and then its items have no value: `createList()` fails if one has it. To delete, a menu is easier to find than a swipe, which is for a List to read.

For a List with groups that have a name, use a Section for each group, with its own List.

### Load more

The button below a long List to read, such as a history, which starts with its 50 newest items. Each tap shows 50 more, and they are still there after a change, a reload or the back button. It is there only while there are more. `createLoadMore()` makes it, and `loadedCount()` says how many items to ask for.

A List with a Search bar does not have it, because it has to load all of its items to find one.

### Search bar

A filter for the items of a List: only the ones with its text stay, while it is typed. At its right it has an "x" of its own, only while it has text, which deletes the text and keeps the focus. `createSearchBar()` makes it. It goes in a `filters` row above the List. It can have a normal button at its right, such as a "+", which is in the same place as the one of a Section.

A List with a Search bar is made by `createSearchList()`. In a page, it needs `isPage`, so that the text is still there after a change, a reload or the back button. In a Dialog, it starts empty each time. Its items can be in several groups with a name, and then each group is a Section with its own List. One without results is not shown.

## Charts

There is no component for them, because each one shows something different. A project makes its own, as [a new component](#a-new-component), and this is where each one starts. [`sizes.md`](./sizes.md#parts) has their sizes.

**What it shows**

- One thing, in one chart. A line is for what changes with time, and bars are to compare amounts. The most important values are also in Cards, above it.
- **An unknown value is a gap**, and never zero. The line does not cross a long one.
- **A small change does not look large:** the scale has a smallest range, such as 3 kg, and the one of bars always starts at zero. It has round numbers, and six lines at most.
- The dates of its scale are like "Dec 5" in a short period, and like "Dec 2026" in a long one, with only the ones that fit.
- To change the period, it has what a [Dropdown](#dropdown) or two [Date fields](#date-field) say, above the Cards.
- Without data, there is a Page message in its place.

**How it looks**

- It is in a surface like the one of a Card, and as wide as the page.
- The line, its points and the bars are `--accent`, and a range around a line is the same color with 25% of its opacity. The lines of the scale are `--border`, and its texts are `--muted`.
- It has no title inside, no legend and no animation. If it needs a name, it is a Section.
- With several lines that have to be told apart, each one needs [a color of the project](./colors.md). Before that, consider a Dropdown to choose which one is shown.

**How it is used**

- A touch at any height shows the nearest value: a thin vertical line in `--muted`, a larger point in `--text`, and above the chart a small box like a menu, with the date in `--muted` and the value in bold. It stays after lifting the finger, until a tap out of the chart. On a computer, it follows the pointer.
- A finger that moves to the side reads the values, and up or down it scrolls the page.
- It has a label for a screen reader, and its values can also be read in a List, below it or in another of the Tabs.

It is made with SVG, or only with HTML and CSS for bars, and without a library. It is drawn again when its width changes.

## Forms and dialog

### Button

- **With an icon:** `createIconButton()`, which is what almost everything uses. Its label says what it does, for a screen reader. The main one of a section has the class `main`, and there is one at most.
- **With a text:** `createButton()`, only for what no icon says, such as "Try again".
- **To save a form:** `createSaveButton()`, which goes in the Tool bar of the Dialog or of the page, so it is always at the right. Enter also saves.

### Field

A control with its label above, for what needs the whole width. `createField()` makes it, with any of these, or a component of this section:

- **Text:** `createTextInput()`, and `createLongTextInput()` for several lines.
- **Number:** `createNumberInput()`, with its limits. `createMeasure()` adds the unit after it, which is a text, or a Cycle button if it can change.
- **Name:** `createNameInput()`, which cannot be empty.

The browser shows at the field what is not valid, and the API also has to refuse it. Two short ones can go side by side, in a `pair`.

### Date field

A date, with its label above. `createDateField()` makes it, and `createDateInput()` makes one without a label. A browser writes the date of an input in its own format, so these show it as text.

**To choose any period**, a page has two of them side by side, in a `pair`, above what they change: "From" and "To". Only what is below them loads again, or else a date that is being typed would be lost. They also go in the [address](../technical/page.md#addresses).

### Date picker

To go from one day to another, in a page or in a Section that shows a day. It has the previous day, the date and the next day. `createDatePicker()` makes it.

- **If all of the page is about that day**, it goes below the Title, and `startPages()` makes it, with [`hasDay`](../technical/page.md#addresses).
- **If only a Section is**, it goes below its name. Only what is below it loads again, or else a date that is being typed would be lost.

### Dropdown

One option of many, or of a few when there is little room. `createDropdown()` makes it, and never a `<select>`, which each browser shows in its own way. Without options, it is disabled.

**To choose one of a few periods**, such as "Last 30 days", a page has one in a `filters` row, above what it changes. The period goes in the [address](../technical/page.md#addresses), so it is still there after a reload.

### Cycle button

One option of a few, which changes to the next one with each tap, and after the last one to the first. It only has the text of the option, at the left. It is for what has two or three short options, such as a unit. For more, a Dropdown shows all of them. `createCycleButton()` makes it.

### Week planner

The days of the week, in one line, to choose one, or any number of them. `createWeekPlanner()` makes both.

For other options, a Dropdown chooses one, and a List with a Checkbox in each item any number of them.

### Toggle button

One icon button that stays on, such as the one for a favorite. Nothing is saved until its Dialog is. `createToggleButton()` makes it.

### Checkbox

Something that is done or not, or that is selected, in the item of a List. It is saved at once, and goes back if saving fails. `createCheckbox()` makes it, with the icons `checkbox_toggled`, a solid square, and `checkbox`.

### Field group

Fields that are used less, below a name that opens them, with an arrow that says if it is open. `createFieldGroup()` makes it. It opens by itself if one of its fields is not valid.

### Dialog

To add, change or see one item, above the page. `showDialog()` makes it.

- **It always has a title**, or `showDialog()` fails. It is at the top, with the "X" at its right. A note can go below it, such as a date.
- The other buttons are in its [Tool bar](#tool-bar), and it can have Sections.
- The title and the Tool bar stay in place when the rest scrolls. The page behind never scrolls.
- Everything is at the same distance from its sides, and its width is always the same.
- When it opens, nothing in it is highlighted, except a field with `autofocus`.
- If saving fails, a Problem message is shown next to the title, and the form stays open with what was typed.
- If the address changes, for example with the back button, the Dialog closes.

## Colors and icons

### Colors

[`colors.md`](./colors.md) has them, with what each one is for, and says when a project can have another one.

### Text

[`sizes.md`](./sizes.md#text) has its sizes, and says when another one is possible.

### Icons

They are in `app/static/shared/icons/`, and the ones that only one project has in its `app/static/icons/`. `icon()` shows one, and `createIconButton()` a button with it. Each one is an SVG file, and only its shape is used, with the color of the text.

**The owner of the project provides them**, so ask for one that is missing. The only one that was made here is `checkbox_toggled`, from the outline of `checkbox`. [`page.md`](../technical/page.md#icons) says how to add one.

The icon of the page is `app/static/favicon.svg`, in a single color and with a transparent background. Unlike the others, it is shown with its own color, in the tab of the browser, so its `fill` is `#857b72`, which is seen in a light tab and in a dark one. A dark color such as `#313131` is not seen in a dark tab.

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

The template is where a project starts, and then it builds around it. Look in this order, and stop at the first one that does it well:

1. A component, as it is.
2. One of its variants, such as a grouped List.
3. Several of them together, such as a Dialog that has a List with a Search bar, placed with the classes of ["Without a function"](#without-a-function).
4. Something of the project: a component that the template does not have, another one in the place of one that it has, or one of the template with another look.

**The first three are really considered, but they do not have to be impossible** to choose the last one. It is enough that the project is better with it: what it shows is easier to read, what is done often is faster, or the owner prefers it. Not having looked at what the template has is not a reason.

**It is in the files of the project**, and the ones of the template stay as they are, or else the updates would have conflicts. To change how a component looks, `app/static/style.css` has a rule for its class, which is loaded after the one of the template. An update can change that component, so look at it again after each one.

**The owner approves it with the rest of `project/spec.md`**, whose decisions have its name, what it is for, and why it is not the one of the template. A detail that the owner would not notice, such as a space of its own, needs no decision.

**It still has to work as well as the others:**

- Its sizes and colors start from the ones of what is most similar.
- The buttons, fields and messages in it are the components, when they do it well.
- It is clear what it looks like under the pointer, with the focus, disabled, while it loads, when it is empty and with an error.
- It does what ["Everywhere"](#everywhere) says.
- Its function and its class have its name.

If it makes an element that a component makes, such as an `<input>` for a slider, or changes the look of one, the tests accept it once `spec.md` names it, as [`testing.md`](../technical/testing.md#what-is-checked-about-the-styles) says.

If every project can use it, it goes in the template: its function and its class in `app/static/shared/`, its samples in `catalog-components.js`, its section here with the same name, and its sizes in `sizes.md`. The tests fail while one of them is missing. Its samples have the cases that look different: normal, empty, with a long text, with an unknown value, disabled, while it loads, or with an error.
