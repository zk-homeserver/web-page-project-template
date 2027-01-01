# Pending

What is left to do, change or decide in this project. The owner and the agents both write here.

**Nothing here is started until the owner asks for it.**

- **Ideas** are short notes, written at any moment, also while an agent is working on something else. One line is enough, and it does not have to be well thought.
- **Explained** is for an idea that was already discussed. It has to be clear for somebody who was not in that conversation: what is wanted and why, how it is now, what is decided, what is not, and how to know that it is done.
- What is finished is deleted from here. Git keeps the old text.
- An agent reads this file again just before it changes it, because the owner can be writing in it, and changes only the part that it needs.

## Ideas

- (Write here.)

## Explained

### 1. Connect the projects that were made before

Written on Dec 29, 2026. The owner agreed with the approach. The steps were corrected on Dec 31, 2026, after trying the ones of Git with copies of the four projects: they work, and a later update, tried with two of them, brought just what was new. **weight-logging is being connected**, in its branch `chore/connect-template`. The others were not changed yet.

#### What the owner wants

That the projects that already exist can also get what is new in the template with `/update-from-template`, and are organized in the same way, with `project/` and the folders called `shared`.

#### How it is now

- They were made by copying the folder of the template, so they have no history in common with it, and Git cannot merge what is new.
- They have an older structure: `SETUP.md` and `TEAM.md` next to `CLAUDE.md`, no `docs/`, and their own copy of the shared modules in `app/static/`, with changes. None says from which commit of the template it was made.
- **Some of their documents mention what the template does not have any more:** its `TEMPLATE.md`, and the placeholders in "Names" of its `CLAUDE.md`. They were only for a new project, so nothing fails, but those sentences are wrong.
- They are deployed and have real data, so nothing in their tables can be lost.
- **The `.env` of workout-tracker points at the real database.** workout-tracker and money-manager also do not have the skill `test-database` until the files of the template are there. So nothing is run in them without the variables of a temporary database.

#### What is decided

