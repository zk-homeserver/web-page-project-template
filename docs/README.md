# Documents

How to work on a page, how it looks, and how it is built. They belong to the template, and are the same in every project. What is only about one project is in its folder [`project/`](../project/).

| Document | What it has |
| -------- | ----------- |
| [`workflow.md`](./workflow.md) | How a project is organized: who each file belongs to, the steps of a change, and the updates from the template |
| **Guides** | **Steps to follow by hand** |
| [`new-project.md`](./guides/new-project.md) | How to start a project from the template |
| [`first-deployment.md`](./guides/first-deployment.md) | What is needed once, before the first deployment |
| [`team.md`](./guides/team.md) | The team of agents, and how to work with it |
| **Styles** | **How a page looks, for anybody who describes or builds one** |
| `http://homeserver/template/` | The catalog: every part of a page, working, with its name |
| [`components.md`](./styles/components.md) | The same parts, and when to use each one |
| [`sizes.md`](./styles/sizes.md), [`colors.md`](./styles/colors.md) | Their sizes and colors |
| **Technical** | **How it works inside, mostly for who builds it** |
| [`set-up.md`](./technical/set-up.md) | How a clone of the template becomes a project, once |
| [`page.md`](./technical/page.md) | The modules, the addresses, and how changes are sent |
| [`database-and-api.md`](./technical/database-and-api.md) | The tables, the API and the rules about the data |
| [`testing.md`](./technical/testing.md) | The tests, the temporary database, and how to open the catalog of a branch |
| [`deployment.md`](./technical/deployment.md) | What a merge to `main` does, how to update the catalog on the server, and nginx |

[`CLAUDE.md`](../CLAUDE.md) is what Claude reads at the start of each session. It says which of these to read before each task.
