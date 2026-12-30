---
name: test-database
description: Starts, uses and deletes a temporary PostgreSQL 16 on this PC, to run the tests or the application without touching the real database. Use it before running pytest or uvicorn in this project.
---

# Temporary database

Run these from the root of the project, in PowerShell or Bash:

```powershell
uv run .claude/skills/test-database/database.py start
uv run .claude/skills/test-database/database.py run uv run pytest
uv run .claude/skills/test-database/database.py run uv run uvicorn app.main:app --reload
uv run .claude/skills/test-database/database.py sql tests/made-up-data.sql
uv run .claude/skills/test-database/database.py sql "SELECT 1"
uv run .claude/skills/test-database/database.py stop
```

- `start` creates it on port 5433, or says that it is already running.
- **`run` gives a command the variables of the temporary database.** They take precedence over `.env`, which can point at the real one. So never run `pytest` or `uvicorn` without it.
- `sql` runs a file with SQL, or a text, for example to add made-up data. The application creates the tables when it starts, and the tests use a schema of their own. PowerShell removes double quotes inside a text, so use a file or Bash for SQL that has them.
- `stop` stops it and **deletes all its data**.

The application does not stop by itself, so run it in the background, and stop it at the end. It opens on `http://localhost:8000`.

If the tests in `test_main.py` say `skipped`, they did not use the database and prove nothing.

If you did not start the database, somebody else may be using it: leave it running.
