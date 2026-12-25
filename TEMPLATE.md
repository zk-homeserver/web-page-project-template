# Start a new project from this template

This template is a small working dashboard with one example section.

## For you

1. In `C:\personal\repositories`, copy the template with the name of the new project, in lowercase with hyphens:

    ```powershell
    robocopy web-page-project-template <new-project> /E /XD .git .venv data __pycache__ .pytest_cache /XF .env
    ```

2. Open the new folder in Claude Code and describe the page. For example:

    > Set up this project from the template. It is a dashboard for ____. The data comes from ____. I want to see ____. The icon is ____.svg.

    Attach the icon as an SVG file, in a single color and with a transparent background, and a small sample of the real data if you can, because the tables depend on its exact format.

## For Claude

`CLAUDE.md` has the guidelines. These steps are only for a new copy.

### 1. Ask

Ask about whatever the request and the sample do not answer, all at once, before writing code:

- **Name:** the three forms in `CLAUDE.md`. Suggest them from the folder's name.
- **Data:** where it comes from, its format and size, and how it gets to the database. The template only reads from it.
- **Page:** which sections and filters, and which period to show at first.
- **Icon:** an SVG file, in a single color and with a transparent background, if there is none yet.
- **Time zone:** only if the data is in UTC or has offsets.

### 2. Rename

Replace the placeholders in every file except this one, including `uv.lock`, and in the name of `nginx/project-name.conf`:

| Placeholder    | Example            |
| -------------- | ------------------ |
| `project-name` | `weather-station`  |
| `project_name` | `weather_station`  |
| `Project Name` | `Weather Station`  |

Then fill in the text between `<` and `>` in `README.md` and `CLAUDE.md`, and `description` in `pyproject.toml`. `uv lock --check` confirms that the names in `pyproject.toml` and `uv.lock` match.

### 3. Replace the example

The example shows a table called `entry`, with one value per day. Everything specific to it is marked with `EXAMPLE`, in `app/` and in "Tests" in `CLAUDE.md`. Replace it with the real tables, endpoints, sections and made-up test data, and remove the marks. Keep the rest: status, filters, cards and the link at the bottom.

Replace `app/static/favicon.svg` with the project's icon, with the same file name.

### 4. Test

Follow "Tests" in `CLAUDE.md`. Check the page with and without data, in light and dark mode, and in a narrow window. Also check that no URL in `app/static/` starts with `/`, because it would work here and fail behind nginx. The tests only check `index.html`.

### 5. Add the page to nginx

Make the three additions described under "nginx" in `CLAUDE.md`, in `../nginx`, without committing.

### 6. Finish

Search for `project-name`, `project_name`, `Project Name` and `EXAMPLE`. When nothing is left outside this file, delete this file and the line about it in `CLAUDE.md`.

Then give the user this list, with the real names and commands from `SETUP.md`:

1. Create `~/secrets/project-name.env` on the server.
2. Create the database and its user on the server, with the password in that file.
3. Create the repository in the `zk-homeserver` organization, with access to the runner.
4. Commit and push the project, which deploys it. Offer to do it, and wait for a yes: it does not work without steps 1 to 3.
5. Commit and push `nginx`, which deploys it.

For a folder that is not a Git repository yet:

```powershell
git init -b main
git remote add origin https://github.com/zk-homeserver/project-name.git
```
