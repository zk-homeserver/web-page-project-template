# Sizes

The sizes and spacings of the [components](./components.md). They are the same in every project, so all the pages look like one. **Use them for everything, also for what is new.** Do not choose another value because it looks better in one page: change it in the template, which changes it in all of the projects, or nowhere. For something that is not here, use the values of what is most similar.

Only use another size when this one is not possible, such as when a text does not fit at 375 px. Then change only that value, in the `app/static/style.css` of the project, and write it in the decisions of its `project/spec.md`, with the reason. **The tests refuse a size that is in neither**, so write it there as the number and "px", with a space between them. They also refuse a change in a component, unless its class is there, as `` `.card` ``.

## Text

| Text | Size |
| ---- | ---- |
| Main title | 22 px, bold |
| Title | 20 px, bold |
| Section, and the title of a Dialog | 18 px, bold |
| Text, also in a control | 16 px. The title of an item of a List is bold when the items are apart |
| Note, label, unit, and the name of a Field group | 14 px |
| Value of a Card | 24 px, with a weight of 600. It is the only one |

## Parts

| Part | Size |
| ---- | ---- |
| Page | At most 440 px wide, like the largest iPhone, with 16 px at its sides and 48 px at its end |
| Title bar | 76 px: 44 px, with 20 px above and 12 px below. 16 px between what is in it. The icon of the Main menu has 24 px, and the home icon 28 px, and both end where the content does. While it is out of the screen, its last 8 px, which are empty, stay above the Title |
| Main menu | As large as its texts need, from 200 to 320 px wide, and with 16 px at least at the sides of the screen. 4 px below its button, and it ends where the icon of the button does. Its Main title is as large as the one of the page, with the home icon, of 28 px, at its right, and takes 66 px, which stay in place when the pages scroll. Each page is at least 44 px high, with 8 px above and below its text, and 4 px to the next one. What is in it is 22 px from its four sides, and the fill of a page is 8 px from the left and the right ones |
| Title | 44 px, with 8 px below, and 16 px between the text and the main button. While the rest scrolls, 4 px of the ones below stay with it, so what stays at the top takes 56 px |
| Tabs | 44 px, with 16 px below. 4 px between the tabs, and 12 px at each side of their text. The line below the open one is 2 px high, and as wide as its box |
| Section | 44 px, with 16 px above and 4 px below, also in a form, or nothing above if it is the first thing below the Title, the Tabs, a Search bar or the title of a Dialog. Its button is 4 px from the right |
| Page message | 24 px above and below, and 16 px at the sides and between its text and its button |
| Problem message | 12 px above and below |
| Controls | 44 px high, with 12 px at each side of their text. An icon has 24 px, in a button of 44 × 44 px |
| Icon buttons in a row | 16 px between them, so it is hard to tap the wrong one |
| Search bar, or what is above a list | 16 px below, and 8 px between its parts. Its button is 4 px from the right, like the one of a Section |
| Form | 14 px between the fields, also side by side, and 4 px between a label and its field |
| Long text to type | 10 px above and below, and 12 px at the sides |
| Field group | 10 px above and below its name, and 4 px between its arrow and its text |
| Between two parts, without a Section | 16 px, such as between Cards and a List. What a page or a Dialog has directly inside gets it by itself, also a component of the project. What has a space of its own in this table keeps it |
| Card | Always as wide as one of two in a row, with 8 px between them, also with the ones below. The text has 14 px above and below, and 16 px at the sides |
| Item of a List | At least 56 px high, with 8 px between them. Its text has 7 px above and below, and 16 px at the sides |
| Item of a grouped List | At least 44 px high. Its text has 8 px above and below, and 16 px at the sides. Between the items, 1 px of `--border`. The surface has no space of its own |
| Parts of an item, also of a grouped one | 12 px between the title and the value, which takes at most half. A handle or a Checkbox is 4 px from the left, with 4 px to the text, and nothing between both. The button of its menu is 4 px from the right, like the one of a Section |
| Delete button of an item | 56 px wide, behind the item, at the right. The swipe asks from a third of the item, and 12 px of the item are always seen |
| Unit after a number | 8 px from it |
| List of a Dropdown, and the menu of an item | 4 px from the button, at least as wide as it, and 8 px from the edges of the screen. No space around what they have. An option has 10 px above and below, and 12 px at the sides, and an action is a button of 44 × 44 px. Around both, a shadow of 10 px, 2 px lower |
| "x" of a Search bar | An icon of 20 px, in a button of 44 px inside of the input |
| Cycle button | As wide as its widest option, or as its Field |
| Date picker | 44 px, with 16 px below. 8 px between its parts, and 22 px empty at each side, which is half of a button |
| Week planner | 4 px between the days |
| Note below a list | 8 px above |
| Load more | 16 px above, and in the center |
| [Chart](./components.md#charts) | 240 px high, with the space of a Card around it. A line is 2 px, or 1 px if each value has less than 2 px. A point is 10 px, with 2 px of `--surface` around it, and the one that is touched 12 px. The box with its value has 6 px above and below, and 12 px at the sides |
| Tool bar | 8 px above and 12 px below, with 4 px more between it and the content, so it takes 68 px. In a Dialog, 16 px below, so 72 px |
| Dialog | 12 px from the edges of the screen, and always as wide as that leaves, which is 416 px at most. **Everything is 16 px from its four sides**: the title, the fields, the buttons of the Tool bar, and the icon of the "X", whose button ends 6 px from them. Its title has 9 px above and below, to be level with the "X", so both take 58 px |
| Round corners | 12 px for all: controls, cards, the items of a List, dialogs and menus |
| Outline of the focus | 2 px of `--accent`. It touches an input, a Date field and a Dropdown (`outline-offset: -1px`), and is 2 px from the rest. In the items of a List, in its menu, in the Tabs and in the Main menu it is inside (`-2px`), or else it is cut |
