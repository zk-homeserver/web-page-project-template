# Start a new project from this template

This template is a small working page with an example, which shows some data and can edit it.

## For you

1. In `C:\personal\repositories`, copy the template with the name of the new project, in lowercase with hyphens:

    ```powershell
    robocopy web-page-project-template <new-project> /E /XD .git .venv data __pycache__ .pytest_cache /XF .env SKILLS.md settings.local.json
    ```

2. Open the new folder in Claude Code and describe the page. For example:

    > Set up this project from the template. It is a page for ____. The data comes from ____. I want to see ____. The icon is ____.svg.

    Attach the icon as an SVG file, in a single color and with a transparent background, and a small sample of the real data if you can, because the tables depend on its exact format.

    To have it done by the team of agents, start the message with `/project-manager`. [`TEAM.md`](./TEAM.md) explains how it works.

## For Claude

`CLAUDE.md` has the guidelines. These steps are only for a new copy.

### 1. Ask

Ask about whatever the request and the sample do not answer, all at once, before writing code:

- **Name:** the three forms in `CLAUDE.md`. Suggest them from the folder's name.
- **Data:** where it comes from, its format and size, how it gets to the database, and if it is also edited in the page. Also if the database is the only place that has it, because then it needs the backup in `README.md`.
- **Page:** what the main page shows, which other pages there are, and which of them go in the "Admin" menu.
- **Icons:** the one of the page, and the ones for its buttons that are not in `app/static/icons/`. They are SVG files, in a single color and with a transparent background.
- **Time zone:** only if the data is in UTC or has offsets.

### 2. Rename

Replace the placeholders in every file except this one, including `uv.lock`:

| Placeholder    | Example            |
| -------------- | ------------------ |
| `project-name` | `weather-station`  |
| `project_name` | `weather_station`  |
| `Project Name` | `Weather Station`  |

Then fill in the text between `<` and `>` in `README.md` and `CLAUDE.md`, except `<user>`, and `description` in `pyproject.toml`. `uv lock --check` confirms that the names in `pyproject.toml` and `uv.lock` match.

### 3. Replace the example

The example has a table called `entry`, with one value per day, and one called `item`, with a list to put in order. The main page has some tiles, "Entries" has a list with a form, and "Admin" has the items. Everything specific to it is marked with `EXAMPLE`, in `app/`, in `tests/` and in `CLAUDE.md`. Replace it with the real tables, endpoints, sections, tests and made-up test data, and remove the marks. Keep the rest: the title, the tabs, the cards and the home icon.

Remove what the page does not need, also from the documents:

- **With a single page:** the `<nav>`, what fills it in `app.js`, and its styles.
- **Without a list to put in order:** `sortable.js`, and the styles of the handle.
- **Without data to edit:** the forms and their endpoints.

Then remove what nothing uses any more in `dom.js`, `style.css` and `app/static/icons/`.

Replace `app/static/favicon.svg` with the project's icon, with the same file name.

### 4. Test

Follow "Tests" in `CLAUDE.md`. Check the page with and without data, in light and dark mode, and in a narrow window. Also check that no URL in the modules of `app/static/` starts with `/`, because it would work here and fail behind nginx. The tests only check `index.html` and `style.css`.

### 5. Add the page to nginx

Follow "Adding an application" in `../nginx/README.md`, without committing.

### 6. Finish

Search for `project-name`, `project_name`, `Project Name` and `EXAMPLE`. When nothing is left outside this file, delete this file and the line about it in `CLAUDE.md`.

Then give the user this list, with the real names and commands from `SETUP.md`:

1. Create `~/secrets/project-name.env` on the server.
2. Create the database and its user on the server, with the password in that file.
3. Create the repository in the `zk-homeserver` organization, with access to the runner.
4. Commit and push the project, which deploys it. Offer to do it, and wait for a yes: it does not work without steps 1 to 3.
5. Commit and push `nginx`, which deploys it.

If `git remote -v` shows nothing, add the remote. The first command is only for a folder that is not a Git repository yet:

```powershell
git init -b main
git remote add origin https://github.com/zk-homeserver/project-name.git
```
