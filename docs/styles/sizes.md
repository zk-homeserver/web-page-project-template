# Sizes

The sizes and spacings of the [components](./components.md). They are the same in every project, so all the pages look like one. **Use them for everything, also for what is new.** Do not choose another value because it looks better in one page: change it in the template, which changes it in all of the projects, or nowhere. For something that is not here, use the values of what is most similar.

Only use another size when this one is not possible, such as when a text does not fit at 375 px. Then change only that value, in the `app/static/style.css` of the project, and write it in the decisions of its `project/spec.md`, with the reason.

| Part | Size |
| ---- | ---- |
| Page | At most 720 px wide, with 16 px at its sides and 48 px at its end |
| Title row | 76 px: 44 px, with 20 px above and 12 px below. 16 px between what is in it. The title has 22 px, the icon of the admin button 24 px, and the home icon 28 px |
| Tabs row | 44 px, with 16 px below. 4 px between the tabs, and 12 px at each side of their text |
| Name of an admin page, in the place of the tabs | The same 44 px, with 16 px below. The name has 20 px, with 16 px between it and the button |
| Heading (`h2`) | 20 px, with 32 px above, also below the tabs, and 12 px below |
| Heading with a button | 44 px, with 24 px above and 4 px below, so its text is where the one of an `h2` is. The button is 4 px from the right with an `h2`, and at the edge with an `h3`, which has 16 px. In a dialog, nothing above and below, because the form has its 14 px |
| Heading (`h3`) without a button, such as the one of one line entries | 16 px, weight 600, with 32 px above and 12 px below, or nothing above if it is the first thing below the name of an admin page. In a dialog, 10 px above and 8 px below |
| Row of the day | 44 px, with 16 px below. 8 px between its parts, and 16 px between it and the main button of the page, if there is one |
| Smaller heading (`h3`) | 14 px, with 20 px above and 6 px below |
| Text | 16 px, and 14 px for notes and labels |
| Controls | 44 px high, with 12 px at each side of their text. An icon has 24 px, in a button of 44 × 44 px |
| Icon buttons in a row | 16 px between them, so it is hard to tap the wrong one |
| Filters, or what is above a list | 16 px below |
| Form | 14 px between the fields, also side by side, and 4 px between a label and its field |
| Text with several lines | 10 px above and below, and 12 px at the sides |
| Group of fields that opens | Its name has 14 px, with 12 px above and below. Its fields are in 2 columns |
| Card | 8 px between cards. Its text has 14 px above and below, and 16 px at the sides |
| Row of a list, with buttons | At least 56 px high, with 4 px above and below. 16 px at the left, or 4 px with a handle or a checkbox, 8 px at the right, and 8 px between its parts |
| Line of a table | At least 44 px high, with 8 px above and below, 16 px at the sides, and 12 px between the title and the value, which takes at most half. The title has 16 px, and the note 14 px. A checkbox is 4 px from the left, with 4 px to the text. Between the lines, 1 px of `--border`. The card has no space of its own |
| Delete button behind a line | 56 px wide, with its icon 16 px from the right. The swipe asks from half of the line, and then the button is as wide as what is uncovered |
| One line entries | 4 px between them, and 8 px between the text, the number and the unit. The text is 16 px to the right of its heading. One with information is as high as its text, and one with an input has 36 px |
| Input in a one line entry | 36 px high, with 8 px at each side and text of 16 px. **A number has room for 5 digits**, plus its sides: `width: 5ch` with `box-sizing: content-box`, which is 59 px |
| Dropdown in a one line entry | 36 px high. From 64 to 184 px wide as a unit, and half of the row without a number |
| Unit after a number | 14 px, in `--muted`, 8 px from it |
| List of a dropdown, and the admin menu | 4 px from the button. No space around the options, which have 10 px above and below, and 12 px at the sides. The list is at least as wide as its button, and 8 px from the edges of the screen. The menu ends 8 px to the right of its button |
| "x" of a search | An icon of 20 px, in a button of 44 px inside of the input |
| Buttons that stay on | 8 px between them, and 4 px for the 7 days, and for options where only one can be on |
| Heart of a favorite | 16 px |
| Exclamation | As tall as its text (`1em`), and 0.125em below its base line, where the drawing ends |
| Bar | 8 px high, with 6 px above and below. It goes from 0 to 130% of the goal. The two marks are 2 px wide, and 2 px longer than the bar at each end |
| Note below a list | 8 px above |
| What is below a list, such as "Load more" | 16 px above |
| Buttons at the bottom of a page or dialog | 8 px above and 12 px below, with 4 px more between them and the content |
| Dialog | At most 560 px wide, 8 px from the edges of the screen, with 16 px at its sides. Its title has 18 px |
| Round corners | 12 px for all: controls, cards, dialogs and menus. Only a bar is different, with half of its height |
| Outline of the focus | 2 px of `--accent`. It touches an input, a date and a dropdown (`outline-offset: -1px`), and is 2 px from the rest. In the lines of a table and in the admin menu it is inside (`-2px`), or else it is cut |
