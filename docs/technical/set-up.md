# Set up a new project

How a clone of the template becomes a project. An agent does it once, before building the page. The owner makes the clone as [`new-project.md`](../guides/new-project.md) says, and `project/status.md` says if this was already done.

## 1. Git

`git remote -v` has to show the template with the name `template`.

- If its name is `origin`, change it: `git remote rename origin template`.
- If it shows nothing, or something else, the folder does not have the history of the template and cannot get its updates. Tell the owner, and start again with a clone.

Then make it impossible to push to the template by mistake:

```powershell
git remote set-url --push template no-push
git branch --unset-upstream
```

Until the first deployment there is nothing to protect, so work on `main`, commit without asking, and push nothing.

## 2. Ask

Ask about whatever the request and the sample do not answer, all at once, before anything else. Only the name is for the set-up, and the rest is for the first version:

- **Name:** the three forms in "Names" of `CLAUDE.md`. Suggest them from the name of the folder.
- **Data:** where it comes from, its format and size, how it gets to the database, and if it is also edited in the page.
- **Page:** what the main page shows, which other pages there are, and which of them go in the menu of the admin button.
- **Icons:** the one of the page, and the ones for its buttons that are not in `app/static/shared/icons/`. They are SVG files, in a single color and with a transparent background.
- **Time zone:** only if the data is in UTC or has offsets.

## 3. The names

| File | Replace | With |
| ---- | ------- | ---- |
| `compose.yaml` | `project-name`, 4 times | `<name>` |
| `.env.sample` | `project_name` | `<database>` |
| `app/static/app.js` | `Project Name` | `<title>` |

## 4. The folder `project/`

It is about the template, so write it again for the project, as [`workflow.md`](../workflow.md#the-folder-project) says:

- **`status.md`:** the three names, the date of today in "Set up", "not yet" in "Deployed", "the first version" in "Now", and nothing in "Finished".
- **`spec.md`:** the title of the project and the sections, still empty. They are written with the first version.
- **`pending.md`:** delete what is below "Ideas" and "Explained". Keep the two headings and the text above them.
- **`README.md`**, next to `CLAUDE.md`: what the page is for, that it is at `http://homeserver/<name>/` once deployed, and the links and the last sentences that it already has.

Then commit it, as `chore: set up the project`. From here on, the project is set up, and what is above is never done again.

## 5. The first version

It has the [steps of any change](../workflow.md#the-steps-of-a-change), on `main`. So it starts with `spec.md`, which the owner approves before anything is built. It also has these.

### Replace the example

The example has a table called `entry`, with one value per day, and one called `item`, with a list to put in order. The main page has some tiles, and the items with a checkbox. "Entries" has a list with a form, and the admin menu has "Items", to add, change and order them, and "Styles". What is specific to it is marked with `EXAMPLE`. Replace it with what `spec.md` says, and remove the marks:

| File | What it has |
| ---- | ----------- |
| `app/schema.sql` | The tables |
| `app/main.py` | The endpoints |
| `app/static/app.js` | The title, and which pages there are, in the tabs and in the admin menu |
| `app/static/overview.js`, `entries.js` and `items.js` | The pages |
| `app/static/favicon.svg` | The icon of the page. Keep the name of the file |
| `tests/test_main.py` | The tests of the endpoints. Keep the import of `tests/shared/database.py` |
| `tests/made-up-data.sql` | Data to look at the page |

- **Without tabs, or without admin pages**, leave them out of `app.js`. What is only for them is then not shown.
- **"Styles" stays in the admin menu until the page is built**, to see which components there are. Then remove it from `app.js`, with its import.
- **What is in the folders called `shared` stays as it is**, also what the page does not use. It belongs to the template.

### Test it

Follow [`testing.md`](./testing.md). Check the page with and without data, in light and dark mode, and in a narrow window.

### Add it to nginx

Follow "Adding an application" in `../nginx/README.md`, without committing.

### Deploy it

1. Look for what is left of the example. This has to show nothing:

    ```powershell
    git grep -nE "EXAMPLE|project-name|project_name|Project Name" -- ":!docs/technical/set-up.md"
    ```

2. In `status.md`, write the date of today in "Deployed", "nothing" in "Now", and the first version in "Finished", which is true as soon as it is pushed. Commit it.
3. Give the owner the steps of [`first-deployment.md`](../guides/first-deployment.md), with the real names in the commands. Offer to do the first push, and wait for a yes: it deploys, and does not work without the steps before it.
