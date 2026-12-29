# project-name

<One sentence: what this page shows, and where its data comes from.>

If `TEMPLATE.md` exists, this is a new copy of the template: follow that file first, unless you are an agent of the team with a task of your own, or this is the template itself, in the folder `web-page-project-template`.

## How we work

- **Ask before building** when the data, the sections or the way it is updated is unclear. Do not guess.
- **Keep it simple.** No new dependency, abstraction, option or service unless the task needs it.
- **Work in a branch**, unless the user asks for a change directly on `main`. Create it from an updated `main`, with the type of the change and a short name, such as `feat/summary-section`. Commit there only what belongs to the task, and push it, without asking: `git push -u origin feat/summary-section`.
- **Only the user merges to `main`**, with a pull request that they create on GitHub, because that deploys to the server immediately. Give them the link that the push shows, with a title and a short description for it. Never commit or push to `main`, push in another repository, or use `ssh`, unless they ask for it.
- **Commit messages** follow the Angular convention: `feat: add a summary section`. The type is `feat`, `fix`, `docs`, `refactor`, `perf` or `style`. The subject is imperative, starts in lowercase and has no final dot. If the reason is not obvious, it goes in the body.
- **Say what was not tested.** The Docker image can be tested on the development PC, but the workflow and the nginx configuration have their first real test on the server.

## Documents

**Before a task, read the documents of its row.** They have the rules, and this file does not repeat them. Read only the ones that the task needs.

| Before you | Read |
| ---------- | ---- |
| Change what the project does, or need to know why it is like that | [`docs/project.md`](docs/project.md) |
| Choose, describe or change what the page shows | [`docs/styles/components.md`](docs/styles/components.md) |
| Write or change any HTML or CSS, or propose something new | Also [`docs/styles/sizes.md`](docs/styles/sizes.md) and [`docs/styles/colors.md`](docs/styles/colors.md) |
| Change anything in `app/static/` | [`docs/technical/page.md`](docs/technical/page.md), and `components.md` |
| Change the tables, the API, or what the page sends to it | [`docs/technical/database-and-api.md`](docs/technical/database-and-api.md) |
| Run the tests or the application | [`docs/technical/testing.md`](docs/technical/testing.md) |
| Change the `Dockerfile`, `compose.yaml`, the workflow, nginx or the icon of the page | [`docs/technical/deployment.md`](docs/technical/deployment.md) |
| Postpone something, or start something that was postponed | [`docs/pending.md`](docs/pending.md) |

- `docs/styles/` is for everybody, `docs/technical/` is mostly for who builds, and `docs/guides/` has the steps that the user follows: `new-project.md`, `setup.md` and `team.md`.
- **Each thing is explained in one document**, and the others link to it. When a change makes one wrong, correct it in the same change. Write them for any reader, without "you" or "Claude", except the guides.
- **`docs/pending.md` is not a list of orders.** Do not start anything in it unless the user asks. Write in it when they ask, or offer it when something is left for later.
- `docs/guides/team.md` explains the agents in `.claude/`, which the user starts with `/project-manager`. While they work, `SPEC.md` says what the page does and `PLAN.md` how it is built.

## The template

This project started as a copy of `../web-page-project-template`, from its commit `<commit>`, and it keeps changing after it is deployed.

- **Follow the documents that are here.** They describe the code that is here. The ones of the template can already be about components that this project does not have, or has with another name.
- **Before adding or redesigning a part of the page, look at what is new in the template:**

    ```powershell
    git -C ../web-page-project-template log --oneline "<commit>..main" -- docs app/static .claude
    ```

- If something new is useful, propose it to the user, and bring the code and its document together. Once there is nothing left to bring, write the new commit above.
- A component that is in `components.md` and not in the code can be copied from the template.
- What would be useful in every project is proposed to the user for the template. Do not change the template from here.

## Always

These are the ones that are easy to break without noticing, for any task:

- **Never test with a database on `homeserver`.** A `.env` can point at the real one, so run the tests and the application as `testing.md` says.
- **Every URL of the page is relative.** One that starts with "/" works here and fails on the server.
- **Use the components, sizes and colors that exist**, and do not choose another value because it looks better.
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

One name in three forms, used the same way everywhere:

| Form           | Used for |
| -------------- | -------- |
| `project-name` | Repository, Compose service, container, Docker image (`project-name:latest`), URL path (`/project-name/`), icon on the home page (`project-name.svg`), environment file on the server (`~/secrets/project-name.env`) |
| `project_name` | Database, database user |
| `Project Name` | Page title, home page card, workflow name |
