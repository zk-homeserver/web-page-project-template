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

The server makes backups automatically, so there is no need to copy the password anywhere else.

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

Every push to `main` then deploys the application, also the merge of a pull request. A push to another branch does not.

## 4. nginx

Follow [Adding an application](https://github.com/zk-homeserver/nginx#adding-an-application) in the `nginx` repository.
