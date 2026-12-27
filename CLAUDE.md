# project-name

<One sentence: what this page shows, and where its data comes from.>

If `TEMPLATE.md` exists, this is a new copy of the template: follow that file first.

## How we work

- **Ask before building** when the data, the sections or the way it is updated is unclear. Do not guess.
- **Keep it simple.** No new dependency, abstraction, option or service unless the task needs it.
- **Commit and push only when asked.** Work on `main`. A push to `main` deploys to the server immediately.
- **Commit messages** follow the Angular convention: `feat: add a nutrition section`. Imperative, lowercase, no final dot. Details in `../development/guidelines/commit-messages.md`.
- **Say what was not tested.** The Docker image can be tested on the development PC, but the workflow and the nginx configuration have their first real test on the server.

| Related repository             | What it has |
| ------------------------------ | ----------- |
| `../web-page-project-template` | The template that this project follows. A part that is missing here, such as the tabs or the forms, can be copied from it |
| `../nginx`                     | `default.conf`, `static/home_page.html` and `static/icons/`, which every new page is added to |
| `../postgres`                  | The database server |
| `../development`               | Guidelines for commits, naming and environment variables |

## Environments

**Development PC:** Windows 11, PowerShell, `uv` and Docker Desktop, which has to be open. There is no Node and no GitHub CLI.

**Server:** Ubuntu Server, reached with `ssh zk@homeserver`, only on the home network or Tailscale. It has 4 GB of RAM and a slow processor, so keep memory use low.

```
browser ──► nginx container ──► project-name container ──► postgres container
            /project-name/      port 8000                  port 5432
                    └─ proxy_network ─┘        └─ database_network ─┘
```

## Stack

- Python 3.14 with `uv`, FastAPI, Uvicorn, psycopg 3 (with its pool) and python-dotenv. Tests use pytest.
- Plain HTML, CSS and JavaScript modules, with no framework and no build step.
- PostgreSQL 16. Plain SQL, with no ORM and no migration tool.

| File                 | Purpose |
| -------------------- | ------- |
| `app/main.py`        | Web server and API |
| `app/database.py`    | Settings, from environment variables |
| `app/schema.sql`     | Tables, created when the application starts |
| `app/static/`        | `index.html`, `style.css`, `favicon.svg`, `icons/` and the modules below |
| `nginx/`             | The blocks to add to the `nginx` repository |

| Module in `app/static/` | Purpose |
| ----------------------- | ------- |
| `app.js`                | Opens each page from the address, such as `#entries`. Also the tabs, and the button at their right |
| `overview.js`           | EXAMPLE: the main page, with tiles |
| `entries.js`            | EXAMPLE: a list, with the form to add, change and delete an entry |
| `items.js`              | EXAMPLE: a list that the user can put in order |
| `sortable.js`           | A list to move its items, by dragging them or with the keyboard |
| `api.js`                | Requests |
| `dom.js`, `format.js`   | Elements, icons, fields, rows and dialogs, and the text of dates and numbers |

## Names

One name in three forms, used the same way everywhere:

| Form           | Used for |
| -------------- | -------- |
| `project-name` | Repository, Compose service, container, Docker image (`project-name:latest`), URL path (`/project-name/`), icon on the home page (`project-name.svg`), environment file on the server (`~/secrets/project-name.env`) |
| `project_name` | Database, database user, nginx variable (`$project_name_backend`) |
| `Project Name` | Page title, home page card, workflow name |

## Backend

- Read required variables with `os.environ[...]` and optional ones with `os.getenv(..., default)`. The names are always `DB_SERVER`, `DB_DATABASE`, `DB_UID` and `DB_PWD`.
- A new variable goes in `.env.sample` and in the environment file in `SETUP.md`. The user also has to add it to `~/secrets/project-name.env` on the server before the deployment.
- Endpoints are under `/api/`, with one per page or section. Every value from a request is a query parameter (`%(name)s`), never text inside the SQL.
- The message of an `HTTPException` is shown in the page, so write it for the user.
- Aggregate in SQL, not in Python or JavaScript.
- `CREATE TABLE IF NOT EXISTS` does not change a table that exists. To change one that is already deployed, add an `ALTER TABLE ... IF [NOT] EXISTS` to `schema.sql`.

## Page

