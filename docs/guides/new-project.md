# Start a new project

The template is a small working page with an example, which shows some data and can edit it. A project starts as a clone of it, so it can get later what is new in the template.

1. In `C:\personal\repositories`, clone it with the name of the new project, in lowercase with hyphens:

    ```powershell
    git clone --origin template https://github.com/zk-homeserver/web-page-project-template.git <new-project>
    ```

    Do not copy the folder, and do not use "Fork" or "Use this template" on GitHub. A copy and "Use this template" lose the history, and without it there are no updates. From a fork, GitHub would offer to send your changes to the template.

2. Open the new folder in Claude Code and describe the page. For example:

    > Set up this project. It is a page for ____. The data comes from ____. I want to see ____. The icon is ____.svg.

    Attach the icon as an SVG file, in a single color and with a transparent background, and a small sample of the real data if you can, because the tables depend on its exact format.

    The catalog, `http://homeserver/catalog/`, shows the parts that a page can have. Describe yours with the same names, such as "a List with a Search bar". [`components.md`](../styles/components.md) says when to use each one. They are where your page starts, and not its limit, so also say what you would like in another way.

    To have it done by the team of agents, start the message with `/project-manager`. [`team.md`](./team.md) explains how it works.

Claude then follows [`set-up.md`](../technical/set-up.md). When the page is ready, it gives you a list of what only you can do, with the steps in [`first-deployment.md`](./first-deployment.md).
