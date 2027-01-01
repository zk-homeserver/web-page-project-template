# Page

How the page works inside. It is plain HTML, CSS and JavaScript modules, with no framework and no build step. How it looks, and which part to use for what, is in [`components.md`](../styles/components.md).

## Modules

The shared ones are in `app/static/shared/`, with `index.html`, `style.css` and `icons/`. They belong to the template, so a project uses them and does not change them. What it needs in another way goes in its own files, as ["A new component"](../styles/components.md#a-new-component) says.

| Shared module           | Purpose |
| ----------------------- | ------- |
| `pages.js`, `page.js`   | `startPages()` opens each page from the address, such as `#entries`. It makes everything that is above the content: the Title bar, the Main menu, the Title with its main button, the Date picker that stays, and the Tabs. The Title bar and the Title are together in what stays at the top, which is what `keepAtTop()` does |
| `list.js`               | List, a List with a Search bar, and Load more. It uses `sortable.js` to move the items, and `swipe.js` to delete one |
| `dropdown.js`           | Dropdown |
| `popover.js`            | What opens next to a button: the list of a Dropdown, and the menu of an item. The Main menu is a dialog, and uses only its place |
| `day.js`                | Date picker, and the address of a page with a day |
| `api.js`                | Requests. One that reads waits until the changes that are being sent have ended |
| `dom.js`                | All the other components, and how a change is sent |
| `format.js`             | The text of dates and numbers |
| `catalog.html`, and the other files called `catalog` | The [catalog](./testing.md#the-catalog) of components. The page does not use them. Its samples are in `catalog-components.js` |

The ones of the project are in `app/static/`, next to that folder:

| File                    | Purpose |
| ----------------------- | ------- |
| `app.js`                | The first one that the browser runs. It calls `startPages()` with the Main title and the pages |
| A module for each page  | What the page shows, and its dialogs. It uses the shared ones, as `./shared/dom.js` |
| `style.css`             | What the page has of its own, and what it changes of the shared one. It is loaded after it |
| `icons/`                | The icons that only this project has |
| `favicon.svg`           | The icon of the page |

## Rules

- **Every URL is relative** (`api/entries`, `static/app.js`, never `/api/entries`). `../nginx/README.md` explains why.
- **The server only has HTTP**, so the browser disables `crypto.randomUUID`, service workers, the clipboard and the wake lock there. They do work on `localhost`, which hides the problem. `newId()` makes the ids.
- **Add text with `element()`**, never with `innerHTML`.
- **Safari on an iPhone ignores the `min-height` of a date input**, and nothing on the development PC shows it. It needs `appearance: none`.
- **What follows the finger only changes `translate`**, on something with `will-change`. Measuring the page or changing a size on each move is fast on the development PC, and slow on a phone.
- **Safari paints one color behind the clock of an iPhone, and one behind its own bar.** Nothing of the page can be there while something `fixed` is at that edge, and nothing on the development PC shows it. Safari reads the color from the background of what is `fixed` or `sticky` there, which is the Title in a page. For a dialog it would keep the one of the page, so `openDialog()` adds a `screen-edge` at the top and at the bottom, with `--dimmed`. These rules are not documented: they come from [`fixedContainerEdges()`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/page/LocalFrameView.cpp), in the code of WebKit.
- **The page behind a dialog is held by stopping the finger**, which `openDialog()` does. Since Safari 26, `overflow: hidden` is not enough on an iPhone ([bug 299084](https://bugs.webkit.org/show_bug.cgi?id=299084)), and nothing on the development PC shows it. While the keyboard is open the finger is not stopped, or else the end of a dialog could not be reached.
- **What opens as a popover is not a grid, and has `height: auto`.** Or else Safari makes it as high as the screen ([bug 260461](https://bugs.webkit.org/show_bug.cgi?id=260461)).
- **A dialog is opened with `openDialog()`**, which `showDialog()` already does. With only `showModal()`, the browser gives the focus to its first button, and an iPhone highlights it.

## Addresses

- The Main title opens the main page. Each of the others has its name in the address, after "#", so it survives a reload and the back button works. An address that does not exist opens the main page.
- A tab has its name after the one of its page, such as `#entries/week`. Without it, the first one opens.
- An address can have something more after a "/", such as an id or a day, and the page receives it. `dayAddress()` makes the one of a day, and `addressDay()` reads it.
- **A period that is chosen in a Dropdown** goes there too, such as `#entries/90`. Its `onChange` changes `location.hash`, and the page receives it. Two dates go there as `#entries/2026-12-05..2026-12-31`, with `history.replaceState()`, which does not load the page again while one of them is being typed.
- **How many items a page with Load more shows** is in the state of the browser for that address, like the text of a Search bar. The page asks the API for one more than `loadedCount()`, and that one only says if there are more.
- **A page that loads again for each day has `hasDay` in `app.js`.** The Date picker is then between the Title and the Tabs, where it stays, and the page receives the day. In the content, a date that is being typed would be lost.
- The link of the home icon, in the Main menu, is `../`, so on the development PC it only reloads the page.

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