- **Every URL is relative** (`api/entries`, `static/app.js`, never `/api/entries`), because nginx serves the page under `/project-name/` and removes that prefix.
- **The server only has HTTP**, so the browser disables `crypto.randomUUID`, service workers, the clipboard and the wake lock there. They do work on `localhost`, which hides the problem.
- The title opens the main page. Each of the others has its name in the address, after "#", so it survives a reload and the back button works.
- **Tabs** are links in `<nav>`. The pages that are used less go together in a tab with a menu, "Admin", which shows the name of the open one. The button at their right is the main one of the page, such as the "+" to add something.
- The page follows the light or dark mode of the device or browser. There is no button to change it.
- Use the colors in `style.css`, which are the Ash palette, and follow "Colors" below. Define any new color for both modes with `light-dark()`.
- Add text with `element()`, never with `innerHTML`.
- Every date is shown like `Dec 5, 2026`, without the day of the week. A browser writes the one of an input in its own format, so use `dateField()`, which shows it as text.
- **Icons** are in `app/static/icons/`, and the user provides them, so ask for one that is missing. `icon()` and `iconButton()` in `dom.js` show them. Their files have a fixed color, so only the shape is used, as a `mask` with the color of the text. A new one also goes in two places in `style.css`: a rule of its own, and `body::after`, which loads all of them with the page.
- In a dialog, the "X" is at the top right, and `showDialog()` adds it. The other buttons go in `icons`, which is a row at the bottom: delete at the left, and add, edit and save at the right, in this order. There is always a save icon instead of a "Save" button.
- The page does not scroll behind a dialog. The title and the buttons of the dialog stay in place when the rest of it scrolls.
- Leave 16 px between icon buttons, so it is hard to tap the wrong one.
- **The items of a list** have all of their buttons in the same row, if there is room: the handle to move them at the left, then the text, and at the right the others, such as edit and delete. `createRow()` makes them, and `createSortableList()` a list to move them.
- Deleting always asks first, with the `confirm()` of the browser.
- The icon of the page is `app/static/favicon.svg`, in a single color and with a transparent background. The home page of the server uses a copy of it, where only its shape matters.
- The home icon at the top right, level with the title and in its color, goes back to the home page of the server. Its link is `../`, so on the development PC it only reloads the page.
- It has to work on a phone: check it at 375 px wide, with buttons of about 44 px and text of at least 16 px in the inputs (iPhones zoom in otherwise).
- **Safari on an iPhone ignores the `min-height` of a select and of a date input**, and nothing on the development PC shows it. A select needs a `height`, and a date input `appearance: none`.

### Colors

Warm, muted grays, with no pure white or black.

| Color | Use for |
| ----- | ------- |
| `--bg`, `--surface`, `--raised` | Layers, in this order: the page and dialogs, then cards, then inputs and menus. An input in a card has `--bg`, because `--raised` is almost the color of the card |
| `--border` | Thin lines that help to follow the values, such as the rows of a table |
| `--text`, `--muted` | Normal text, and less important text: captions, hints, dates |
| `--accent`, `--accent-hover` | The main button, what is checked or on, and focus rings. Text and icons on them are always `--on-accent` |
| `--accent-soft` | Normal buttons, and what is selected or under the pointer. Text on it is `--text` |
| `--accent-text` | Links, always underlined, and text-only buttons |
| `--problem` | Errors |

- Inputs, cards, buttons and dialogs stand out by their fill, and menus also by a shadow. An outline only marks what is selected, and the item that is being dragged.
- One `--accent` button per section. The others have an `--accent-soft` fill, which is how `button` looks by default. Icon buttons have no fill, except the "+" next to the tabs and the save icon, which are `--accent`.
- Only the open tab has a fill.
- A disabled button has no fill, because a gray one would look like the main button.
- The colors under the pointer go inside `@media (hover: hover)`, because on a phone a button would keep them after a tap.

## Tests

```powershell
uv run pytest
```

`test_page.py` checks the URLs in `index.html` and `style.css`, and the icons. `test_main.py` needs the temporary PostgreSQL below and is skipped without it, so run the tests with its variables. It uses a schema of its own, and leaves the rest of the database as it is.

Then check the page in a browser, with made-up data. If it has a form, also save with the application stopped: the form has to stay open, with what was typed.

**Never test with a database on `homeserver`.** A `.env`, here or in another repository, can point at the real one. The variables below take precedence over `.env`. Do not start the server with `pg_ctl start`: it never returns when its output is captured.

