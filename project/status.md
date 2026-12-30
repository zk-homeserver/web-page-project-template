# Status

- **Project:** the template itself, in the folder `web-page-project-template`
- **Set up:** not needed here
- **Deployed:** only its catalog, which the owner [updates by hand](../docs/technical/deployment.md#the-catalog-of-the-template). The application of the template is never deployed
- **Now:** nothing

**This is only the template in that folder, or in a worktree of it.** In any other one, it is a new project that is not set up yet, and nothing in `project/` is about it. Its first step is [`docs/technical/set-up.md`](../docs/technical/set-up.md).

## Finished

One line for each finished change, the newest first, with what a project has to change in its own files to use it. Git has the details.

- Dec 29, 2026: a Side bar to go from one page to another, a Title in each page, and Tabs only for the parts of a page. Cards, menus of actions, a Cyclable selection, and Dialogs with the same space on every side. A swipe does much less work on each move, because it was slow on a phone. **A project has to change** `app.js`, where `tabs` and `admin` are now `pages`, and the names in the same list of [`pending.md`](./pending.md#the-names-that-changed).
- Dec 29, 2026: every component has a name, a catalog shows them at `http://homeserver/template/`, and a test checks the styles, also before an agent finishes. A page on a computer has the size of a phone. **A project has to change** the functions and classes with another name, which [`pending.md`](./pending.md#1-connect-the-projects-that-were-made-before) lists, and remove "Styles" from its `app.js`.
- Dec 29, 2026: every file belongs to the template or to the project. A project starts as a clone, gets what is new with `/update-from-template`, and has its status, what it does and what is pending in `project/`.
- Dec 29, 2026: the documents are in `docs/`, for the owner, for everybody and for who builds. More components, and the page "Styles", which shows them.
