# Deployment

[`first-deployment.md`](../guides/first-deployment.md) has the steps that are only needed once. `<name>` is the one of the project, such as `weather-station`.

```
browser ──► nginx container ──► <name> container ──► postgres container
            /<name>/            port 8000            port 5432
                    └─ proxy_network ─┘    └─ database_network ─┘
```

A push to `main` runs `.github/workflows/deploy.yaml` on the self-hosted runner, which is on the server. It builds the image there and recreates the container. The merge of a pull request is also a push to `main`. A push to another branch deploys nothing.

- **The image is always `<name>:latest`**, set with `image` in `compose.yaml`. Without that line, Compose names it `<name>-<name>`. Keep `--force-recreate` in the workflow: when a push does not change the application, Compose moves the name to the new image but keeps the old container, and `docker ps` then shows an ID instead of the name.
- The container loads all its variables from `~/secrets/<name>.env` on the server, through `env_file` in `compose.yaml`. Without that file, the deployment fails. GitHub secrets are not used.
- After a change in that file, the workflow has to run again. `docker restart` keeps the old values.
- Never print the file or its values: do not add `docker compose config`, `env` or `cat` of it to the workflow, and do not read it over `ssh`.
- If something fails, look at the run in the repository's Actions tab, then at `ssh zk@homeserver "docker logs --tail 50 <name>"`.

## The catalog of the template

The template is not deployed as an application, because it has no database. It only serves its [catalog](./testing.md#the-catalog), at `http://homeserver/template/`, so that the owner can open it on the phone while thinking about a page.

- **It is a container of its own**, called `template`, with nginx and the files of `app/static/shared/`. It needs no variables. Its files are in `catalog/`.
- **The owner updates it by hand**, because the repository of the template is public, and the runner of the server does not run its workflows. After a merge that changes the components, in the clone of the template on the server:

    ```bash
    git pull
    docker compose -f catalog/compose.yaml up -d --build --force-recreate
    ```

- **It shows what the clone had the last time that this was done.** For a branch, open it on the development PC.
- A project also has the folder `catalog/`, and nothing uses it there.

## nginx

Read `../nginx/README.md` before changing how the page is served or added to the home page. It has what the container and the page need, the steps in "Adding an application", and how nginx is deployed. Do not repeat any of it here: if something is missing, add it there.
