---
name: update-from-template
description: Brings what is new in the template to this project, with a merge in a branch of its own. Use it when the owner asks to update the project, or what is new in the template, and when they say yes to an update before a change.
---

# Update from the template

`docs/workflow.md` says what an update is, and which files belong to the project. It is not for the template itself.

## 1. See what is new

Start on an updated `main`, with nothing in `git status`.

```powershell
git fetch template
git log --oneline HEAD..template/main
git diff HEAD...template/main -- project/status.md
git diff HEAD...template/main -- app tests ':!*/shared/*'
```

- **The list of commits** is what the project does not have. If it is empty, say so and stop.
- **The new lines in "Finished"** of the status of the template say what changed, and what a project has to change in its own files.
- **The last one** is how the template changed its example for it. The pages of the project usually need the same.

If there is no remote called `template`, or Git says that there is no merge base, the project does not have the history of the template. Stop, and tell the owner.

## 2. Merge it

```powershell
git switch -c chore/update-from-template
git merge --no-ff --no-commit -X no-renames template/main
git rm -rfq --ignore-unmatch -- project README.md app tests ':!*/shared/*'
git restore --source=HEAD --staged --worktree -- project README.md app tests ':!*/shared/*'
git status
```

The merge usually says that there are conflicts, because the project replaced the example of the template. The next two commands leave all the files of the project as they were before it.

What is still in conflict after them is a file of the template that has something of the project. Take the version of the template, and add only that to it:

- **`compose.yaml` and `.env.sample`:** the name of the project, and its own variables.
- **`pyproject.toml`:** its own dependencies. Then `git checkout --theirs uv.lock` and `uv lock`, which adds them.
- **Any other file** was changed by the project, and `project/spec.md` says why. If the template already does the same, take its version, and delete it from `spec.md`.

Add them with `git add`, and compare the files of the template with the real ones:

```powershell
git diff --stat template/main -- '*/shared/*'
git diff --stat template/main -- . ':!project' ':!README.md' ':!app' ':!tests'
```

The first one shows nothing, and the second one only what is described above. Then commit the merge alone: `git commit -m "chore: update from the template"`.

## 3. Check it

**Without any conflict, a page can still be broken**, for example because a component has another name.

1. Run all the tests, as `docs/technical/testing.md` says. `test_page.py` finds a function that a page imports and has another name now, and `test_styles.py` a class or a color that does not exist any more. Neither finds a function that is used in another way.
2. Correct what the project needs in its own files, with what step 1 showed. Look for each old name in `app/` and `tests/`.
3. Open every page, and do parts 2 and 3 of the skill `check-page`, because a component can also look or work in another way. Look first at the ones that the `app/static/style.css` of the project changes, which are in the decisions of its `spec.md`.
4. If `Dockerfile` or the dependencies changed, test the image too.

Commit this apart from the merge.

## 4. Finish

1. Correct what is no longer true in `project/spec.md`, and write a line in "Finished" of `project/status.md`, with what the owner will notice. Commit it.
2. Push the branch, and give the owner the link to create the pull request, with its title and description. **Tell them to merge it with "Create a merge commit"**, and never with a squash or a rebase, or else the next update has conflicts.
3. Say what looks different now, and what was not tested. After the merge, a new session is better than this one, which still has the old documents and agents.
