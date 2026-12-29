# Testing

```powershell
uv run .claude/skills/test-database/database.py start
uv run .claude/skills/test-database/database.py run uv run pytest
```

`test_page.py` checks the URLs in `index.html` and `style.css`, and the icons. `test_main.py` needs the temporary PostgreSQL below and is skipped without it, so run the tests as above. It uses a schema of its own, and leaves the rest of the database as it is.

Then check the page in a browser, with made-up data. If it has a form, also save with the application stopped: the form has to stay open, with what was typed.

**Never test with a database on `homeserver`.** A `.env`, here or in another repository, can point at the real one. `database.py run` gives a command the variables of the temporary one, which take precedence over `.env`.

```powershell
# Run the application with the temporary PostgreSQL, once it was started as above
uv run .claude/skills/test-database/database.py run uv run uvicorn app.main:app --reload

# Add made-up data, once the application has created the tables
# EXAMPLE: replace with this project's tables
uv run .claude/skills/test-database/database.py sql "INSERT INTO entry SELECT day, 50 + 50 * random() FROM generate_series(current_date - 399, current_date, '1 day') AS day"

# Stop it and delete it
uv run .claude/skills/test-database/database.py stop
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
