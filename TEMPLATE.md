# Start a new project from this template

This template is a small working dashboard with example data. It is built from `apple-health` and `spotify-streaming`.

## For you

1. In `C:\personal\repositories`, copy the template with the name of the new project, in lowercase with hyphens:

    ```powershell
    robocopy "$HOME\Claude Code\Web page project template\web-app-template" <new-project> /E /XD .git .venv data __pycache__ .pytest_cache /XF .env
    ```

2. Open the new folder in Claude Code and describe the page. For example:

    > Set up this project from the template. It is a dashboard for ____. I have attached a sample of the data. The files will be in ~/data/____. I want to see ____.

    Attach a small sample of the real data if you can, because the tables and the importer depend on its exact format.

## For Claude

`CLAUDE.md` has the guidelines. These steps are only for a new copy.

### 1. Ask

Ask about whatever the request and the sample do not answer, all at once, before writing code:

- **Name:** the three forms in `CLAUDE.md`. Suggest them from the folder's name.
- **Data:** where it comes from, its format and size, and how it will be updated: files and the Import button, or something else.
- **Page:** which sections and filters, and which period to show at first.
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

The example reads `date,value` rows from CSV files into a table called `entry`. Everything specific to it is marked with `EXAMPLE`, in `app/` only. Replace it with the real tables, importer, endpoints and sections, update the tests, and remove the marks. Keep the rest: status, import, filters, theme and cards.

Copy charts and lists that the template does not have from the sibling repositories instead of writing them again.

### 4. Test

Follow "Tests" in `CLAUDE.md`. Check an import, a failed import, both themes and a narrow window. Also check that no URL in `app/static/` starts with `/`, because it would work here and fail behind nginx.

### 5. Add the page to nginx

Make the two additions described under "nginx" in `CLAUDE.md`, in `../nginx`, without committing.

### 6. Finish

Search for `project-name`, `project_name`, `Project Name` and `EXAMPLE`. When nothing is left outside this file, delete this file and the line about it in `CLAUDE.md`.

Then give the user this list, with the real names and commands from `README.md`:

1. Create the database and its user on the server.
2. Create the repository in the `zk-homeserver` organization, with access to the runner, and add the `DB_UID` and `DB_PWD` secrets.
3. Commit and push the project, which deploys it. Offer to do it, and wait for a yes: without steps 1 and 2 the deployment fails.
4. Commit and push `nginx`, then restart it.
5. Copy the data to the server and select **Import**.

For a folder that is not a Git repository yet:

```powershell
git init -b main
git remote add origin https://github.com/zk-homeserver/project-name.git
```
