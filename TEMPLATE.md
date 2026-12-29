# Set up a new copy of the template

These steps are for Claude, and only for a new copy. `docs/guides/new-project.md` says how to make one. `CLAUDE.md` has the guidelines, and says which document to read for each task.

## Git, in a new copy

Until the first deployment there is nothing to protect, so work on `main`, commit without asking, and push nothing. If the folder is not a Git repository yet, start it before changing anything:

```powershell
git init -b main
git add .
git commit -m "chore: start from the template"
```

After the first deployment, `CLAUDE.md` says how to work, in branches.

## 1. Ask

Ask about whatever the request and the sample do not answer, all at once, before writing code:

- **Name:** the three forms in `CLAUDE.md`. Suggest them from the folder's name.
- **Data:** where it comes from, its format and size, how it gets to the database, and if it is also edited in the page.
- **Page:** what the main page shows, which other pages there are, and which of them go in the menu of the admin button.
- **Icons:** the one of the page, and the ones for its buttons that are not in `app/static/icons/`. They are SVG files, in a single color and with a transparent background.
- **Time zone:** only if the data is in UTC or has offsets.

## 2. Rename

Replace the placeholders in every file except this one, including `uv.lock`:

| Placeholder    | Example            |
| -------------- | ------------------ |
| `project-name` | `weather-station`  |
| `project_name` | `weather_station`  |
| `Project Name` | `Weather Station`  |

Then fill in the text between `<` and `>` in `README.md`, `CLAUDE.md` and `docs/project.md`, and `description` in `pyproject.toml`. `uv lock --check` confirms that the names in `pyproject.toml` and `uv.lock` match.

`<commit>`, in `CLAUDE.md`, is what `git -C ../web-page-project-template rev-parse --short main` gives. If the template has changes without a commit, this copy also has them, so tell the user.

In `docs/pending.md`, delete what is below "Ideas" and "Explained", because it is about the template. Keep the two headings and the text above them.

## 3. Replace the example

The example has a table called `entry`, with one value per day, and one called `item`, with a list to put in order. The main page has some tiles, and the items with a checkbox. "Entries" has a list with a form, and the admin menu has "Items", to add, change and order them, and "Styles", which shows every part that the template has and saves nothing. Everything specific to it is marked with `EXAMPLE`, in `app/`, in `tests/` and in `docs/technical/`. Replace it with the real tables, endpoints, sections, tests and made-up test data, and remove the marks. Keep the rest: the title, the tabs, the admin button, the cards and the home icon.

Remove only what would be in the page without being used:

- **With a single page:** the admin button, its menu and `#bar` in `index.html`, what uses them in `app.js`, and their styles.
- **Without admin pages:** the admin button, its menu and `#page-title` in `index.html`, what uses them in `app.js`, and their styles.
- **Without tabs, only with admin pages:** the `<nav>`, with its styles. In `app.js`, the line that hides `$("tabs")` becomes `$("bar").hidden = !adminPage;`, or else the main page has an empty row.
- **"Styles", always, once the page is built:** `styles.js`, its styles at the end of `style.css`, its line in `app.js`, its link in `index.html`, and its row in `docs/technical/page.md`. Until then, it shows which parts there are. The template still has it.

**Everything else stays, also what the page does not use yet:** the components, with their functions, styles and icons, and all of the documents. The project will change after it is deployed, and a complete copy is ready for that, and easier to update from the template.

Replace `app/static/favicon.svg` with the project's icon, with the same file name.

## 4. Test

Follow `docs/technical/testing.md`. Check the page with and without data, in light and dark mode, and in a narrow window. Also check that no URL in the modules of `app/static/` starts with `/`, because it would work here and fail behind nginx. The tests only check `index.html` and `style.css`.

## 5. Add the page to nginx

Follow "Adding an application" in `../nginx/README.md`, without committing.

## 6. Finish

Write in `docs/project.md` what was decided, with the reasons.

Search for `project-name`, `project_name`, `Project Name`, `EXAMPLE` and `<commit>`. When nothing is left outside this file, delete this file and `docs/guides/new-project.md`, and what mentions them in `CLAUDE.md` and `README.md`.

Then give the user this list, with the real names and commands from `docs/guides/setup.md`:

1. Create `~/secrets/project-name.env` on the server.
2. Create the database and its user on the server, with the password in that file.
3. Create the repository in the `zk-homeserver` organization, with access to the runner.
4. Push the project to `main`, which deploys it. Offer to do it, and wait for a yes: it does not work without steps 1 to 3.
5. Commit and push `nginx`, which deploys it.

If `git remote -v` shows nothing, add the remote:

```powershell
git remote add origin https://github.com/zk-homeserver/project-name.git
```
