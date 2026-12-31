# Database and API

The backend is Python with FastAPI and psycopg 3, and PostgreSQL 16 with plain SQL, with no ORM and no migration tool.

| File                     | Belongs to   | Purpose |
| ------------------------ | ------------ | ------- |
| `app/main.py`            | The project  | The API. Uvicorn runs `app.main:app` |
| `app/schema.sql`         | The project  | Tables, created when the application starts |
| `app/shared/server.py`   | The template | The web server, which creates the tables and serves the page |
| `app/shared/database.py` | The template | Settings, from environment variables, the pool of connections, and the functions to read and change data |

What the server needs only in one project, such as what to do with an error of the database, goes in its `main.py`, which has `app`.

## API

- Endpoints are under `/api/`, with one per page or section. Every value from a request is a query parameter (`%(name)s`), never text inside the SQL.
- The message of an `HTTPException` is shown in the page, so write it for the user.
- What grows without end, such as a history, has a `limit` that the page sends, with the newest first. [Load more](../styles/components.md#load-more) asks for more.
- What a form does not accept, such as a number outside of its limits or an empty name, the API also has to refuse.

## Database

- Aggregate in SQL, not in Python or JavaScript.
- `CREATE TABLE IF NOT EXISTS` does not change a table that exists. To change one that is already deployed, add an `ALTER TABLE ... IF [NOT] EXISTS` to `schema.sql`.

## Data

- **Every request can be repeated**, because a phone can lose the answer. The page makes the ids with `newId()` when a dialog opens, and not when it saves. A `PUT` adds or replaces the one with that id, and a `DELETE` of something that does not exist answers 204. `change()` does it. Use `change_existing()` for what only makes sense if it still exists, such as a checkbox.
- **Today is the date of the phone.** `today()` gives it, and the API receives it as a parameter. Never use `current_date`, `now()` or `date.today()` for it.
- **An unknown value is never zero.** It is null in the API, "–" in a text and blank in a field, or else the page would say something that nobody knows.

## Environment variables

- Read required variables with `os.environ[...]` and optional ones with `os.getenv(..., default)`. The names are always `DB_SERVER`, `DB_DATABASE`, `DB_UID` and `DB_PWD`.
- On the server they are in `~/secrets/<name>.env`. On the development PC, `.env` is a copy of `.env.sample` with the values, only for a database that is not the [temporary one](./testing.md).
- A new variable goes in `.env.sample`. It also has to be added by hand to `~/secrets/<name>.env` on the server before the deployment.