- **It is done once for each project.** After that, the project gets updates like a new one.
- **The components have their names since Dec 29, 2026**, and [the list](#the-names-that-changed) is below. If the owner wants to change one of them, it is before this, or else each project changes twice.
- **Connecting and refining are one change** (Dec 31, 2026). The tests of the styles refuse almost all the code of the old pages, so they are written again anyway. Each project has one branch and one pull request.
- **Refining is only what bothers the owner today, and what the components make easy** (Dec 31, 2026). New features go to the `pending.md` of the project.
- **Every project uses `startPages()`** (Dec 31, 2026). One with only one page has no Main menu.
- **The look of the template is accepted** (Dec 31, 2026). A project keeps a part of its own only as ["A new component"](../docs/styles/components.md#a-new-component) says: if something could not be seen or done without it, or would need more taps every day.
- **The tables and the API stay as they are** (Dec 31, 2026), so that a deployment can be undone without touching the data. What needs new data is another pull request, later.
- **The order** (Dec 31, 2026) is weight-logging, money-manager, workout-tracker and nutrition-journal. workout-tracker is after money-manager because its main page is the least like the template, and a mistake there can lose sets.

#### Steps

One project at a time. The next one starts once the one before was used for a few days, and what was learned from it is corrected here. All of it is in the branch `chore/connect-template` of the project, so it is deployed only once, at the end:

1. **See how it is.** Run its tests and its page with a temporary database and made-up data, and keep a picture of each screen at 375 px wide, in light and dark mode, in `data/`, which Git ignores.
2. **Add the template as a remote**, as `new-project.md` and `set-up.md` would leave it:

    ```powershell
    git remote add template https://github.com/zk-homeserver/web-page-project-template.git
    git remote set-url --push template no-push
    git fetch template
    ```

3. **Record that the project has the template**, without changing any file. From here, Git only brings what is newer:

    ```powershell
    git merge --allow-unrelated-histories -s ours template/main -m "chore: connect with the template"
    ```

4. **Write `project/`**, from its old documents and its code, with what the page does today. It is before the files of the template, because their `CLAUDE.md` includes `status.md`, and `test_styles.py` fails without `spec.md`. The rules of its old `CLAUDE.md` that are only about the project go in `spec.md`.
5. **Bring the files of the template** as they are:

    ```powershell
    git checkout template/main -- '*/shared/*'
    git checkout template/main -- . ':!project' ':!README.md' ':!app' ':!tests'
    ```

    Then delete the old ones that it does not have any more, such as `SETUP.md`, `TEAM.md`, `PLAN.md` and `PROPOSAL.md`, and `tests/test_page.py`, because pytest does not accept two files with that name and the one in `tests/shared/` replaces it. Then write the name in `compose.yaml` and `.env.sample`, and the dependencies of the project in `pyproject.toml`. The old page still works, and only the tests of the styles fail.
6. **Agree on what is refined**, and change `spec.md`. The owner approves it. From here it is like any big change, with its `plan.md`, in a new session in the folder of the project, which has its documents and agents.
7. **Write its modules again with the ones in `shared/`**, one page at a time, and compare each one with its picture. Then delete the old ones, such as `dom.js`, `index.html` and `database.py`.
8. **Merge with "Create a merge commit"**, and check the deployed page.

#### The names that changed

On Dec 29 and 30, 2026. The older projects have the first ones. The catalog shows how each new one looks and works.

| Before | Now |
| ------ | --- |
| `button()`, `iconButton()`, `saveButton()` | `createButton()`, `createIconButton()`, `createSaveButton()` |
| `field()`, `numberInput()`, `nameInput()`, `measure()` | `createField()`, `createNumberInput()`, `createNameInput()`, `createMeasure()` |
| `dateField()`, `dateInput()` | `createDateField()`, `createDateInput()` |
| `createChoices()`, `createToggles()` | `createWeekPlanner()` for the days of the week. For the rest, `createDropdown()` or `createCycleButton()` to choose one, and a `createList()` with a Checkbox in each item to choose several |
| `createGroup()` | `createFieldGroup()` |
| `createEntries()` | A `createList()` to read, and a `createField()` for each input |
| `createRow()`, and `element("ol", "list", …)` | `createList()`, which is in `list.js`, and receives an object for each item. Its buttons are the `actions`, which are now in a menu |
| `createSortableList()` | `createList()` with `onMove` |
| `createLine()`, and `element("div", "lines", …)` | `createList()` with `isGrouped`. A line with a checkbox has no value any more |
| `createSection()`, for a group with its lines | `createSection()`, which is only the name of the group, and `createList()` after it |
| `createHeading()`, or an `h2` or `h3` | `createTitle()` for the name of the page, which `startPages()` makes, and `createSection()` |
| `createSearch()` | `createSearchBar()`, or `createSearchList()` for a List with one |
| `createDayRow()` | `createDatePicker()` |
| `createBar()`, `createWarning()`, `nameWithHeart()` | Nothing. A project that needs them keeps them in its own files, with their styles and icons |
| `problemText()` | `createProblemMessage()` |
| A `tile()` in each page | `createCards()`, with two at most, and `createCard()` |
| `element("div", "card", …)` | A `createList()` with one item |
| A text for a page without data | `createPageMessage()`, or `empty` in `createList()` |
| `icons` in the `build` of `showDialog()` | `toolBar`. The title is now required |
| The class `primary` | `main` |
| The classes `list`, `row`, `lines`, `line`, `entries` | `list` and `item`, also `grouped` for the ones of `lines`, all of them made by `createList()`. `entries` has none |
| The classes `date`, `day`, `check`, `toggles`, `toggle`, `choices` | `date-field`, `date-picker`, `checkbox`, `toggle-button`. `toggles` and `choices` have none, except `week-planner` |
| The classes `heart`, `warning`, `problem` | `problem-message` for the last one. The others have none |
| `icons` for the buttons at the bottom of a page | `createToolBar()` |
| `#bar`, `#tabs`, `#page-title`, `#action`, `#admin`, `#admin-menu`, `#message` | `startPages()` makes all of it: a Title for each page, and a Main menu to go from one to another. The Tabs are now only for the parts of a page |
| The icons `arrow_drop_down` and `dns` | `arrow`, and `menu` |
| The icons `check_box_filled` and `check_box_outline_blank` | `checkbox_toggled`, and `checkbox` |
| The icons `check_box`, `favorite_filled` and `priority_high` | Nothing. A project that uses one keeps it in its own `icons/` |

#### It is done when

- In each project, `/update-from-template` brings a change of the template without conflicts in its pages.
- The comparison with the template, in the final checks of `check-page`, shows only what is expected.
