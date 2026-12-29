# Pending

What is left to do, change or decide in this project. The owner and the agents both write here.

**Nothing here is started until the owner asks for it.**

- **Ideas** are short notes, written at any moment, also while an agent is working on something else. One line is enough, and it does not have to be well thought.
- **Explained** is for an idea that was already discussed. It has to be clear for somebody who was not in that conversation: what is wanted and why, how it is now, what is decided, what is not, and how to know that it is done.
- What is finished is deleted from here. Git keeps the old text.
- An agent reads this file again just before it changes it, because the owner can be writing in it, and changes only the part that it needs.

## Ideas

- (Write here.)
- Review `.claude/agents` and `.claude/skills`.
- Review the changes from last prompt.

## Explained

### 1. Named components, with a catalog and enforced styles

Written on Dec 28, 2026, and corrected on Dec 29. The owner agreed with the approach. **Only the folder for the shared components is done.** The next thing to do is step 1.

#### What the owner wants

1. **Enforced styles.** When an agent makes a new page from this template, the styles are checked by something, where possible, and not only written in a document.
2. **A name for each component**, so that the owner can describe a page with exact words, such as "a Table with checkboxes, and a Goal bar above it", and the agent knows which part it is.
3. **A catalog that can be opened at any time**, hosted on the server, with every component working. It is for looking at them and trying them while thinking about what a new page needs.
4. **To review the components that exist.** Some stay, others change or are removed. Each one that stays has as many scenarios as possible in the catalog.
5. **Nothing about other projects** in the template, its styles or the catalog. All of it is general, with names of its own.
6. **The look on a phone first**, an iPhone above all. Maybe the page on a computer should look like the one on a phone. This one has low priority.

#### How it is now

- The page "Styles" (`#styles`, in `app/static/shared/styles.js`) shows most of the components with made-up data. It uses the same functions and the same `style.css` as the rest of the template, so what it shows is what a new project gets.
- [`components.md`](../docs/styles/components.md) describes each component, but its names are the ones that the documents already had. The owner has not chosen them.
- **It does not show everything.** The title row, the tabs, the admin menu and the buttons at the bottom of a page are not in it. Neither are the states of a page: loading, without data, and with an error. The dialog is only seen after a tap on a line of the first table.
- **Tiles are not a shared component.** `overview.js` and `styles.js` each have their own `tile()`, and [`sizes.md`](../docs/styles/sizes.md) does not have their sizes. On the other hand, `sizes.md` mentions "Load more", which no component makes.
- **Almost nothing is enforced.** `tests/shared/test_page.py` only checks the URLs, the imports and the icons.
- **The examples in `styles.js` are all about food**: meals, calories, brands. The documents do not have this any more.

#### What is decided

