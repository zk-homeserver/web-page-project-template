# The team of agents

A guide for you, the owner. The team specifies, plans, builds and checks a page, and you only talk with the project manager.

## Start

Open the project in the Code tab of the Claude app, and type `/project-manager` with what you want:

> /project-manager A page for ____. The data comes from ____, and there is a sample in ____. I want to see ____. The icon is ____.svg.

For a new project, first copy the template, as `TEMPLATE.md` in `../web-page-project-template` says. For a long description, write it in a file such as `PROPOSAL.md`, and give its name:

> /project-manager Read PROPOSAL.md

Use the app and not a terminal, because the agents look at the page in the browser of the app.

The more you say about what you do every day, and what bothers you today, the fewer questions there are. You do not have to say how to build it.

| You want | Type |
| -------- | ---- |
| A new project, or a big change | `/project-manager` and what you want |
| A small change | `/project-manager` and the change. It skips the documents. For one line, ask without the team |
| To continue another day, or in a new session | `/project-manager continue`. What is done is in "Progress" of `PLAN.md` |
| Only ideas for something | `Use the designer agent to propose how to show ____` |
| Only a check | `Use the checker agent to check ____` |

## Who does what

| Agent | What it does | What it cannot do |
| ----- | ------------ | ----------------- |
| **Project manager** | Asks you, starts the others and brings you what they find. It is your own session, with the skill `project-manager` | |
| **Data analyst** | Studies your real data: its format, what is unusual, and how you use it | Use the web tools, and it is told to send nothing from the shell either |
| **Researcher** | Answers one question about something outside the project, with sources. Only if needed | Run commands or change files. It is told not to read `data/` |
| **Designer** | Proposes two or three ways to show something that the template does not have, with mockups | It is told not to change the application |
| **Planner** | Decides the database, the API and the steps | It is told to write only the plan |
| **Developer** | Builds one step at a time, with its tests | It is told not to commit or push |
| **Checker** | Looks for problems in the plan and in each step, and uses the page like you would | Use the tools to edit files, and it is told not to do it from the shell either. It only reports |

"It is told" means that it is only an instruction, and nothing blocks it.

## What happens, and when you are needed

| Part | What happens | What you do |
| ---- | ------------ | ----------- |
| 1. Specify | The data analyst reads your sample. The designer makes mockups, if something is new | Answer the questions. "Yes" accepts what is recommended. Choose from the mockups, ask for others, or mix them |
| **Stop** | `SPEC.md` is ready | **Read it, and approve it.** It says what the page does, and what is not included. A change here is much cheaper than later |
| 2. Plan | The planner writes `PLAN.md`, and the checker looks for gaps | |
| **Stop** | `PLAN.md` is ready | **Read the steps and what was decided, and approve it.** Say also if each step can be committed in a branch, without pushing it |
| 3. Build | For each step, a developer builds it and a checker uses it | Nothing, unless there is a question. After two rounds with problems, it asks you |
| 4. Finish | The checker does the final checks | Try it on the iPhone, and say what you do not like |
| **Stop** | Everything is ready | **Decide the commit and the push**, which deploys to the server |

The designer is used when you ask for something that the template does not have, such as a chart, or when there are very different ways to do it. If you want ideas and it was not used, ask for them.

## The files

| File | What it is | At the end |
| ---- | ---------- | ---------- |
| `SPEC.md` | What the page does. You approve it | Deleted |
| `PLAN.md` | How it is built, step by step, and what is done | Deleted |
| `design/` | The mockups | Deleted |
| `data/findings.md` | What the data analyst found, with real data | Stays on this PC, because Git ignores `data/` |

The agents do not see your conversation, only these files. So if you change your mind, tell the project manager, who corrects them, and not only the agent.

## The push asks you first

A push to `main` deploys, so `.claude/settings.json` has rules that make Claude ask you before each one:

```json
{
  "permissions": {
    "ask": [
      "Bash(git push *)",
      "Bash(git * push)",
      "Bash(git * push *)"
    ]
  }
}
```

- The first one is for a normal push, also together with other commands. The other two are for a push in another folder, such as `git -C ../nginx push`.
- Each one is there again with `PowerShell(...)`, because the rules of one shell do not count for the other.
- `ssh` and `scp` have the same rules, so Claude also asks before it connects to the server.
- **They also work in auto mode**, and count more than anything you allowed. To never allow a push from Claude, move the rules from `"ask"` to `"deny"`. Then you do it yourself in a terminal.
- Sometimes it asks without need, for example for a commit whose message has the word "push".
- They are a protection against mistakes, and not a wall: a push from inside a script is not seen. They also do not stop the application from connecting to the database of the server. For that, the skill `test-database` always uses the temporary one.

To have them in every project, also in the ones that already exist, copy the `permissions` part to `C:\Users\zk\.claude\settings.json`.

## Change the team

- **An agent** is a file in `.claude/agents/`, and **a skill** is a folder in `.claude/skills/`. They are plain text. Open a new session after a change, because an open one can still use the old text.
- **`model`**, at the top of an agent, is how capable and expensive it is: `opus` or `sonnet`. If the plans are good, try `sonnet` for the developer first.
- If the same problem appears twice, add a line about it: to `CLAUDE.md` if it is a rule of the project, to the skill `check-page` if it has to be checked, or to the agent if it is about how it works.
- Change it in the template too, so the next project has it. A project that already exists keeps its own copy.
- The team uses many more tokens than a normal conversation, because each agent reads the project again. For something small, ask without it.
