# Workflow

How a project is organized: who each file belongs to, the folder that says what the project does and which step it is on, how a change is made, and how a project gets what is new in the template.

## Who each file belongs to

**Every file belongs either to the template or to the project, and never to both.** This is what lets a project receive the changes of the template with Git, without conflicts in its own pages.

| Belongs to | Files |
| ---------- | ----- |
| The project | The folder `project/`, `README.md`, and everything in `app/` and `tests/` that is not in a folder called `shared` |
| The template | Everything else: the folders called `shared`, `docs/`, `.claude/`, `CLAUDE.md`, and the other files next to it |

- **A project does not change a file of the template.** What has to be different is proposed to the owner for the template, and arrives with the next [update](#updates-from-the-template). If it cannot wait, the owner decides if the project changes it too. It is then listed in `spec.md` until the template has it.
- **Four files of the template have something of the project, which an update keeps:** `compose.yaml` and `.env.sample` have its name, and any variable of its own. `pyproject.toml` and `uv.lock` have any dependency of its own.
- **A project starts from the template and builds around it.** What it has [of its own](./styles/components.md#a-new-component), such as a chart, or a component that it does in another way, is in its own files, and is described in `spec.md` and not in `docs/`.
- **In the template itself**, `project/` and `README.md` are about the template, and what a project replaces in `app/` and `tests/` is a small example. Nothing in a folder called `shared` depends on that example, not even a test, because no project has it.

## The folder `project/`

| File | What it has | How long it stays |
| ---- | ----------- | ----------------- |
| [`status.md`](#statusmd) | The step that the project is on | Always |
| [`spec.md`](#specmd) | What the project does, and why it is like that | Always |
| [`pending.md`](#pendingmd) | What comes later | Always |
| [`plan.md`](#planmd) | How the change that is being built is made | Only while it is built |
| `design/` | The mockups of that change | Only while it is built |

They are committed, so they never have real data. That goes in `data/`, which Git ignores.

### `status.md`

It is the first thing that an agent reads, because `CLAUDE.md` includes it. So it is short, and has only this:

```markdown
# Status

- **Project:** Weather Station, `weather-station`, `weather_station`
- **Set up:** yes, on Jan 4, 2027
- **Deployed:** yes, since Jan 9, 2027
- **Now:** "Summary section", in `feat/summary-section`. Step 3 of 5 of `plan.md`

## Finished

One line for each finished change, the newest first. Git has the details.

- Jan 9, 2027: the first version.
```

- **What it says that is done is not done again**, and what only serves for it is not read: `set-up.md` in a project that is set up, or a step of the plan that is finished.
- **"Now"** has the change, its branch, and where it is: what is being written, what the owner has to approve, the step of the plan, or that only the merge is missing. Without a change, it is "nothing".
- On `main` it does not know about a change that was not merged yet. `git branch --no-merged main` shows if there is one.

### `spec.md`

What somebody needs to know before changing the project, and cannot see in the code. It has these sections:

| Section | What it says |
| ------- | ------------ |
| Purpose | Who uses the page, for what, and how often |
| Words | The ones with a meaning of their own in this project |
| Pages | Each page, and what can be done in it |
| Data | Where it comes from, how it gets to the database, and the rules that can never be broken |
| Decisions | What was decided, with its date and its reason. Also what was left out on purpose, and each [component of its own](./styles/components.md#a-new-component) |
| Changes to the template | Only if there are any: the files of the template that the project changed, and why |

- **It always describes the present**, as if it had always been like that. It has no versions, and nothing about what will come. A sentence that stops being true is corrected or deleted, and Git keeps the old one.
- **On `main` it says what the project does today.** In the branch of a change, it says what the project does once that branch is merged. So a change starts here, and what the owner approves is the difference: `git diff main -- project/spec.md`.
- It says what the project does, and not how it is built, which is in the code and in [`docs/technical/`](./technical/). The exception is what [the tests accept](./technical/testing.md#what-is-checked-about-the-styles) for what replaces a part of the template, which is added as soon as it is known.

### `pending.md`

Ideas, and what was already discussed and is not built yet. The file explains how to write in it. Nothing in it is started until the owner asks.

### `plan.md`

The steps of the change that is being built, and only of that one. The skill `write-plan` has its structure.

- **A new change never adds steps to a finished plan.** It has a plan of its own, so there is nothing to skip.
- It is deleted before the merge, with `design/`. What somebody has to know later goes in `spec.md`.

## The steps of a change

1. **Choose** one thing, from `pending.md` or new, and create a branch for it, as `CLAUDE.md` says.
2. **Specify it:** change `spec.md`. The owner approves the difference.
3. **Plan it:** write `plan.md`. The owner approves it.
4. **Build it**, one step at a time. After each one, "Now" in `status.md` says which one is next.
5. **Finish it:** check everything, delete `plan.md` and `design/`, delete it from `pending.md`, and write its line in `status.md`, with "nothing" in "Now".
6. **Merge it:** the owner does it with a pull request, which also deploys it.

A small change, which fits in a few sentences, has no plan. It still corrects `spec.md` if something there is no longer true.

A new project has the same steps. Before them, [`set-up.md`](./technical/set-up.md) turns the clone into a project, once. Until the first deployment there is nothing to protect, so its first version is built on `main`, without a branch.

## Updates from the template

A project starts as a clone of the template, so it has its history, and the template is one of its remotes. An update is a merge of the template into the project. Git knows what the project already has, and brings only the rest: the shared components, the documents and the agents.

- **The owner asks for it** with `/update-from-template`. An agent proposes it before a change, if there is something new. The [skill](../.claude/skills/update-from-template/SKILL.md) has the commands.
- **It is a change of its own**, with its branch and its pull request, and never in the middle of another one.
- **It can break a page without any conflict**, for example if a component has another name now. So the tests and every page are checked, and what the pages need is changed in the same branch.
- **Its pull request is merged with "Create a merge commit".** With a squash or a rebase, Git forgets what the project already has, and the next update brings all of it again, with conflicts. [`first-deployment.md`](./guides/first-deployment.md#3-github) says how to leave only that button.

What would be useful in every project goes the other way: it is proposed to the owner, changed in the template, and arrives with the next update.
