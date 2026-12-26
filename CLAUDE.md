# project-name

<One sentence: what this page shows, and where its data comes from.>

If `TEMPLATE.md` exists, this is a new copy of the template: follow that file first.

## How we work

- **Ask before building** when the data, the sections or the way it is updated is unclear. Do not guess.
- **Keep it simple.** No new dependency, abstraction, option or service unless the task needs it.
- **Commit and push only when asked.** Work on `main`. A push to `main` deploys to the server immediately.
- **Commit messages** follow the Angular convention: `feat: add a nutrition section`. Imperative, lowercase, no final dot. Details in `../development/guidelines/commit-messages.md`.
- **Say what was not tested.** The Docker image, the workflow and the nginx configuration cannot run on the development PC, so their first real test is on the server.

| Related repository | What it has |
| ------------------ | ----------- |
| `../nginx`         | `default.conf`, `static/home_page.html` and `static/icons/`, which every new page is added to |
| `../postgres`      | The database server |
| `../development`   | Guidelines for commits, naming and environment variables |

## Environments

**Development PC:** Windows 11, PowerShell and `uv`. There is no Docker (do not try to run it), no Node and no GitHub CLI.

**Server:** Ubuntu Server, reached with `ssh zk@homeserver`, only on the home network or Tailscale. It has 4 GB of RAM and a slow processor, so keep memory use low.

```
browser ──► nginx container ──► project-name container ──► postgres container
            /project-name/      port 8000                  port 5432
                    └─ proxy_network ─┘        └─ database_network ─┘
```

## Stack

- Python 3.14 with `uv`, FastAPI, Uvicorn, psycopg 3 (with its pool) and python-dotenv. Tests use pytest.
- Plain HTML, CSS and JavaScript modules, with no framework and no build step. Charts use ECharts, from a CDN with a pinned version and `integrity`.
- PostgreSQL 16. Plain SQL, with no ORM and no migration tool.

| File                 | Purpose |
| -------------------- | ------- |
| `app/main.py`        | Web server and API |
| `app/database.py`    | Settings, from environment variables |
| `app/schema.sql`     | Tables, created when the application starts |
| `app/static/`        | `index.html`, `style.css`, `app.js` (page), `charts.js`, `format.js`, `favicon.svg` |
| `nginx/`             | The blocks to add to the `nginx` repository |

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
- Endpoints are under `/api/`, with one per section of the page. Every value from a request is a query parameter (`%(name)s`), never text inside the SQL.
- Aggregate in SQL, not in Python or JavaScript. Up to 92 days shows days, up to two years shows weeks, and longer shows months.
- `CREATE TABLE IF NOT EXISTS` does not change a table that exists. To change one that is already deployed, add an `ALTER TABLE ... IF [NOT] EXISTS` to `schema.sql`.

## Page

- **Every URL is relative** (`api/status`, `static/app.js`, never `/api/status`), because nginx serves the page under `/project-name/` and removes that prefix.
- The page follows the light or dark mode of the device or browser. There is no button to change it.
- Use the colors in `style.css`, which are the Ash palette, and follow "Colors" below. Define any new color for both modes with `light-dark()`.
- Every chart is in a card made by `createCard`, which gives it a table view, a message for when it is empty, and new colors when the mode changes. A new kind of chart is a new view, like `timeView`.
- Add text with `element()`, never with `innerHTML`.
- The icon is `app/static/favicon.svg`, in a single color and with a transparent background. The home page of the server uses a copy of it, where only its shape matters.
- The home icon at the top right, level with the title and in its color, goes back to the home page of the server. Its link is `../`, so on the development PC it only reloads the page.
- It has to work on a phone: check it at 375 px wide.

### Colors

Warm, muted grays, with no pure white or black.

| Color | Use for |
| ----- | ------- |
| `--bg`, `--surface`, `--raised` | Layers, in this order: the page, then cards, then inputs, menus, dialogs and tooltips |
| `--border` | Thin lines that help to follow the values: table rows, chart grid |
| `--control` | Outlines of inputs and checkboxes, where `--border` is too faint |
| `--text`, `--muted` | Normal text, and less important text: captions, hints, dates |
| `--accent`, `--accent-hover` | The main button, what is checked or on, and focus rings. Text and icons on them are always `--on-accent` |
| `--accent-soft` | Normal buttons, and what is selected or under the pointer. Text on it is `--text` |
| `--accent-text` | Links, always underlined, and text-only buttons |
| `--series-1` to `--series-5`, `--series-other` | Chart data only, assigned in order |

- Only inputs and checkboxes have an outline. Cards, buttons and tooltips stand out by their fill, and tooltips also by a shadow.
- One `--accent` button per section. The others have an `--accent-soft` fill, which is how `button` looks by default.
- In a group of options, such as the periods, only the selected one has a fill.
- A disabled button has no fill, because a gray one would look like the main button.

## Tests

```powershell
uv run pytest
```

Then check the page in a browser, with the application running against a temporary PostgreSQL that has made-up data.

**Never test with a database on `homeserver`.** A `.env`, here or in another repository, can point at the real one. The variables below take precedence over `.env`. Do not start the server with `pg_ctl start`: it never returns when its output is captured.

```powershell
# Create and start a temporary PostgreSQL 16 on port 5433
$pg = "$env:TEMP\project-name-pg"
$bin = uv run --no-project --with pixeltable-pgserver python -c "import pathlib, pixeltable_pgserver as p; print(pathlib.Path(p.__file__).parent / 'pginstall' / 'bin')"
& "$bin\initdb.exe" -D $pg -U postgres -A trust -E UTF8
Start-Process -WindowStyle Hidden "$bin\postgres.exe" "-D `"$pg`" -p 5433"
while (-not (& "$bin\pg_isready.exe" -h localhost -p 5433 | Select-String "accepting")) { Start-Sleep 1 }
& "$bin\createdb.exe" -h localhost -p 5433 -U postgres project_name

# Run the application with it
$env:PGPORT = "5433"; $env:DB_SERVER = "localhost"; $env:DB_DATABASE = "project_name"
$env:DB_UID = "postgres"; $env:DB_PWD = "test"
uv run uvicorn app.main:app --reload

# Add made-up data, once the application has created the tables (in a new terminal, set $bin again)
# EXAMPLE: replace with this project's tables
& "$bin\psql.exe" -h localhost -p 5433 -U postgres -d project_name -c "INSERT INTO entry SELECT day, 50 + 50 * random() FROM generate_series(current_date - 399, current_date, '1 day') AS day"

# Stop it and delete it (in a new terminal, set $pg and $bin again)
& "$bin\pg_ctl.exe" -D $pg -m fast stop
Remove-Item -Recurse $pg
```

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
