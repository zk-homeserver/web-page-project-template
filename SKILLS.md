# Skills to consider later

Skills from GitHub that could help [the team](./TEAM.md). **None of them is installed.** The list is from December 27, 2026, after reading only the start of each `SKILL.md`, without its other files. This file stays in the template, and is not copied to new projects.

## How to add one

1. Read all of its files, also the scripts. A skill is instructions that Claude follows, from somebody you do not know.
2. Copy only its folder to `.claude/skills/`. Do not install the whole collection: each skill uses some context in every session, and some contradict `CLAUDE.md`.
3. Remove what does not apply here.
4. To give it to an agent always, add its name to `skills` in the file of the agent. Without that, Claude decides when to use it.
5. Try it in one project. If nothing improves, remove it.

## Worth trying

| Skill | For | What it adds | Careful with |
| ----- | --- | ------------ | ------------ |
| [`grilling`](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) | Project manager | Asks in rounds, first what other decisions depend on, with a recommended answer | It asks a lot. `project-manager` already does the main part |
| [`design-postgres-tables`](https://github.com/timescale/pg-aiguide/tree/main/skills/design-postgres-tables) | Planner | Types, constraints and indexes, and common mistakes | Part of it is for much larger databases |
| [`systematic-debugging`](https://github.com/obra/superpowers/tree/main/skills/systematic-debugging) | Developer | Finds the cause before changing anything | |
| [`verification-before-completion`](https://github.com/obra/superpowers/tree/main/skills/verification-before-completion) | Developer, checker | Does not say that something works without having seen it | The agents already have a short version |
| [`fastapi`](https://github.com/fastapi/fastapi/tree/master/fastapi/.agents/skills/fastapi) | Developer | The official recommendations. It is already on this PC, in `.venv/Lib/site-packages/fastapi/.agents/skills/fastapi` | It recommends `fastapi[standard]`, which adds dependencies |
| [`web-design-guidelines`](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | Checker | A list of rules for a page, with the file and line of each problem | "Sizes" and "Colors" in `CLAUDE.md` count more |

## Only in some cases

| Skill | When | Careful with |
| ----- | ---- | ------------ |
| [`research`](https://github.com/mattpocock/skills/tree/main/skills/engineering/research) | If the researcher uses bad sources | It is very short, and the researcher already says almost the same |
| [`webapp-testing`](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) | To check pages outside the Claude app, such as in a terminal | It needs Playwright. In the app, the agents already have a browser |
| [`supabase-postgres-best-practices`](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices) | If a query is slow | Mostly about performance and large databases |
| [`writing-plans`](https://github.com/obra/superpowers/tree/main/skills/writing-plans) | To take ideas for `write-plan` | It commits after each step, and uses its own folders |
| [`skill-creator`](https://github.com/anthropics/skills/tree/main/skills/skill-creator) | To write or improve a skill, and measure if it helps | The Claude app may already have it |

## Not for this template

| Skill | Why not |
| ----- | ------- |
| [`frontend-design`](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | It looks for a different design for each page, and here all of them look the same |
| [`modern-python`](https://github.com/trailofbits/skills/tree/main/plugins/modern-python) | It adds tools that the project does not use |
| [`accessibility-engineering`](https://github.com/addyosmani/agent-skills/tree/main/skills/accessibility-engineering) | Its tools need Node |
| [`git-guardrails-claude-code`](https://github.com/mattpocock/skills/tree/main/skills/misc/git-guardrails-claude-code) | It only blocks a push from Bash, and not from PowerShell. The rules in `.claude/settings.json` do both |
