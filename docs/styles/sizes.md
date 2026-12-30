# Sizes

The sizes and spacings of the [components](./components.md). They are the same in every project, so all the pages look like one. **Use them for everything, also for what is new.** Do not choose another value because it looks better in one page: change it in the template, which changes it in all of the projects, or nowhere. For something that is not here, use the values of what is most similar.

Only use another size when this one is not possible, such as when a text does not fit at 375 px. Then change only that value, in the `app/static/style.css` of the project, and write it in the decisions of its `project/spec.md`, with the reason. **The tests refuse a size that is in neither**, so write it there as `30 px`. They also refuse a change in a component, unless its class is there, as `` `.card` ``.

## Text

| Text | Size |
| ---- | ---- |
| Main title | 22 px, bold |
| Title | 20 px, bold |
| Section, and the title of a Dialog | 18 px, bold |
| Text, also in a control | 16 px |
| Note, label, unit, and the name of a Field group | 14 px |
| Value of a Card | 24 px, with a weight of 600. It is the only one |

## Parts

| Part | Size |
| ---- | ---- |
| Page | At most 440 px wide, like the largest iPhone, with 16 px at its sides and 48 px at its end |
| Title bar | 76 px: 44 px, with 20 px above and 12 px below. 16 px between what is in it. The icon of the Main menu has 24 px, and the home icon 28 px |
| Side bar | 280 px wide, and as high as the screen. Its Main title takes 76 px and is where the one of the page is. Everything in it is 12 px from its sides, and the text 24 px. Each page has 10 px above and below, and 12 px at the sides, with 4 px between them |
| Title | 44 px, with 8 px below, and 16 px between the text and the main button |
| Tabs | 44 px, with 16 px below. 4 px between the tabs, 12 px at each side of their text, and 16 px to the main button. The line below the open one is 2 px high, and as wide as its box |
| Section | 44 px, with 24 px above and 4 px below, or nothing above if it is the first thing below the Title or the Tabs. Its button is 4 px from the right |
| Date picker | 44 px, with 16 px below. 8 px between its parts, and 22 px empty at each side, which is half of a button |
| Page message | 24 px above and below, and 16 px at the sides and between its text and its button |
| Problem message | 12 px above and below |
| Controls | 44 px high, with 12 px at each side of their text. An icon has 24 px, in a button of 44 × 44 px |
| Icon buttons in a row | 16 px between them, so it is hard to tap the wrong one |
| Search bar, or what is above a list | 16 px below, and 8 px between its parts. Its button is 4 px from the right, like the one of a Section |
| Form | 14 px between the fields, also side by side, and 4 px between a label and its field |
| Long text to type | 10 px above and below, and 12 px at the sides |
| Field group | 10 px above and below its name, and 4 px between its arrow and its text |
| Card | Always as wide as one of two in a row, with 8 px between them, also with the ones below. The text has 14 px above and below, and 16 px at the sides |
| Item of an Action list or a Sortable action list | At least 56 px high, with 8 px to the next one, with 4 px above and below. 16 px at the left, or 4 px with a handle or a Checkbox, 8 px at the right, and 8 px between its parts |
| Line of a Table | At least 44 px high, with 8 px above and below, 16 px at the sides, and 12 px between the title and the value, which takes at most half. A Checkbox is 4 px from the left, with 4 px to the text. Between the lines, 1 px of `--border`. The card has no space of its own |
| Delete button of a line | 56 px wide, at the right of the line, and moves with it. The swipe asks from half of the line |
| Unit after a number | 8 px from it |
| List of a Dropdown, and the menu of an Action list | 4 px from the button, at least as wide as it, and 8 px from the edges of the screen. No space around what they have. An option has 10 px above and below, and 12 px at the sides, and an action is a button of 44 × 44 px. Around both, a shadow of 10 px, 2 px lower |
| "x" of a Search bar | An icon of 20 px, in a button of 44 px inside of the input |
| Cyclable selection | As wide as its widest option, or as its Field |
| Choose weekday | 4 px between the days |
| Favorite mark | 16 px |
| Warning mark | As tall as its text (`1em`), and 0.125em below its base line, where the drawing ends |
| Goal bar | 8 px high, with 6 px above and below. As a line of a Table, it has 14 px above and below, and 16 px at the sides. It goes from 0 to 130% of the goal. The two marks are 2 px wide, and 2 px longer than the bar at each end |
| Note below a list | 8 px above |
| Tool bar | 8 px above and 12 px below, with 4 px more between it and the content, so it takes 68 px. In a Dialog, 24 px below, so 80 px |
| Dialog | 12 px from the edges of the screen, and always as wide as that leaves, which is 416 px at most. **Everything is 24 px from its four sides**: the title, the fields, the buttons of the Tool bar, and the icon of the "X", whose button ends 14 px from them. Its title has 9 px above and below, to be level with the "X", so both take 70 px |
| Round corners | 12 px for all: controls, cards, dialogs and menus. Only a Goal bar is different, with half of its height |
| Outline of the focus | 2 px of `--accent`. It touches an input, a Date field and a Dropdown (`outline-offset: -1px`), and is 2 px from the rest. In the lines of a Table, in the Tabs, in the Side bar and in the menu of an Action list it is inside (`-2px`), or else it is cut |
