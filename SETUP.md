# Setup

These steps are only needed once.

## 1. Environment file

The container reads its environment variables from `~/secrets/project-name.env` on the server. Create it there, with a new random password:

```shell
mkdir -p ~/secrets && chmod 700 ~/secrets
(umask 077 && set -C && cat > ~/secrets/project-name.env <<EOF
DB_SERVER=postgres
DB_DATABASE=project_name
DB_UID=project_name
DB_PWD=$(openssl rand -hex 24)
EOF
)
```

Only your user can read the file, and the command does not replace one that exists. To see the password, now or later:

```shell
cat ~/secrets/project-name.env
```

This is the only copy of the password, so include `~/secrets` in the backups of the server.

After changing the file, run the workflow again from the repository's Actions tab. Restarting the container is not enough to load the new values. A new password also has to be changed in PostgreSQL, with `\password project_name`.

## 2. Database

Open the PostgreSQL CLI on the server with your admin user:

```shell
docker exec -it postgres psql -U <user>
```

Create the user and its database. `\password` asks for the password, which keeps it out of the history. Enter the one in the environment file:

```sql
CREATE ROLE project_name LOGIN;
\password project_name
CREATE DATABASE project_name OWNER project_name;
```

The application creates its own tables when it starts.

## 3. GitHub

The repository needs access to the self-hosted runner. It does not need any secrets.

Every push to `main` then deploys the application.

## 4. nginx

In the `nginx` repository, add:

- the `location` in [`nginx/project-name.conf`](./nginx/project-name.conf) inside the `server` block of `default.conf`,
- the link in [`nginx/home-page-card.html`](./nginx/home-page-card.html) at the end of `<main>` in `static/home_page.html`, and
- a copy of [`app/static/favicon.svg`](./app/static/favicon.svg) as `static/icons/project-name.svg`.

Every push to `main` in that repository checks the configuration and recreates the container. If the configuration is not valid, the current container keeps running.
