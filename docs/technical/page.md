# Page

How the page works inside. It is plain HTML, CSS and JavaScript modules, with no framework and no build step. How it looks, and which part to use for what, is in [`components.md`](../styles/components.md).

## Modules

The shared ones are in `app/static/shared/`, with `index.html`, `style.css` and `icons/`. They belong to the template, so a project uses them and does not change them.

| Shared module           | Purpose |
| ----------------------- | ------- |
| `pages.js`              | `startPages()` opens each page from the address, such as `#entries`. Also the tabs, the admin menu, the row of the day that stays, and the main button of the page |
| `styles.js`             | The page "Styles": most of the components, with made-up data, to see how they look |
| `table.js`, `swipe.js`  | Tables, and their lines that are deleted with a swipe |
| `dropdown.js`           | Dropdowns |
| `day.js`                | The row of the day, and the address of a page with a day |
| `sortable.js`           | A list to move its items, by dragging them or with the keyboard |
| `api.js`                | Requests. One that reads waits until the changes that are being sent have ended |
| `dom.js`, `format.js`   | Elements, icons, fields, one line entries, searches, checkboxes, buttons that stay on, bars, headings, rows and dialogs, and the text of dates and numbers |

The ones of the project are in `app/static/`, next to that folder:

| File                    | Purpose |
| ----------------------- | ------- |
| `app.js`                | The first one that the browser runs. It calls `startPages()` with the title and the pages |
| A module for each page  | What the page shows, and its dialogs. It uses the shared ones, as `./shared/dom.js` |
| `style.css`             | Only what the page needs and the shared one does not have. It is loaded after it, and uses its colors |
| `icons/`                | The icons that only this project has |
| `favicon.svg`           | The icon of the page |

## Rules

- **Every URL is relative** (`api/entries`, `static/app.js`, never `/api/entries`). `../nginx/README.md` explains why.
- **The server only has HTTP**, so the browser disables `crypto.randomUUID`, service workers, the clipboard and the wake lock there. They do work on `localhost`, which hides the problem. `newId()` makes the ids.
- **Add text with `element()`**, never with `innerHTML`.
- **Safari on an iPhone ignores the `min-height` of a date input**, and nothing on the development PC shows it. It needs `appearance: none`.

## Addresses

- The title opens the main page. Each of the others has its name in the address, after "#", so it survives a reload and the back button works. An address that does not exist opens the main page.
- An address can have something more after a "/", such as an id or a day, and the page receives it. `dayAddress()` makes the one of a day, and `addressDay()` reads it.
- **A page that loads again for each day has `hasDay` in `app.js`.** The row of the day is then in the place of the tabs, in `#bar`, which stays, and the page receives the day. In the content, a date that is being typed would be lost.
- The link of the home icon is `../`, so on the development PC it only reloads the page.

## Changes

[`database-and-api.md`](./database-and-api.md#data) says why every request can be repeated.

- **Send every change of a dialog with the `send` of `showDialog()`:** it shows the problem next to the title, and two fast taps send it only once. Once the dialog is closed, it shows an alert instead. The dialog then gives `true`. It gives `"unsure"` if it was closed when maybe something was saved, and the page also has to load again.
- **Load what a dialog needs with `loadForDialog()`,** when it opens: what the page has can be old, and saving would replace what was changed on another device. It gives `undefined` when the dialog must not open, such as after a second tap. `openFromPage()` opens it, and loads the page again after a change.
- **Send a change without a dialog**, such as a checkbox, with `sendFromPage()`. It shows the problem, or an `alert()` if its page is not open any more or a dialog covers it, or else nobody would know.

## Icons

Their files have a fixed color, so only the shape is used, as a `mask` with the color of the text. The shared ones are in `app/static/shared/icons/`. One that only the project has goes in `app/static/icons/`, and in two places in `app/static/style.css`: a rule of its own, and `body::before`, which loads all of them with the page. The shared ones use `body::after`.

```css
[data-icon="chart"] {
  mask-image: url("icons/chart.svg");
}

/* Load all of them with the page. Later, there can be no connection when one is needed. */
body::before {
  content: "";
  position: absolute;
  mask-image: url("icons/chart.svg");
}
```

The home page of the server uses a copy of `app/static/favicon.svg`, so after changing it, follow "Add the icon" in `../nginx/README.md`.
