# Status

- **Project:** the template itself, in the folder `web-page-project-template`
- **Set up:** not needed here
- **Deployed:** only its catalog, which the owner [updates by hand](../docs/technical/deployment.md#the-catalog-of-the-template). The application of the template is never deployed
- **Now:** nothing

**This is only the template in that folder, or in a worktree of it.** In any other one, it is a new project that is not set up yet, and nothing in `project/` is about it. Its first step is [`docs/technical/set-up.md`](../docs/technical/set-up.md).

## Finished

One line for each finished change, the newest first, with what a project has to change in its own files to use it. Git has the details.

- Dec 31, 2026: the Main menu opens below its button and is as large as its texts need, instead of a Side bar. The names of its pages are bold, and the open one has a fill. The Date picker is with the Date field, also for a Section. **A project has to change** nothing, unless it calls `createSideBar()` or `showCurrentPage()`, which are now in `createMainMenu()`.
- Dec 31, 2026: Load more for a long List, how to choose a period, and guidelines for charts. What is disabled is seen, two parts of a page have 16 px between them, a limit with decimals has the right message, and a slow page does not move another one. The catalog opens a component at its name. The tests find a color that does not exist and what needs HTTPS, also in what was already committed. **A project has to change** any margin of its own between two parts, and can use `createLoadMore()` in its long lists.
- Dec 31, 2026: what the catalog can do is always made with it, and ["A new component"](../docs/styles/components.md#a-new-component) says when a project can have one of its own, and what it has to respect. The tests accept its elements and colors once `spec.md` has them. **A project has to change** nothing.
- Dec 31, 2026: while a Dialog or the Side bar is open, what Safari paints behind the clock and its own bar should be as dark as the page. The Side bar is wider, with the pages more to the right than the Main title, and the Main menu does not change while it is open. The icon of the catalog is seen in a dark tab. **A project has to change** nothing, unless the `fill` of its `favicon.svg` is dark: then it is `#857b72`.
- Dec 30, 2026: the Title is always at the top, and the Title bar comes back after scrolling up. The home icon is in the Side bar, where the open page is only bold. The page behind a dialog should not scroll any more on an iPhone. A Search bar can have a List with several Sections. There is less space above a Section, the `swap` icon is another one, and a Card has no icon any more. **A project has to change** nothing, unless it uses the `info` icon or a Card with one.
- Dec 30, 2026: a List replaces the Action list, the Sortable action list and the Table, with every variant of them, and its items can be grouped or not. A Card can have an icon, a Dialog can have Sections, and has less space at its sides. The Side bar has the icon of the page, and should not be cut any more by the bar of Safari. The Goal bar, the Warning mark, the Favorite mark, and the button next to the Tabs are gone. **A project has to change** its lists, and the names in the same list of [`pending.md`](./pending.md#the-names-that-changed).
- Dec 29, 2026: a Side bar to go from one page to another, a Title in each page, and Tabs only for the parts of a page. Cards, menus of actions, a Cyclable selection, and Dialogs with the same space on every side. A swipe does much less work on each move, because it was slow on a phone. **A project has to change** `app.js`, where `tabs` and `admin` are now `pages`, and the names in the same list of [`pending.md`](./pending.md#the-names-that-changed).
- Dec 29, 2026: every component has a name, a catalog shows them at `http://homeserver/catalog/`, and a test checks the styles, also before an agent finishes. A page on a computer has the size of a phone. **A project has to change** the functions and classes with another name, which [`pending.md`](./pending.md#1-connect-the-projects-that-were-made-before) lists, and remove "Styles" from its `app.js`.
- Dec 29, 2026: every file belongs to the template or to the project. A project starts as a clone, gets what is new with `/update-from-template`, and has its status, what it does and what is pending in `project/`.
- Dec 29, 2026: the documents are in `docs/`, for the owner, for everybody and for who builds. More components, and the page "Styles", which shows them.
