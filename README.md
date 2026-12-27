# project-name

A web <dashboard or application> for <the data>.

- **<Section>**: <what it shows, or what can be done in it>.

Once deployed, it is available at `http://homeserver/project-name/`.

To deploy it for the first time, follow [`SETUP.md`](./SETUP.md).

## Backup

The server makes backups automatically, so there is nothing to do by hand.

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
