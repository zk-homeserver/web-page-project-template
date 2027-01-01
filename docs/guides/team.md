# The team of agents

A guide for you, the owner. The team specifies, plans, builds and checks a page, and you only talk with the project manager.

## Start

Open the project in the Code tab of the Claude app, and type `/project-manager` with what you want:

> /project-manager A page for ____. The data comes from ____, and there is a sample in ____. I want to see ____. The icon is ____.svg.

For a new project, first clone the template, as [`new-project.md`](./new-project.md) says. For a long description, write it in a file such as `project/proposal.md`, and give its name:

> /project-manager Read project/proposal.md

Use the app and not a terminal, because the agents look at the page in the browser of the app.

The more you say about what you do every day, and what bothers you today, the fewer questions there are. You do not have to say how to build it.

| You want | Type |
| -------- | ---- |
| A new project, or a big change | `/project-manager` and what you want |
| A small change | `/project-manager` and the change. It skips the plan. For one line, ask without the team |
| To continue another day, or in a new session | `/project-manager continue`. "Now" in [`status.md`](../../project/status.md) says where it is |
| What is new in the template | `/update-from-template`, without the team |
| Only ideas for something | `Use the designer agent to propose how to show ____` |
| Only a check | `Use the checker agent to check ____` |
| To write down something for later | Write it in [`pending.md`](../../project/pending.md), also while the team is working. Or ask: `Add to pending: ____` |
| To start something that was pending | `/project-manager` and its name in `pending.md` |

[`components.md`](../styles/components.md) has the parts that a page can have, to ask for them with the same words.

## Who does what

| Agent | What it does | What it cannot do |
| ----- | ------------ | ----------------- |
| **Project manager** | Asks you, starts the others and brings you what they find. It is your own session, with the skill `project-manager` | |
| **Data analyst** | Studies your real data: its format, what is unusual, and how you use it | Use the web tools, and it is told to send nothing from the shell either |
| **Researcher** | Answers one question about something outside the project, with sources. Only if needed | Run commands or change files. It is told not to read `data/` |
| **Designer** | Proposes two or three ways to show something that the template does not have, or does not do well for this project, with mockups | It is told not to change the application |
| **Planner** | Decides the database, the API and the steps | It is told to write only the plan |
| **Developer** | Builds one step at a time, with its tests | It is told not to commit or push |
| **Checker** | Looks for problems in the plan and in each step, and uses the page like you would | Use the tools to edit files, and it is told not to do it from the shell either. It only reports |

"It is told" means that it is only an instruction, and nothing blocks it.

## What happens, and when you are needed

| Part | What happens | What you do |
| ---- | ------------ | ----------- |
| 1. Specify | The data analyst reads your sample. The designer makes mockups, if something is new | Answer the questions. "Yes" accepts what is recommended. Choose from the mockups, ask for others, or mix them |
| **Stop** | `spec.md` says what the page will do | **Read what changes in it, and approve it.** You also get what is not included. A change here is much cheaper than later |
| 2. Plan | The planner writes `plan.md`, and the checker looks for gaps | |
| **Stop** | `plan.md` is ready | **Read the steps and what was decided, and approve it** |
| 3. Build | For each step, a developer builds it and a checker uses it. Each finished step is committed and pushed to a branch, which deploys nothing | Nothing, unless there is a question. After two rounds with problems, it asks you |
| 4. Finish | The checker does the final checks | Try it on the iPhone, and say what you do not like |
| **Stop** | Everything is ready | **Create the pull request on GitHub, and merge it**, which deploys to the server. For a new project, say yes to the first push to `main` |

A page starts from the parts of the template, and has its own where they are not the best for it. Say it when you would like something in another way: that you prefer it is enough.

The designer is used when the template does not have something, such as a chart, or does not do it well, or when there are very different ways to do it. If you want ideas and it was not used, ask for them.

## The files

They are in [`project/`](../../project/), and [`workflow.md`](../workflow.md#the-folder-project) explains each one. There are two more:

| File | What it is |
| ---- | ---------- |
| `project/proposal.md` | What you asked for, if you wrote it in a file. Once `spec.md` is approved, you can delete it |
| `data/findings.md` | What the data analyst found, with real data. It stays on this PC, because Git ignores `data/` |

The agents do not see your conversation, only the files. So if you change your mind, tell the project manager, who corrects them, and not only the agent.

## Later changes

A project is not finished when it is deployed. Ask for the next change in the same way, for example a month later:

- `spec.md` says what the project does today and why, so the agents know what they are changing.
- If the template has something new, they propose to bring it first. That is a change of its own, with a pull request that you merge with **"Create a merge commit"**.
- They work in a new branch, with a new plan, and you merge it.

## Pushing to a branch, and to `main`

The agents push to a branch without asking, and it deploys nothing. A push to `main` deploys, so it asks you first. The rules are in [`.claude/settings.json`](../../.claude/settings.json), which every project has:

- **`allow` is only for a branch with a "/" in its name**, such as `git push -u origin feat/summary-section`.
- **`ask` counts more than `allow`.** It is for a push that names `main`, or `HEAD`, which can be `main`, or that does not say the branch. Also for one with an option such as `--force`, and for one in another folder, such as `git -C ../nginx push`.
- The rules of one shell do not count for the other, so each one is there twice, with `Bash(...)` and with `PowerShell(...)`.
- `ssh` and `scp` also ask, so Claude does not connect to the server without you.
- **The `ask` rules also work in auto mode.** To never allow one of them, move it from `"ask"` to `"deny"`. Then you do it yourself in a terminal.
- Sometimes it asks without need, for example for a branch such as `fix/maintenance`, which has "main" in its name, or for a commit whose message has the word "push".
- They are a protection against mistakes, and not a wall: a push from inside a script is not seen. They also do not stop the application from connecting to the database of the server. For that, the skill `test-database` always uses the temporary one.

To have them in every folder, also in one that is not a project, copy the `permissions` part to `C:\Users\zk\.claude\settings.json`.

## Change the team

- **An agent** is a file in `.claude/agents/`, and **a skill** is a folder in `.claude/skills/`. They are plain text. Open a new session after a change, because an open one can still use the old text.
- **They belong to the template**, so change them there. Each project gets them with its next update.
- **`model`**, at the top of an agent, is how capable and expensive it is: `opus` or `sonnet`. If the plans are good, try `sonnet` for the developer first.
- If the same problem appears twice, add a line about it: to `project/spec.md` if it is only about one project. If it is for all of them, in the template: to its document in `docs/`, to `CLAUDE.md` if it is for every task, to the skill `check-page` if it has to be checked, or to the agent if it is about how it works.
- The team uses many more tokens than a normal conversation, because each agent reads the project again. For something small, ask without it.
