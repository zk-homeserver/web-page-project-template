# Page

How the page works inside. It is plain HTML, CSS and JavaScript modules, with no framework and no build step. How it looks, and which part to use for what, is in [`components.md`](../styles/components.md).

## Modules

They are in `app/static/`, with `index.html`, `style.css`, `favicon.svg` and `icons/`.

| Module                  | Purpose |
| ----------------------- | ------- |
| `app.js`                | Opens each page from the address, such as `#entries`. Also the tabs, the admin menu, and the main button of the page |
| `overview.js`           | EXAMPLE: the main page, with tiles, and a section with checkboxes |
| `entries.js`            | EXAMPLE: a list, with the form to add, change and delete an entry |
| `items.js`              | EXAMPLE: a list that the user can put in order |
| `styles.js`             | EXAMPLE: most of the parts that the template has, with made-up data, to see how they look |
| `table.js`, `swipe.js`  | Tables, and their lines that are deleted with a swipe |
| `dropdown.js`           | Dropdowns |
| `day.js`                | The row of the day, and the address of a page with a day |
| `sortable.js`           | A list to move its items, by dragging them or with the keyboard |
| `api.js`                | Requests. One that reads waits until the changes that are being sent have ended |
| `dom.js`, `format.js`   | Elements, icons, fields, one line entries, searches, checkboxes, buttons that stay on, bars, headings, rows and dialogs, and the text of dates and numbers |

## Rules

- **Every URL is relative** (`api/entries`, `static/app.js`, never `/api/entries`). `../nginx/README.md` explains why.
- **The server only has HTTP**, so the browser disables `crypto.randomUUID`, service workers, the clipboard and the wake lock there. They do work on `localhost`, which hides the problem. `newId()` makes the ids.
- **Add text with `element()`**, never with `innerHTML`.
- **Safari on an iPhone ignores the `min-height` of a date input**, and nothing on the development PC shows it. It needs `appearance: none`.

## Addresses

- The title opens the main page. Each of the others has its name in the address, after "#", so it survives a reload and the back button works. An address that does not exist opens the main page.
- An address can also have a day, after a "/", such as `/2026-12-06`, which each page receives. `dayAddress()` makes it.
- The names of the pages of the admin menu are only in `index.html`.
- If a page loads again for each day, its row of the day goes in `#bar`.
- The link of the home icon is `../`, so on the development PC it only reloads the page.

## Changes

[`database-and-api.md`](./database-and-api.md#data) says why every request can be repeated.

- **Send every change of a dialog with the `send` of `showDialog()`:** it shows the problem next to the title, and two fast taps send it only once. Once the dialog is closed, it shows an alert instead. The dialog then gives `true`. It gives `"unsure"` if it was closed when maybe something was saved, and the page also has to load again.
- **Load what a dialog needs with `loadForDialog()`,** when it opens: what the page has can be old, and saving would replace what was changed on another device. It gives `undefined` when the dialog must not open, such as after a second tap. `openFromPage()` opens it, and loads the page again after a change.
- **Send a change without a dialog**, such as a checkbox, with `sendFromPage()`. It shows the problem, or an `alert()` if its page is not open any more or a dialog covers it, or else nobody would know.

## Icons

Their files have a fixed color, so only the shape is used, as a `mask` with the color of the text. A new one goes in `app/static/icons/`, and also in two places in `style.css`: a rule of its own, and `body::after`, which loads all of them with the page.

The home page of the server uses a copy of `app/static/favicon.svg`, so after changing it, follow "Add the icon" in `../nginx/README.md`.
