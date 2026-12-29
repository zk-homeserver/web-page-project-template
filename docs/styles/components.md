# Components

The parts that a page is made of: what each one is for, how it behaves, and the function that makes it. [`sizes.md`](./sizes.md) has their sizes, and [`colors.md`](./colors.md) their colors.

Use these parts before making a new one, and always through their function, so that all the pages look and work the same. The page "Styles", `#styles`, shows most of them with made-up data. It is in the admin menu of the template, and of a new project until its page is built.

## Everywhere

- **A phone comes first.** Everything has to work at 375 px wide, with buttons of about 44 px, and text of at least 16 px in the inputs, because an iPhone zooms in otherwise.
- **Light and dark mode** follow the device or browser. There is no button to change it.
- **Every date** is shown like `Dec 5, 2026`, without the day of the week.
- **An unknown value is never zero.** It is "–" in a text, and blank in a field.
- **Deleting always asks first**, with the `confirm()` of the browser.

## The page

### Title row

The title opens the main page. The home icon at the right, level with the title and in its color, is a button like the others, and goes back to the home page of the server.

### Tabs

Links in `<nav>`, one for each page that is used often. The button at their right is the main one of the page, such as the "+" to add something.

### Admin menu

The admin button, next to the home icon, opens a menu with the pages that are used less. When one of them is open, the button is on, and the name of the page is in the place of the tabs, with its main button at the right.

A page that only opens from another one, such as the details of an item, is neither in the menu nor in the tabs.

### Row of the day

For a page that shows a day. It has the previous day, the date and the next day. `createDayRow()` makes it. If the page loads again for each day, it goes in the place of the tabs, with the main button of the page at its right.

### Heading

The name of a section. It can have a button in its row, such as a "+". `createHeading()` makes it: an `h2` in a page, and an `h3` in a dialog or below the name of an admin page. `createSection()` makes a smaller one above a table.

### Tiles

A few important values, side by side, each with a label above and maybe a note below. They have no shared function yet. The example of the template has them, in `app/static/overview.js`.

### Buttons at the bottom

A page can have buttons that stay at the bottom of the screen, with the same order as in a [dialog](#dialog). They are an `icons` row, the last thing in what the page returns.

## Lists and tables

### List

Items with all of their buttons in the same row, if there is room: a checkbox or the handle to move them at the left, then the text, and at the right the others, such as edit and delete. `createRow()` makes each item.

### List to put in order

A list where the items move, by dragging their handle or with the keyboard. `createSortableList()` makes it.

### Table

A card with a line for each item, for when there are many or each one has a value. `createTable()` and `createLine()` make it. A line has:

- the title at the left, and the value at the right,
- a note below, which can have a second text at its right,
- maybe a checkbox at the left. While it is off, the text of the line is muted.

The rest of the line opens the item, usually in a dialog, so there is no edit button. A table only to read opens nothing.

### Delete with a swipe

A line of a table is deleted with a swipe to the left, only if it is useful to delete it from there. A short swipe uncovers the delete button, and one of more than half of the line asks at once. The keyboard can reach the button. It needs `onRemove` in `createLine()`.

### Search

`createSearch()` makes it. It has an "x" of its own at the right, only while it has text, which deletes the text and keeps the focus. It goes in a `filters` row above the list, with a "+" at its right if there is one.

A table with a search uses `createSearchTable()`. The search is still there after a change, a reload or the back button.

## Values

### One line entries

Rows with information, such as "Distance 12 km", with no card and no lines between them. `createEntries()` makes them with their heading, and `createEntry()` each one.

- The text is at the left, and at the right edge are the number and then its unit. The numbers are aligned to the right, and the units have a column of their own.
- Below a heading they are indented. Without one, such as a "Quantity" alone, they are not.
- All the entries of a list have the same columns, except one with a dropdown, or else it would make the others wider.

### One line entries with inputs

The same, with `numberInput()` in the place of the number. The unit is a text after the input, or a dropdown if it can change. They are for numbers and short options. A text or a date needs more room, so it goes in a [field](#field).

`createEntry()` always says which field the text is for, or else a tap acts on the first control.

### Bar with a goal

How much of a goal is done, and what is only planned, with two marks where it starts and ends to be on track. `createBar()` makes it. Its numbers go next to it, as a text.

### Exclamation

It goes after the name of a value that is outside of its limits. `createWarning()` makes it. It is not an error.

### Favorite

A solid heart after the name, which never goes alone to the next line. `nameWithHeart()` makes it. The button to change it is `createToggleButton()`.

## Forms

### Field

A control with its label above, made by `field()`, for a text, a long text, a date, or anything that needs the whole width.

### Number and name

`numberInput()` has the limits of a number, and `nameInput()` does not accept an empty name. The browser then shows the problem at the field. The API also has to refuse it.

### Date

`dateField()` makes it, with its label, and `dateInput()` without a label above. A browser writes the date of an input in its own format, so these show it as text.

### Dropdown

One option of many, or of a few when there is little room. `createDropdown()` makes it, and never a `<select>`, which each browser shows in its own way. The list has the look of the admin menu.

### Options where only one can be on

A few options that are always in sight. They are radio buttons that look like the ones below. `createChoices()` makes them.

### Options that can be on at the same time

Buttons that stay on, made by `createToggles()`. `createToggleButton()` makes a single one, with an icon, such as a favorite.

### Checkbox

`createCheckbox()` makes it, with the icons `check_box_filled`, a solid square, and `check_box_outline_blank`. It changes at once, and goes back if saving fails.

### Group of fields that opens

For the fields that are used less, two side by side in a `pair`. `createGroup()` makes it.

## Dialog

`showDialog()` makes it. It is for adding, changing or seeing one item.

- The title is at the top, with the "X" at its right. A note can go below the title, such as a date.
- The other buttons are icons in a row at the bottom: at the left delete and the ones that stay on, and at the right add, edit and save, in this order. The one to save is always the `check` icon, instead of a "Save" button.
- The title and the buttons stay in place when the rest scrolls. The page behind does not scroll.
- A problem is shown next to the title, and the form stays open with what was typed.
- If the address changes, for example with the back button, the dialog closes.

## Icons

They are in `app/static/shared/icons/`, and the ones that only one project has in its `app/static/icons/`. `icon()` and `iconButton()` show them. Each one is an SVG file, and only its shape is used, with the color of the text.

**The owner of the project provides them**, so ask for one that is missing. The only two that were made here are the `_filled` ones, from the outlines of `check_box_outline_blank` and `favorite`. [`page.md`](../technical/page.md#icons) says how to add one.

The icon of the page is `app/static/favicon.svg`, in a single color and with a transparent background.
