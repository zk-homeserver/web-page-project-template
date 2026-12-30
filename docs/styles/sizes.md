# Sizes

The sizes and spacings of the [components](./components.md). They are the same in every project, so all the pages look like one. **Use them for everything, also for what is new.** Do not choose another value because it looks better in one page: change it in the template, which changes it in all of the projects, or nowhere. For something that is not here, use the values of what is most similar.

Only use another size when this one is not possible, such as when a text does not fit at 375 px. Then change only that value, in the `app/static/style.css` of the project, and write it in the decisions of its `project/spec.md`, with the reason. **The tests refuse a size that is in neither**, so write it there as `30 px`. They also refuse a change in a component, unless its class is there, as `` `.tile` ``.

## Text

| Text | Size |
| ---- | ---- |
| Title of the page | 22 px, bold |
| Heading, and the name of an admin page | 20 px, bold. An `h3` has 16 px and a weight of 600 |
| Title of a Dialog | 18 px, bold |
| Text, also in a control | 16 px |
| Note, label, unit, Group heading, and the name of a Field group | 14 px |
| Value of a Tile | 24 px, with a weight of 600. It is the only one |

## Parts

| Part | Size |
| ---- | ---- |
| Page | At most 440 px wide, like the largest iPhone, with 16 px at its sides and 48 px at its end |
| Title bar | 76 px: 44 px, with 20 px above and 12 px below. 16 px between what is in it. The icon of the admin button has 24 px, and the home icon 28 px |
| Tabs | 44 px, with 16 px below. 4 px between the tabs, and 12 px at each side of their text |
| Name of an admin page, in the place of the Tabs | The same 44 px, with 16 px below, and 16 px between the name and the button |
| Heading (`h2`) | 32 px above, also below the Tabs, and 12 px below |
| Heading with a button | 44 px, with 24 px above and 4 px below, so its text is where the one of an `h2` is. The button is 4 px from the right with an `h2`, and at the edge with an `h3`. In a Dialog, nothing above and below, because the form has its 14 px |
| Heading (`h3`) without a button, such as the one of a Value list | 32 px above and 12 px below, or nothing above if it is the first thing below the name of an admin page. In a Dialog, 10 px above and 8 px below |
| Day picker | 44 px, with 16 px below. 8 px between its parts, and 16 px between it and the main button of the page, if there is one |
| Group heading | 20 px above and 6 px below |
| Page message | 24 px above and below, and 16 px at the sides and between its text and its button |
| Problem message | 12 px above and below |
| Controls | 44 px high, with 12 px at each side of their text. An icon has 24 px, in a button of 44 × 44 px |
| Icon buttons in a row | 16 px between them, so it is hard to tap the wrong one |
| Search, or what is above a list | 16 px below, and 8 px between its parts |
| Form | 14 px between the fields, also side by side, and 4 px between a label and its field |
| Long text to type | 10 px above and below, and 12 px at the sides |
| Field group | 12 px above and below its name |
| Card, and a Tile | 8 px between them. The text has 14 px above and below, and 16 px at the sides |
| Tiles | At least 130 px wide each, so there are two in a row on a phone |
| Item of an Action list or a Sortable list | At least 56 px high, with 4 px above and below. 16 px at the left, or 4 px with a handle or a Checkbox, 8 px at the right, and 8 px between its parts |
| Line of a Table | At least 44 px high, with 8 px above and below, 16 px at the sides, and 12 px between the title and the value, which takes at most half. A Checkbox is 4 px from the left, with 4 px to the text. Between the lines, 1 px of `--border`. The card has no space of its own |
| Delete button behind a line | 56 px wide, with its icon 16 px from the right. The swipe asks from half of the line, and then the button is as wide as what is uncovered |
| Value list and Input list | 4 px between them, and 8 px between the text, the number and the unit. The text is 16 px to the right of its heading. One with information is as high as its text, and one with an input has 36 px |
| Input in an Input list | 36 px high, with 8 px at each side. **A number has room for 5 digits**, plus its sides: `width: 5ch` with `box-sizing: content-box`, which is 59 px |
| Dropdown in an Input list | 36 px high. From 64 to 184 px wide as a unit, and half of the row without a number |
| Unit after a number | 8 px from it |
| List of a Dropdown, and the Admin menu | 4 px from the button. No space around the options, which have 10 px above and below, and 12 px at the sides. The list is at least as wide as its button, and 8 px from the edges of the screen. The menu is at least 160 px wide, and ends 8 px to the right of its button. Around both, a shadow of 10 px, 2 px lower |
| "x" of a Search | An icon of 20 px, in a button of 44 px inside of the input |
| Multiple choice | 8 px between its buttons, and 4 px with the days of the week |
| Single choice | 4 px between its options, with 4 px above and below their text, and 8 px at its sides |
| Favorite mark | 16 px |
| Warning mark | As tall as its text (`1em`), and 0.125em below its base line, where the drawing ends |
| Goal bar | 8 px high, with 6 px above and below, and 14 px to the next one. It goes from 0 to 130% of the goal. The two marks are 2 px wide, and 2 px longer than the bar at each end |
| Note below a list | 8 px above |
| Bottom bar | 8 px above and 12 px below, with 4 px more between it and the content, so it takes 68 px |
| Dialog | At most 424 px wide, 8 px from the edges of the screen, with 16 px at its sides. Its title has 9 px above and below, to be level with the "X" |
| Round corners | 12 px for all: controls, cards, dialogs and menus. Only a Goal bar is different, with half of its height |
| Outline of the focus | 2 px of `--accent`. It touches an input, a Date field and a Dropdown (`outline-offset: -1px`), and is 2 px from the rest. In the lines of a Table, in the Tabs and in the Admin menu it is inside (`-2px`), or else it is cut |
