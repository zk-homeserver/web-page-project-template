# Colors

The Ash palette: warm, muted grays, with no pure white or black. The colors are defined at the top of `app/static/shared/style.css`, and no other ones are used, which the tests check. A new one is defined there for both modes, with `light-dark()`, and is added here and in the catalog, which shows all of them.

| Color | Use for |
| ----- | ------- |
| `--bg`, `--surface`, `--raised` | Layers, in this order: the page and Dialogs, then Cards and Tables, then inputs, Dropdowns and menus. An input in a Card has `--bg`, because `--raised` is almost the color of the Card |
| `--border` | Thin lines that help to follow the values, such as the ones between the lines of a Table |
| `--text`, `--muted` | Normal text, and less important text: captions, hints, dates |
| `--accent`, `--accent-hover` | The main button, what is checked or on, the solid part of a Goal bar, the Warning mark, and focus rings |
| `--on-accent` | All text and icons on a fill of `--accent` or `--accent-hover` |
| `--planned` | Only the planned part of a Goal bar. It is too light for text, so a planned text is `--muted` |
| `--accent-soft` | Normal buttons, and what is selected or under the pointer. Text on it is `--text` |
| `--accent-text` | Links, always underlined, and text-only buttons |
| `--problem` | Only errors. A value outside of its limits is not one, and has a Warning mark in `--accent` |
| `--shadow` | Around a menu that is open |
| `--backdrop` | Over the page, behind a Dialog |

- Inputs, cards, buttons and dialogs stand out by their fill, and menus also by a shadow. An outline only marks what has the focus, and the item that is being dragged.
- One `--accent` button per section. The others have an `--accent-soft` fill, which is how `button` looks by default. Icon buttons have no fill, except the main one of the page, next to the Tabs or the name of an admin page, and the one to save, which are `--accent`. The "+" of a Heading has no fill.
- Only the open tab has a fill, or the admin button when one of its pages is open. It is `--accent-soft`.
- In a Dropdown and in the Admin menu, the options are `--muted`. The chosen one has a fill of `--accent`, with `--on-accent` and bold, and `--accent-hover` under the pointer. What is on in a Single choice, a Multiple choice or a Toggle button is the same. What is off has `--raised`, or no fill in a Toggle button.
- **Under the pointer**, a line of a Table that opens something gets the fill of a button, all of it and not only its text: `--accent-soft` with 10% of `--text`. So do the options of a Dropdown and of the Admin menu. A line that opens nothing does not change. An icon button gets `--accent-soft`, also a Checkbox in a line, but not the handle of a Sortable list. An input and a Dropdown do not change. The "x" of a Search only changes to `--text`, from `--muted`.
- A swiped line keeps the color of the Card. The delete button behind it has no fill, and when releasing the line would ask, it gets `--accent` with `--on-accent`.
- In a Goal bar, what is done is `--accent`, and what is planned continues it in `--planned`. The rest is `--bg`, because it is in a Card. The marks are `--muted` with 25% of `--surface`.
- What cannot be used while something loads or is saved has half of its opacity.
- A disabled input, Date field or Dropdown has no fill, and its text is `--muted`.
- A Checkbox has no fill. Its icon is `--accent` when it is on, and `--muted` when it is off.
- A disabled button has no fill, because a gray one would look like the main button.
- The colors under the pointer go inside `@media (hover: hover)`, because on a phone a button would keep them after a tap.
