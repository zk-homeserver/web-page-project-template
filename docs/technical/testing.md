# Testing

```powershell
uv run .claude/skills/test-database/database.py start
uv run .claude/skills/test-database/database.py run uv run pytest
```

- `tests/shared/test_page.py` checks the URLs, the files, the imports and the icons of the page.
- `tests/shared/test_styles.py` checks that the page [follows the styles](#what-is-checked-about-the-styles).
- `tests/test_main.py` has the tests of the API. `tests/shared/database.py` gives them an empty database for each test, in a schema of its own, so the rest of the database stays as it is. **Without the temporary PostgreSQL below, they are skipped and prove nothing**, so run the tests as above.

The first two need no database, so `uv run pytest tests/shared` is enough while only the look changes.

Then check the page in a browser, with made-up data. If it has a form, also save with the application stopped: the form has to stay open, with what was typed.

**Never test with a database on `homeserver`.** A `.env`, here or in another repository, can point at the real one. `database.py run` gives a command the variables of the temporary one, which take precedence over `.env`.

```powershell
# Run the application with the temporary PostgreSQL, once it was started as above
uv run .claude/skills/test-database/database.py run uv run uvicorn app.main:app --reload

# Add made-up data, once the application has created the tables
uv run .claude/skills/test-database/database.py sql tests/made-up-data.sql

# Stop it and delete it
uv run .claude/skills/test-database/database.py stop
```

## What is checked about the styles

`test_styles.py` reads the code, and fails when a page of the project:

- has a color or a size that is not in [`docs/styles/`](../styles/components.md), or a `var()` that does not exist,
- makes by hand what a component makes, such as a button, an input, a `<select>` or a dialog, or uses the class of one,
- opens a Dialog without a title,
- changes how a component looks,
- uses a class without a style, such as one that an update of the template renamed,
- adds text as HTML, with `innerHTML`,
- uses what only works with HTTPS, such as `crypto.randomUUID()`.

**When a rule cannot be followed**, which is usually for [a new component](../styles/components.md#a-new-component), `project/spec.md` says why, and has what the test then accepts, written like this:

| What | Written as |
| ---- | ---------- |
| A size | `<number> px` |
| The class of a component | `` `.card` `` |
| An element that a component makes | `` `<input>` `` |
| A color of the project, defined with `light-dark()` in its `style.css` | `` `--series-1` `` |

The test itself is not changed.

It also checks that the catalog, the documents and the code have the same names, colors and icons, so a new component cannot be left out of one of them.

**It runs by itself before an agent finishes**, also when the change is already in a commit, with the hook in `.claude/settings.json`. The agent gets what is wrong and corrects it.

It cannot know if a component was the right one, or how the page looks. That is for whoever [checks the page](../../.claude/skills/check-page/SKILL.md).

## The catalog

`http://homeserver/catalog/` has the one of the template, since [the last time that the owner updated it](./deployment.md#the-catalog-of-the-template). This shows the one of a branch, at `http://127.0.0.1:8002/catalog.html`, without a database. In a window as wide as two phones it has light and dark mode side by side, and in a narrower one a button that changes between them:

```powershell
uv run --no-project python -m http.server 8002 --bind 127.0.0.1 --directory app/static/shared
```

The application also has it, at `static/shared/catalog.html`, with the components as that project has them.

## The image

After a change in `Dockerfile`, `.dockerignore` or the dependencies, also test the image, with a temporary database in another container. Do not use `compose.yaml` here: it needs the environment file and the networks of the server.

```powershell
# Build it and run it on http://localhost:8001
docker build -t web-page:test .
docker network create web-page-test
docker run -d --name web-page-test-db --network web-page-test -e POSTGRES_DB=test -e POSTGRES_PASSWORD=test postgres:16-alpine
while (-not (docker exec web-page-test-db pg_isready -h localhost | Select-String "accepting")) { Start-Sleep 1 }
docker run -d --name web-page-test --network web-page-test -p 127.0.0.1:8001:8000 -e DB_SERVER=web-page-test-db -e DB_DATABASE=test -e DB_UID=postgres -e DB_PWD=test web-page:test

# Delete all of it
docker rm -f -v web-page-test web-page-test-db
docker network rm web-page-test
docker image rm web-page:test
```

The image of the catalog, which only the template deploys, needs nothing else:

```powershell
docker build -t catalog:test -f catalog/Dockerfile .
docker run --rm -p 127.0.0.1:8001:8000 catalog:test
```

To try one of them on the phone, publish the port with the address of the PC on the home network instead of `127.0.0.1`. Any device on that network can then open it. This also shows what does not work without HTTPS.
