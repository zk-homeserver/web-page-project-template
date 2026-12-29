# Start a new project

The template is a small working page with an example, which shows some data and can edit it.

1. In `C:\personal\repositories`, copy the template with the name of the new project, in lowercase with hyphens:

    ```powershell
    robocopy web-page-project-template <new-project> /E /XD .git .venv data __pycache__ .pytest_cache .ruff_cache /XF .env settings.local.json
    ```

2. Open the new folder in Claude Code and describe the page. For example:

    > Set up this project from the template. It is a page for ____. The data comes from ____. I want to see ____. The icon is ____.svg.

    Attach the icon as an SVG file, in a single color and with a transparent background, and a small sample of the real data if you can, because the tables depend on its exact format.

    [`components.md`](../styles/components.md) has the parts that a page can have, to describe it with the same words.

    To have it done by the team of agents, start the message with `/project-manager`. [`team.md`](./team.md) explains how it works.

Claude then follows `TEMPLATE.md`. At the end it gives you a list of what only you can do, with the steps in [`setup.md`](./setup.md).
