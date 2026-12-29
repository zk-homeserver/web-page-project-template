# Colors

The Ash palette: warm, muted grays, with no pure white or black. The colors are defined at the top of `app/static/shared/style.css`, and no other ones are used. A new one is defined there for both modes, with `light-dark()`.

| Color | Use for |
| ----- | ------- |
| `--bg`, `--surface`, `--raised` | Layers, in this order: the page and dialogs, then cards and tables, then inputs, dropdowns and menus. An input in a card has `--bg`, because `--raised` is almost the color of the card |
| `--border` | Thin lines that help to follow the values, such as the ones between the lines of a table |
| `--text`, `--muted` | Normal text, and less important text: captions, hints, dates |
| `--accent`, `--accent-hover` | The main button, what is checked or on, the solid part of a bar, the exclamation, and focus rings. Text and icons on a fill of them are always `--on-accent` |
| `--planned` | Only the planned part of a bar. It is too light for text, so a planned text is `--muted` |
| `--accent-soft` | Normal buttons, and what is selected or under the pointer. Text on it is `--text` |
| `--accent-text` | Links, always underlined, and text-only buttons |
| `--problem` | Only errors. A value outside of its limits is not one, and has an exclamation in `--accent` |

- Inputs, cards, buttons and dialogs stand out by their fill, and menus also by a shadow. An outline only marks what has the focus, and the item that is being dragged.
- One `--accent` button per section. The others have an `--accent-soft` fill, which is how `button` looks by default. Icon buttons have no fill, except the main one of the page, next to the tabs or the name of an admin page, and the one to save, which are `--accent`. The "+" of a section has no fill.
- Only the open tab has a fill, or the admin button when one of its pages is open. It is `--accent-soft`.
- In a dropdown and in the admin menu, the options are `--muted`. The chosen one has a fill of `--accent`, with `--on-accent` and bold, and `--accent-hover` under the pointer. A button that stays on is the same, and has `--raised` when it is off, or no fill if it is an icon.
- **Under the pointer**, a line of a table that opens something gets the fill of a button, all of it and not only its text: `--accent-soft` with 10% of `--text`. So do the options of a dropdown and of the admin menu. A line that opens nothing does not change. An icon button gets `--accent-soft`, also a checkbox in a line, but not the handle of a list. An input and a dropdown do not change. The "x" of a search only changes to `--text`, from `--muted`.
- A swiped line keeps the color of the card. The delete button behind it has no fill, and when releasing the line would ask, it gets `--accent` with `--on-accent`.
- In a bar, what is done is `--accent`, and what is planned continues it in `--planned`. The rest is `--bg`, because it is in a card. The marks are `--muted` with 25% of `--surface`.
- What cannot be used while something loads has half of its opacity.
- A disabled input or dropdown has no fill, and its text is `--muted`.
- A checkbox has no fill. Its icon is `--accent` when it is on, and `--muted` when it is off.
- A disabled button has no fill, because a gray one would look like the main button.
- The colors under the pointer go inside `@media (hover: hover)`, because on a phone a button would keep them after a tap.
