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

## nginx

Read `../nginx/README.md` before changing how the page is served or added to the home page. It has what the container and the page need, the steps in "Adding an application", and how nginx is deployed. Do not repeat any of it here: if something is missing, add it there.
