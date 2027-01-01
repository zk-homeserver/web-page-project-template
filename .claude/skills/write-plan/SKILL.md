---
name: write-plan
description: The structure of project/plan.md, the document that a developer follows to build a new project or a big change, once the owner approved it in project/spec.md. Use it when writing or correcting a plan.md.
---

# Write plan.md

It is for a developer who knows the language and has the repository, but was not in any conversation. **Write what was decided and cannot be seen in the code, with the reason if it is surprising.** Without the reason, somebody will "correct" it. Do not repeat `CLAUDE.md`, `spec.md` or the documents in `docs/`: link to the section.

It is only about this change, and is deleted before the merge. What somebody has to know later goes in `spec.md`.

Use these sections, and leave out the ones that do not apply.

## Progress

A list with a checkbox for each step. The project manager marks them, and notes what the next step has to know.

## 1. Before you start

- What is **not** included in this change, and the mockup that the owner chose, with its file in `project/design/` and its letter.
- What to read, and what this plan does in another way than `CLAUDE.md` or the documents in `docs/`, with the reason.
- The rules that can never be broken, such as "an entry can never be added twice", and what would happen.
- Finished projects with parts to copy, and exactly which file or function. Only how they work: the look starts from the components, and from what `spec.md` says.

## 2. Database

- Each table in SQL, with its constraints, and a sentence for what a constraint does not say.
- What happens to what is deleted but still used.
- For a table that is already deployed, the `ALTER TABLE` statements, what happens to the rows that exist, and how to try it with a copy of the old schema.

## 3. API

- Each endpoint: its method and address, what it receives, what it returns with an example, and each error with the message that the user reads.
- What happens when the same request arrives twice, because a phone loses its connection.
- The calculations that can be done in two ways, with an example in numbers.

## 4. Page

Only what `spec.md` does not say: which module has each part, the component that each one uses, by its name, any new one, what is loaded when, and what a browser or an iPhone does differently.

## 5. Steps

Between 3 and 9 steps, in an order in which each one leaves something that works and can be checked. Each has:

- what to build, and in which files,
- the cases to test, one by one, including the unusual ones: empty, repeated, deleted but still used, sent twice, on the 31st, in the future,
- **Done when:** something that another person can check without asking. "The form works" is not. "With the application stopped, the form stays open with what was typed" is.

Usually: the database and the API with all their tests, the parts that several pages use, one step per page, and the import. For the first version of a project, include what `docs/technical/set-up.md` says in "The first version", such as replacing the example, and nginx.

## 6. Import

If there is data to import: what each column is, by position, how the unusual rows are handled, and the totals that prove that it is right. The script goes in `data/` and is never committed.

## 7. Final checks

Only what is specific to this project. The `check-page` skill has the rest. Say what only the owner can check.

## 8. Deployment

What this change needs besides the merge, such as a new variable on the server. For the owner, in order, with the exact commands, and how to go back if something fails.

## Before you finish

- Read again what changes in `spec.md`, and find the step that builds each sentence.
- Check that no step changes a file of the template, which `docs/workflow.md` lists. If one has to, ask.
- Search the plan for "should", "probably", "etc." and "as needed". Each one hides a decision.
- Check that every file, function and column that you mention exists, or is created by an earlier step.
