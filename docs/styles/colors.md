# Colors

The Ash palette: warm, muted grays, with no pure white or black. The colors are defined at the top of `app/static/shared/style.css`, and **they are where every project starts**. A new one of the template is defined there for both modes, with `light-dark()`, and is added here and in the catalog, which shows all of them.

**A project can have colors of its own**, when these do not show well what it has to, such as the lines of a chart or the kinds of an entry. Each one is defined once in its `app/static/style.css`, with a name and for both modes, such as `--series-1: light-dark(#257de0, #6aa9f0)`, and is used with that name. A color written anywhere else would be wrong in one of the modes, so [the tests refuse it](../technical/testing.md#what-is-checked-about-the-styles). To give another value to one of the colors below, which changes all the page, the decisions of its `project/spec.md` also have to name it.

What is below is how the template uses them.

| Color | Use for |
| ----- | ------- |
| `--bg`, `--surface`, `--raised` | Layers, in this order: the page and Dialogs, then Cards and Lists, then inputs, Dropdowns and menus |
| `--border` | Thin lines that help to follow the values, such as the ones between the items of a grouped List |
| `--text`, `--muted` | Normal text, and less important text: captions, hints, dates |
| `--accent`, `--accent-hover` | The main button, what is checked or on, a swipe that is about to delete, and focus rings |
| `--on-accent` | All text and icons on a fill of `--accent` or `--accent-hover` |
| `--accent-soft` | Normal buttons, what is under the pointer, and the button that opened a menu. Text on it is `--text` |
| `--accent-text` | Links, always underlined |
| `--problem` | Only errors. A value outside of its limits is not one, and neither is the button to delete, which has the color of any other |
| `--shadow` | Around the list of a Dropdown and the menu of an item, while they are open |
| `--backdrop` | Over the page, behind a Dialog or the Main menu |
| `--dimmed` | How `--bg` looks behind `--backdrop`. Only for what Safari paints behind the clock and its own bar while a Dialog or the Main menu is open |

- Inputs, cards, buttons and dialogs stand out by their fill, and what opens next to a control also by a shadow. The Main menu is a dialog, so it has none. An outline only marks what has the focus, and the item that is being dragged.
- One `--accent` button per section. The others have an `--accent-soft` fill, which is how `button` looks by default. Icon buttons have no fill, except the main one, in the Title, and the one to save, which are `--accent`. The "+" of a Section or of a Search bar has no fill.
- The tabs have no fill. The open one is bold and `--text`, with a line of the same color, and the others are `--muted`.
- While the menu of an item is open, its button has `--accent-soft`, like under the pointer. The one of the Main menu does not change.
- In the Main menu, the pages are `--text` and bold, with their note in `--muted`. The open one has a fill of `--accent-soft`, and its note is also `--text`.
- In a Dropdown, the options are `--muted`. The chosen one has a fill of `--accent`, with `--on-accent` and bold, and `--accent-hover` under the pointer. What is on in a Week planner or a Toggle button is the same. What is off has `--raised`, or no fill in a Toggle button.
- **Under the pointer**, an item of a List that opens something gets the fill of a button, all of it and not only its text: `--accent-soft` with 10% of `--text`. So do the options of a Dropdown and the pages of the Main menu. An item that opens nothing does not change. An icon button gets `--accent-soft`, but not a handle or a Checkbox, which never change, not even while they are tapped. An input, a Dropdown and a Cycle button do not change either. The "x" of a Search bar only changes to `--text`, from `--muted`.
- **While it is tapped on a phone**, an item of a List that opens something, or a page of the Main menu, has the same color as under the pointer, and not the box of the browser.
- What a swipe uncovers has no fill: behind an item that is apart is the page, and behind a grouped one the surface of the List. When releasing the item would ask, it gets `--accent`, and the delete button `--on-accent`.
- The buttons and the handle of an item are `--muted`.
- What cannot be used while something loads or is saved has half of its opacity.
- A disabled input, Date field, Dropdown or Cycle button has no fill, and its text is `--muted`.
- A Checkbox has no fill. Its icon is `--accent` when it is on, and `--muted` when it is off.
- A disabled button has no fill, because a gray one would look like the main button. An icon button, a Checkbox, a Toggle button or a Week planner has half of its opacity, and what is on in it is still seen.
- The colors under the pointer go inside `@media (hover: hover)`, because on a phone a button would keep them after a tap.
