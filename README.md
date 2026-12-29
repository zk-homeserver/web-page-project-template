# project-name

A web <dashboard or application> for <the data>.

- **<Section>**: <what it shows, or what can be done in it>.

Once deployed, it is available at `http://homeserver/project-name/`.

To deploy it for the first time, follow [`setup.md`](./docs/guides/setup.md).

## Backup

The server makes backups automatically, so there is nothing to do by hand.

## Development

Copy `.env.sample` to `.env`, fill in the values, and run the commands below. On the server, the variables are in `~/secrets/project-name.env` instead.

```shell
uv run uvicorn app.main:app --reload
uv run .claude/skills/test-database/database.py start
uv run .claude/skills/test-database/database.py run uv run pytest
```

The tests in `tests/test_main.py` need the temporary PostgreSQL that the second command starts, and are skipped without it. [`testing.md`](./docs/technical/testing.md) says how to delete it.

| File                | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| `app/main.py`       | Web server and API                                   |
| `app/schema.sql`    | Tables                                               |
| `app/static/`       | Page, icons and styles                               |
| `docs/`             | Documents, listed below                              |
| `.claude/`          | Agents that help to build it                         |

## Documents

| Document | What it has |
| -------- | ----------- |
| [`docs/pending.md`](./docs/pending.md) | What is left to do, change or decide. New ideas go here |
| [`docs/project.md`](./docs/project.md) | What this project does, and why it is like that |
| **Guides** | **Steps to follow by hand** |
| [`new-project.md`](./docs/guides/new-project.md) | How to start a project from this template |
| [`setup.md`](./docs/guides/setup.md) | What is needed once, before the first deployment |
| [`team.md`](./docs/guides/team.md) | The team of agents, and how to work with it |
| **Styles** | **How a page looks, for anybody who describes or builds one** |
| [`components.md`](./docs/styles/components.md) | The parts of a page, and when to use each one |
| [`sizes.md`](./docs/styles/sizes.md), [`colors.md`](./docs/styles/colors.md) | Their sizes and colors |
| **Technical** | **How it works inside, mostly for who builds it** |
| [`page.md`](./docs/technical/page.md) | The modules, the addresses, and how changes are sent |
| [`database-and-api.md`](./docs/technical/database-and-api.md) | The tables, the API and the rules about the data |
| [`testing.md`](./docs/technical/testing.md) | The tests, and the temporary database |
| [`deployment.md`](./docs/technical/deployment.md) | What a merge to `main` does, and nginx |

`CLAUDE.md` is what Claude reads at the start of each session, and `TEMPLATE.md` the steps that it follows in a new copy.

Changes are made in a branch, and a pull request to `main` deploys them once it is merged.

Real data must never be committed. `.gitignore` excludes the `data` folder.