- The names come first, because the catalog, the rules and the checks all depend on them.
- Each name is the same in the catalog, the documents, the function in JavaScript and the class in CSS.
- The food examples are replaced with neutral ones.
- The references to `../nginx` and `../postgres` stay in `CLAUDE.md` and the technical documents, because the agents need them to deploy. They do not go in the styles or the catalog.
- **The shared components have a folder of their own**, `app/static/shared/`, which a project uses but does not change. It gets the new ones with an update, as [`workflow.md`](../docs/workflow.md#updates-from-the-template) says. This is done.
- **A new name breaks the pages that use the old one.** So its line in "Finished" of `status.md` has both names, and the update of each project changes its pages.

#### Steps

1. **Names and review.** An agent makes a list of every component, with a proposed name, its variants, what it is for, and the scenarios that are missing. The owner marks each one: keep, change or remove. Some first proposals, not decided:

    | Proposed name | Name in `components.md` | On the page "Styles" |
    | ------------- | ----------------------- | -------------------- |
    | Day picker    | Row of the day          | "Row of the day" |
    | Table         | Table, with the variants to read, with a checkbox, and with a swipe to delete | "Search and table", "Table to read" |
    | Value list    | One line entries        | "Macronutrients" |
    | Input list    | One line entries with inputs | "Nutrition facts" |
    | Goal bar      | Bar with a goal         | "Bar with a goal" |

2. **Clean up the components.** Do what the owner marked, use the new names everywhere, make the tiles a shared component, and replace the food examples.
3. **Build the catalog.** Each component has its name, when to use it, and its scenarios working: normal, empty, with a long text, with large numbers, disabled, with an error, while it loads, and any other that it can have. Each one is reviewed at the width of an iPhone first.
4. **Host the catalog** on the server.
5. **Enforce the rules**, in two ways:
    - **Tests** in `tests/shared/`, which every project gets, for what can be checked by reading the code: colors that are not the ones in `style.css`, sizes that are not in `sizes.md`, a `<select>`, `innerHTML`, a button or an input made by hand instead of with its function, and a component that is not in the catalog.
    - **The `checker` agent**, for what needs judgment, such as whether a table was the right component for that data.
6. **The look on a computer.** The page is already one column, of at most 720 px. With about 430 px it would look almost like on a phone. This can be left for the end.

#### To decide

- **The names**, and what is kept, changed or removed (step 1).
- **Where the catalog is hosted.** The application cannot start without its database, and `deploy.yaml` never deploys the template. The catalog itself needs neither the API nor the database, so the recommendation is to host it as static files, served by the nginx that already runs on the server. How the files get there is not decided.
- **Whether an agent has to be made to read the documents of the styles.** `CLAUDE.md` says when to read each one, but it is only an instruction. Claude Code can also load a rule by itself when a file of a folder is used, with a file in `.claude/rules/` that has `paths`.

#### It is done when

- The catalog opens on the iPhone from the server, and has every component with its name and its scenarios.
- Each component has one name, the same in the catalog, the documents and the code.
- The tests fail if a page uses a color or a size of its own, or a control made by hand.
- Nothing in the template, the styles or the catalog is about another project, apart from the technical documents.

### 2. Connect the projects that were made before

Written on Dec 29, 2026. The owner agreed with the approach. **No project was changed yet.** Steps 1 to 3 were only tried with a made-up project, and after them an update brought just what was new.

#### What the owner wants

That the projects that already exist can also get what is new in the template with `/update-from-template`, and are organized in the same way, with `project/` and the folders called `shared`.

#### How it is now

- They were made by copying the folder of the template, so they have no history in common with it, and Git cannot merge what is new.
- They have an older structure: `SETUP.md` and `TEAM.md` next to `CLAUDE.md`, no `docs/`, and their own copy of the shared modules in `app/static/`, with changes. None says from which commit of the template it was made.
- **Some of their documents mention what the template does not have any more:** its `TEMPLATE.md`, and the placeholders in "Names" of its `CLAUDE.md`. They were only for a new project, so nothing fails, but those sentences are wrong.
- They are deployed and have real data, so nothing in their tables can be lost.

#### What is decided

- **It is done once for each project.** After that, the project gets updates like a new one.
- **After the components have their final names**, which is step 2 of [the first point](#1-named-components-with-a-catalog-and-enforced-styles), or else each project changes twice.

#### Steps

They are a recommendation. One project at a time, in a branch, and the smallest one first:

1. Add the template as a remote, as `new-project.md` and `set-up.md` would leave it: `git remote add template https://github.com/zk-homeserver/web-page-project-template.git`, without a push to it.
2. Record that the project has the template, without changing any file: `git merge --allow-unrelated-histories -s ours template/main`. From here, Git only brings what is newer.
3. Bring the files of the template as they are. Then delete the old ones that it does not have any more, and write the name in `compose.yaml` and `.env.sample`, and the dependencies of the project in `pyproject.toml`:

    ```powershell
    git checkout template/main -- '*/shared/*'
    git checkout template/main -- . ':!project' ':!README.md' ':!app' ':!tests'
    ```

4. Change its own modules to use the ones in `shared/`, and compare the page with the deployed one, screen by screen. Something that the project has and the template does not is either proposed for the template, or moved to a file of the project. The tables and the API stay as they are.
5. Write `project/`, from its old documents.
6. Merge with "Create a merge commit", and check the deployed page.

#### To decide

- Whether each project uses `startPages()`, or keeps opening its pages in its own way, which is also possible.
- What to do with a page that looks different because of a newer component: accept it, or change the component in the template.

#### It is done when

- In each project, `/update-from-template` brings a change of the template without conflicts in its pages.
- The comparison with the template, in the final checks of `check-page`, shows only what is expected.
