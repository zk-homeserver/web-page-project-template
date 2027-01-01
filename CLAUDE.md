# Web page project

A small web page for one person, used mostly on a phone. This file belongs to the template, and is the same in every project. What is only about this one is in `project/`, which starts with its status:

@project/status.md

**What the status says that is done is not done again.** If this is a new project that is not set up, follow [`docs/technical/set-up.md`](docs/technical/set-up.md) first, unless you are an agent of the team with a task of your own.

## How we work

- **Ask before building** when the data, the sections or the way it is updated is unclear. Do not guess.
- **Keep it simple.** No new dependency, abstraction, option or service unless the task needs it.
- **Work in a branch**, unless the user asks for a change directly on `main`. Create it from an updated `main`, with the type of the change and a short name, such as `feat/summary-section`. Commit there only what belongs to the task, and push it, without asking: `git push -u origin feat/summary-section`. Only a new project is built on `main`, without pushing, until its first deployment.
- **Only the user merges to `main`**, with a pull request that they create on GitHub, because that deploys to the server immediately. Give them the link that the push shows, with a title and a short description for it. Never commit or push to `main`, push in another repository, or use `ssh`, unless they ask for it.
- **Commit messages** follow the Angular convention: `feat: add a summary section`. The type is `feat`, `fix`, `docs`, `refactor`, `perf` or `style`, and `chore` for the set-up and the updates from the template. The subject is imperative, starts in lowercase and has no final dot. If the reason is not obvious, it goes in the body.
- **Say what was not tested.** The Docker image can be tested on the development PC, but the workflow and the nginx configuration have their first real test on the server.

## Who each file belongs to

- **The project:** `project/`, `README.md`, and everything in `app/` and `tests/` that is not in a folder called `shared`.
- **The template:** everything else, such as the folders called `shared`, `docs/`, `.claude/` and this file. **Do not change them in a project**, or its updates from the template would have conflicts. Propose the change to the user for the template. In the template itself, they are what is changed.

[`docs/workflow.md`](docs/workflow.md) has the few exceptions, and how a project gets what is new in the template.

## Documents

**Before a task, read the documents of its row.** They have the rules, and this file does not repeat them. Read only the ones that the task needs.

| Before you | Read |
| ---------- | ---- |
| Start or finish a change, or write anything in `project/` | [`docs/workflow.md`](docs/workflow.md) |
| Change what the project does, or need to know why it is like that | [`project/spec.md`](project/spec.md) |
| Choose, describe or change what the page shows | [`docs/styles/components.md`](docs/styles/components.md) |
| Write or change any HTML or CSS, or propose something new | Also [`docs/styles/sizes.md`](docs/styles/sizes.md) and [`docs/styles/colors.md`](docs/styles/colors.md) |
| Change anything in `app/static/` | [`docs/technical/page.md`](docs/technical/page.md), and `components.md` |
| Change the tables, the API, or what the page sends to it | [`docs/technical/database-and-api.md`](docs/technical/database-and-api.md) |
| Run the tests or the application | [`docs/technical/testing.md`](docs/technical/testing.md) |
| Change the `Dockerfile`, `compose.yaml`, the workflow, nginx or the icon of the page | [`docs/technical/deployment.md`](docs/technical/deployment.md) |
| Postpone something, or start something that was postponed | [`project/pending.md`](project/pending.md) |

- `docs/styles/` is for everybody, `docs/technical/` is mostly for who builds, and `docs/guides/` has the steps that the user follows.
- **Each thing is explained in one document**, and the others link to it. When a change makes one wrong, correct it in the same change, or propose it for the template if it is one of its files. Write them for any reader, without "you" or "Claude", except the guides.
- **`project/pending.md` is not a list of orders.** Do not start anything in it unless the user asks. Write in it when they ask, or offer it when something is left for later.
- `docs/guides/team.md` explains the agents in `.claude/`, which the user starts with `/project-manager`.

## Always

These are the ones that are easy to break without noticing, for any task:

- **Never test with a database on `homeserver`.** A `.env` can point at the real one, so run the tests and the application as `testing.md` says.
- **Every URL of the page is relative.** One that starts with "/" works here and fails on the server.
- **Start from the template, then build around it.** First look for what is needed in its components, sizes and colors, and use them when they do it well. When they do not, the project makes [its own](docs/styles/components.md#a-new-component), in its own files, and `project/spec.md` says why. A test finds what was replaced without saying it, also before an agent finishes. Never change the test so that it passes.
- **Check the page at 375 px wide**, in light and dark mode. It is used on a phone.
- **Real data and passwords are never committed.** On the server, passwords are only in `~/secrets`. Here, data goes in `data/` and passwords in `.env`, which `.gitignore` and `.dockerignore` both exclude. Before each commit, check that `git status` shows neither.

## Stack

Python 3.14 with `uv`, FastAPI, Uvicorn, psycopg 3 (with its pool) and python-dotenv, with pytest for the tests. PostgreSQL 16. Plain HTML, CSS and JavaScript modules, with no framework and no build step.

## Environments

**Development PC:** Windows 11, PowerShell, `uv` and Docker Desktop, which has to be open. There is no Node and no GitHub CLI.

**Server:** Ubuntu Server, reached with `ssh zk@homeserver`, only on the home network or Tailscale. It has 4 GB of RAM and a slow processor, so keep memory use low. It only has HTTP.

**Backups:** the server already makes them automatically. Do not add a backup step to a plan, a command to the documentation or a reminder to the user, not even when the database is the only place that has the data.

| Related repository | What it has |
| ------------------ | ----------- |
| `../nginx`         | The reverse proxy and the home page of the server. Its `README.md` is the only guide about them |
| `../postgres`      | The database server |

## Names

Each project has one name in three forms, used the same way everywhere. The status has the real ones, and the documents write them like this:

| Form         | Example           | Used for |
| ------------ | ----------------- | -------- |
| `<title>`    | `Weather Station` | Main title of the page, card on the home page |
| `<name>`     | `weather-station` | Repository and folder, Compose service, container, Docker image (`<name>:latest`), URL path (`/<name>/`), icon on the home page (`<name>.svg`), environment file on the server (`~/secrets/<name>.env`) |
| `<database>` | `weather_station` | Database, database user |
