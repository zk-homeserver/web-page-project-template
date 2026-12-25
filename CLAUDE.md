# project-name

<One sentence: what this page shows, and where its data comes from.>

If `TEMPLATE.md` exists, this is a new copy of the template: follow that file first.

## How we work

- **Ask before building** when the data, the sections or the way it is updated is unclear. Do not guess.
- **Keep it simple.** No new dependency, abstraction, option or service unless the task needs it.
- **Look at the sibling repositories first.** They answer most questions about the server and the style, and new code should look like theirs.
- **Commit and push only when asked.** Work on `main`. A push to `main` deploys to the server immediately.
- **Commit messages** follow the Angular convention: `feat: add a nutrition section`. Imperative, lowercase, no final dot. Details in `../development/guidelines/commit-messages.md`.
- **Say what was not tested.** The Docker image, the workflow and the nginx configuration cannot run on the development PC, so their first real test is on the server.

| Sibling repository     | Look there for |
| ---------------------- | -------------- |
| `../apple-health`      | One very large file read as a stream; line, goal and range charts; a metric picker |
| `../spotify-streaming` | Many files; heatmap; ranked lists; paginated table; text filter; `TIME_ZONE` |
| `../nginx`             | `default.conf` and `static/home_page.html`, which every new page is added to |
| `../postgres`          | The database server |
| `../development`       | Guidelines for commits, naming and environment variables |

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
| `app/importer.py`    | Reads the data files and fills the database |
| `app/database.py`    | Settings, from environment variables |
| `app/schema.sql`     | Tables, created when the application starts |
| `app/static/`        | `index.html`, `style.css`, `app.js` (page), `charts.js`, `format.js` |
| `nginx/`             | The blocks to add to the `nginx` repository |

## Names

One name in three forms, used the same way everywhere:

| Form           | Used for |
| -------------- | -------- |
| `project-name` | Repository, Compose service, container, URL path (`/project-name/`), data folder on the server (`~/data/project-name`) |
| `project_name` | Database, database user, nginx variable (`$project_name_backend`) |
| `Project Name` | Page title, home page card, workflow name |

## Backend

- Read required variables with `os.environ[...]` and optional ones with `os.getenv(..., default)`. The names are always `DB_SERVER`, `DB_DATABASE`, `DB_UID` and `DB_PWD`.
- A new variable goes in `.env.sample`, `compose.yaml` and, if it is secret, in the workflow.
- Endpoints are under `/api/`, with one per section of the page. Every value from a request is a query parameter (`%(name)s`), never text inside the SQL.
- Aggregate in SQL, not in Python or JavaScript. Up to 92 days shows days, up to two years shows weeks, and longer shows months.
- `CREATE TABLE IF NOT EXISTS` does not change a table that exists. To change one that is already deployed, add an `ALTER TABLE ... IF [NOT] EXISTS` to `schema.sql`.

## Import

For data that comes as files. The user copies them to `~/data/project-name` with `scp` and selects **Import** in the page.

- The importer is a separate process (`python -m app.importer <run_id>`), so the page keeps working.
- Each import replaces all the data in a single transaction, so a failed one changes nothing.
- Read files as a stream when they can be large, and load them with `COPY`.
- Progress and errors go in `import_run`. Error messages are shown in the page, so write them for the user.
- Leave out sensitive fields that the page does not need, such as IP addresses.
- If the source is in UTC, add `TIME_ZONE` as `spotify-streaming` does.

If the data does not come from files, remove the Import button, `importer.py`, its tests, `import_run`, the `/api/import` endpoint, `DATA_PATH`, and the data folder in `compose.yaml` and the workflow.

## Page

- **Every URL is relative** (`api/status`, `static/app.js`, never `/api/status`), because nginx serves the page under `/project-name/` and removes that prefix.
- Dark mode is the default. The theme button switches to light and the browser remembers it.
- Use the colors in `style.css`, assigned in order from `--series-1`. Define any new color for both themes with `light-dark()`.
- Every chart is in a card made by `createCard`, which gives it a table view, a message for when it is empty, and new colors when the theme changes. A new kind of chart is a new view, like `timeView`.
- Add text with `element()`, never with `innerHTML`.
- It has to work on a phone: check it at 375 px wide.

## Tests

```powershell
uv run pytest
```

Test the importer's parsing with small made-up files. Then check the page in a browser, with the application running against a temporary PostgreSQL.

**Never test with a database on `homeserver`.** A `.env`, here or in a sibling repository, can point at the real one. The variables below take precedence over `.env`. Do not start the server with `pg_ctl start`: it never returns when its output is captured.

```powershell
# Create and start a temporary PostgreSQL 16 on port 5433
$pg = "$env:TEMP\project-name-pg"
$bin = uv run --no-project --with pixeltable-pgserver python -c "import pathlib, pixeltable_pgserver as p; print(pathlib.Path(p.__file__).parent / 'pginstall' / 'bin')"
& "$bin\initdb.exe" -D $pg -U postgres -A trust -E UTF8
Start-Process -WindowStyle Hidden "$bin\postgres.exe" "-D `"$pg`" -p 5433"
while (-not (& "$bin\pg_isready.exe" -h localhost -p 5433 | Select-String "accepting")) { Start-Sleep 1 }
& "$bin\createdb.exe" -h localhost -p 5433 -U postgres project_name

# Run the application with it, and with made-up files in the "data" folder
$env:PGPORT = "5433"; $env:DB_SERVER = "localhost"; $env:DB_DATABASE = "project_name"
$env:DB_UID = "postgres"; $env:DB_PWD = "test"; $env:DATA_PATH = "data"
uv run uvicorn app.main:app --reload

# Stop it and delete it (in a new terminal, set $pg and $bin again)
& "$bin\pg_ctl.exe" -D $pg -m fast stop
Remove-Item -Recurse $pg
```

## Deployment

A push to `main` runs `.github/workflows/deploy.yaml` on the self-hosted runner, which is on the server. It builds the image there and recreates the container.

- Secrets are repository secrets in GitHub (`DB_UID`, `DB_PWD`), passed only to the step that runs `docker compose`. Without them, the deployment stops with "DB_UID is not set".
- No workflow step prints secrets, so do not add `docker compose config`, `env` or an `echo` of them.
- The container does not publish a port. Only nginx reaches it, through `proxy_network`.
- If something fails, look at the run in the repository's Actions tab, then at `ssh zk@homeserver "docker logs --tail 50 project-name"`.

### nginx

A new page needs two additions in `../nginx`. Copy both blocks as they are, and change nothing else there:

1. `nginx/project-name.conf` goes in `default.conf`, inside the `server` block, after the last `location`. Leave out its comment.
2. `nginx/home-page-card.html` goes in `static/home_page.html`, at the end of `<main>`. Leave out its comment.

That repository gets its own commit: `feat: include project-name location`.

Pushing it is not enough to load a new `default.conf`: its workflow does not recreate the container, and the running one keeps the old file. Once it has deployed, the user has to run:

```powershell
ssh zk@homeserver "docker restart nginx && sleep 3 && docker exec nginx nginx -t"
```

If that fails, the new `default.conf` is not valid and **every** page is down. `docker logs --tail 20 nginx` shows the line. Changes to `home_page.html` do not need a restart.

## Private data

Real data and passwords are never committed. Data goes in `data/` and passwords in `.env`, which `.gitignore` and `.dockerignore` both exclude. Before each commit, check that `git status` shows neither.
