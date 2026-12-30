# Colors

The Ash palette: warm, muted grays, with no pure white or black. The colors are defined at the top of `app/static/shared/style.css`, and no other ones are used, which the tests check. A new one is defined there for both modes, with `light-dark()`, and is added here and in the catalog, which shows all of them.

| Color | Use for |
| ----- | ------- |
| `--bg`, `--surface`, `--raised` | Layers, in this order: the page and Dialogs, then Cards, Tables and the items of an Action list, then inputs, Dropdowns and menus |
| `--border` | Thin lines that help to follow the values, such as the ones between the lines of a Table |
| `--text`, `--muted` | Normal text, and less important text: captions, hints, dates |
| `--accent`, `--accent-hover` | The main button, what is checked or on, the solid part of a Goal bar, the page that is open in the Side bar, and focus rings |
| `--on-accent` | All text and icons on a fill of `--accent`, `--accent-hover` or `--problem` |
| `--planned` | Only the planned part of a Goal bar. It is too light for text, so a planned text is `--muted` |
| `--accent-soft` | Normal buttons, what is under the pointer, and the button that opened a menu. Text on it is `--text` |
| `--accent-text` | Links, always underlined, and text-only buttons |
| `--problem` | Errors, and the button to delete. A value outside of its limits is not an error, and has a Warning mark |
| `--warning` | Only the Warning mark |
| `--favorite` | Only the Favorite mark |
| `--shadow` | Around a menu that is open |
| `--backdrop` | Over the page, behind a Dialog or the Side bar |

- Inputs, cards, buttons and dialogs stand out by their fill, and menus also by a shadow. An outline only marks what has the focus, and the item that is being dragged.
- One `--accent` button per section. The others have an `--accent-soft` fill, which is how `button` looks by default. Icon buttons have no fill, except the main one, in the Title or in the Tabs, and the one to save, which are `--accent`. The "+" of a Section or of a Search bar has no fill.
- The tabs have no fill. The open one is bold and `--text`, with a line of the same color, and the others are `--muted`.
- While the Side bar or the menu of an Action list is open, its button has `--accent-soft`, like under the pointer. The Main menu does not change because of the page that is open.
- In a Dropdown, the options are `--muted`, and in the Side bar the pages are `--text`, with their note in `--muted`. The chosen one has a fill of `--accent`, with `--on-accent` and bold, and `--accent-hover` under the pointer. What is on in a Choose weekday or a Toggle button is the same. What is off has `--raised`, or no fill in a Toggle button.
- **Under the pointer**, a line of a Table that opens something gets the fill of a button, all of it and not only its text: `--accent-soft` with 10% of `--text`. So do the options of a Dropdown and the pages of the Side bar. A line that opens nothing does not change. An icon button gets `--accent-soft`, also a Checkbox in a line, but not the handle of a Sortable action list. An input, a Dropdown and a Cyclable selection do not change. The "x" of a Search bar only changes to `--text`, from `--muted`.
- **While it is tapped on a phone**, a line of a Table that opens something, or a page of the Side bar, has the same color as under the pointer, and not the box of the browser.
- A swiped line keeps the color of the Table. Its delete button has no fill, and when releasing the line would ask, it gets `--problem` with `--on-accent`.
- In a Goal bar, what is done is `--accent`, and what is planned continues it in `--planned`. The rest is `--bg`, because it is in a Table. The marks are `--muted` with 25% of `--surface`.
- What cannot be used while something loads or is saved has half of its opacity.
- A disabled input, Date field, Dropdown or Cyclable selection has no fill, and its text is `--muted`.
- A Checkbox has no fill. Its icon is `--accent` when it is on, and `--muted` when it is off.
- A disabled button has no fill, because a gray one would look like the main button.
- The colors under the pointer go inside `@media (hover: hover)`, because on a phone a button would keep them after a tap.