```powershell
# Create and start a temporary PostgreSQL 16 on port 5433
$pg = "$env:TEMP\project-name-pg"
$bin = uv run --no-project --with pixeltable-pgserver python -c "import pathlib, pixeltable_pgserver as p; print(pathlib.Path(p.__file__).parent / 'pginstall' / 'bin')"
& "$bin\initdb.exe" -D $pg -U postgres -A trust -E UTF8
Start-Process -WindowStyle Hidden "$bin\postgres.exe" "-D `"$pg`" -p 5433"
while (-not (& "$bin\pg_isready.exe" -h localhost -p 5433 | Select-String "accepting")) { Start-Sleep 1 }
& "$bin\createdb.exe" -h localhost -p 5433 -U postgres project_name

# Run the tests and the application with it
$env:PGPORT = "5433"; $env:DB_SERVER = "localhost"; $env:DB_DATABASE = "project_name"
$env:DB_UID = "postgres"; $env:DB_PWD = "test"
uv run pytest
uv run uvicorn app.main:app --reload

# Add made-up data, once the application has created the tables (in a new terminal, set $bin again)
# EXAMPLE: replace with this project's tables
& "$bin\psql.exe" -h localhost -p 5433 -U postgres -d project_name -c "INSERT INTO entry SELECT day, 50 + 50 * random() FROM generate_series(current_date - 399, current_date, '1 day') AS day"

# Stop it and delete it (in a new terminal, set $pg and $bin again)
& "$bin\pg_ctl.exe" -D $pg -m fast stop
Remove-Item -Recurse $pg
```

After a change in `Dockerfile`, `.dockerignore` or the dependencies, also test the image, with a temporary database in another container. Do not use `compose.yaml` here: it needs the environment file and the networks of the server.

```powershell
# Build it and run it on http://localhost:8001
docker build -t project-name:test .
docker network create project-name-test
docker run -d --name project-name-test-db --network project-name-test -e POSTGRES_DB=project_name -e POSTGRES_PASSWORD=test postgres:16-alpine
while (-not (docker exec project-name-test-db pg_isready -h localhost | Select-String "accepting")) { Start-Sleep 1 }
docker run -d --name project-name-test --network project-name-test -p 127.0.0.1:8001:8000 -e DB_SERVER=project-name-test-db -e DB_DATABASE=project_name -e DB_UID=postgres -e DB_PWD=test project-name:test

# Delete all of it
docker rm -f -v project-name-test project-name-test-db
docker network rm project-name-test
docker image rm project-name:test
```

To try it on the phone, publish the port with the address of the PC on the home network instead of `127.0.0.1`. Any device on that network can then open it. This also shows what does not work without HTTPS.

## Deployment

A push to `main` runs `.github/workflows/deploy.yaml` on the self-hosted runner, which is on the server. It builds the image there and recreates the container.

- The container loads all its variables from `~/secrets/project-name.env` on the server, through `env_file` in `compose.yaml`. Without that file, the deployment fails. GitHub secrets are not used.
- After a change in that file, the workflow has to run again. `docker restart` keeps the old values.
- Never print the file or its values: do not add `docker compose config`, `env` or `cat` of it to the workflow, and do not read it over `ssh`.
- The container does not publish a port. Only nginx reaches it, through `proxy_network`.
- If something fails, look at the run in the repository's Actions tab, then at `ssh zk@homeserver "docker logs --tail 50 project-name"`.

### nginx

A new page needs three additions in `../nginx`. Copy them as they are, and change nothing else there:

1. `nginx/project-name.conf` goes in `default.conf`, inside the `server` block, after the last `location`. Leave out its comment.
2. `nginx/home-page-card.html` goes in `static/home_page.html`, at the end of `<main>`. Leave out its comment.
3. `app/static/favicon.svg` goes in `static/icons/`, with the name `project-name.svg`.

That repository gets its own commit: `feat: include project-name location`.

A push to its `main` checks the configuration and then recreates the container, so there is nothing to restart by hand. If the configuration is not valid, the workflow fails, its run in the Actions tab shows the line, and the current container keeps running.

## Private data

Real data and passwords are never committed. On the server, passwords are only in `~/secrets`. Here, data goes in `data/` and passwords in `.env`, which `.gitignore` and `.dockerignore` both exclude. Before each commit, check that `git status` shows neither.
