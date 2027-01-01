---
name: check-page
description: The checks of a page of this project in a browser, after a step or before it is deployed. Use it to check a finished step or the whole page.
---

# Check the page

Use only the temporary database of the `test-database` skill, with made-up data. Open the application at `http://localhost:8000` in the browser of the app.

**A step** needs the first three parts, only for what it changed. **The final checks** need all of them.

## 1. Tests

- Run all of them, and check that none was skipped.
- No URL in the modules of `app/static/` starts with "/". It would work here and fail behind nginx. The tests find the usual ones, such as the one of `api()` or an `href`, but not one that is made in another way.

## 2. How it looks

At 375 px wide, and then with a wide window, in light and in dark mode:

- Nothing is wider than the screen: `document.documentElement.scrollWidth` is not more than `innerWidth`.
- With no data, with one item, and with many. With the longest names and the largest numbers.
- Each component of the template is the right one for what it shows, and looks like in the catalog, except in what `project/spec.md` says. What the project has of its own works as well as "A new component" in `docs/styles/components.md` asks. `test_styles.py` does not know the size of each part, so measure it if in doubt. Buttons have about 44 px, and the text of an input at least 16 px.
- There are no errors in the console, and no request failed.

## 3. How it is used

Do what the owner would do, with taps and the keyboard, and not only with requests to the API:

- **Add, change and delete** each thing. The page that is open shows the new data, without a reload.
- **Twice:** two fast taps on save add it only once.
- **Half typed:** a date typed digit by digit, an empty amount, or a "-". Nothing wrong is saved on the way.
- **Too soon:** change something and open another page at once. It shows the latest change.
- **Without connection:** save with the application stopped. The form stays open, with what was typed. Start it again and save: it is there only once.
- **Deleted but used:** delete something that something else uses, and open what used it.
- **Address:** a reload and the back button return to the same page, with its filters.

Then compare the numbers on the page with a query with `sql`.

## 4. Final checks

- Each sentence that this change added to `project/spec.md`, or corrected in it, is true. Go through them one by one. What the others say still works.
- "Final checks" in `project/plan.md`.
- The Docker image, if `docs/technical/testing.md` says that it has to be tested.
- In a project, the files of the template are as they were. The first command shows nothing, and the second one only the name of the project, its own variables and dependencies, and what `project/spec.md` lists:

    ```powershell
    git diff --stat template/main...HEAD -- '*/shared/*'
    git diff --stat template/main...HEAD -- . ':!project' ':!README.md' ':!app' ':!tests'
    ```

- In a new project, nothing is left of the example. "Deploy it" in `docs/technical/set-up.md` has the search.
- `git status` has no real data, `.env` or temporary files.

## Not possible here

Say that these were not checked, because only the owner can:

- An iPhone: if the keyboard opens, if dragging and swiping work, and how a dropdown or a date looks.
- The page without HTTPS. `localhost` hides the problem.
- The workflow and nginx, which have their first test on the server.

At the end, stop the application, and the database if you started it.
