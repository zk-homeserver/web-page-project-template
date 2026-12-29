# Testing

```powershell
uv run .claude/skills/test-database/database.py start
uv run .claude/skills/test-database/database.py run uv run pytest
```

- `tests/shared/test_page.py` checks the URLs, the files, the imports and the icons of the page.
- `tests/test_main.py` has the tests of the API. `tests/shared/database.py` gives them an empty database for each test, in a schema of its own, so the rest of the database stays as it is. **Without the temporary PostgreSQL below, they are skipped and prove nothing**, so run the tests as above.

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

To try it on the phone, publish the port with the address of the PC on the home network instead of `127.0.0.1`. Any device on that network can then open it. This also shows what does not work without HTTPS.
