# project-name

A web <dashboard or application> for <the data>.

- **<Section>**: <what it shows, or what can be done in it>.

Once deployed, it is available at `http://homeserver/project-name/`.

To deploy it for the first time, follow [`SETUP.md`](./SETUP.md).

## Backup

<Remove this section if the data is also somewhere else.>

The data is only in the database, and nothing copies it automatically yet. To make a copy on the microSD card, run this on the server with your admin user:

```shell
docker exec postgres pg_dump -U <user> project_name | sudo tee /mnt/backups/project_name_$(date +%F).sql > /dev/null
```

Then check it, because a failed copy leaves an empty file. Its last lines have to say `PostgreSQL database dump complete`:

```shell
sudo tail -n 5 /mnt/backups/project_name_$(date +%F).sql
```

## Development

Copy `.env.sample` to `.env`, fill in the values, and run the commands below. On the server, the variables are in `~/secrets/project-name.env` instead.

```shell
uv run uvicorn app.main:app --reload
uv run .claude/skills/test-database/database.py start
uv run .claude/skills/test-database/database.py run uv run pytest
```

The tests in `tests/test_main.py` need the temporary PostgreSQL that the second command starts, and are skipped without it. `CLAUDE.md` says how to delete it.

| File                | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| `app/main.py`       | Web server and API                                   |
| `app/schema.sql`    | Tables                                               |
| `app/static/`       | Page, icons and styles                               |
| `.claude/`          | Agents that help to build it. [`TEAM.md`](./TEAM.md) is their guide |

Real data must never be committed. `.gitignore` excludes the `data` folder.
