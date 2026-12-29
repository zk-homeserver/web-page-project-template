# First deployment

These steps are only needed once for each project, in this order. `<name>` and `<database>` are its names, such as `weather-station` and `weather_station`. Claude gives you the commands with the real ones, when the page is ready or if you ask.

## 1. Environment file

The container reads its environment variables from `~/secrets/<name>.env` on the server. Create it there, with a new random password:

```shell
mkdir -p ~/secrets && chmod 700 ~/secrets
(umask 077 && set -C && cat > ~/secrets/<name>.env <<EOF
DB_SERVER=postgres
DB_DATABASE=<database>
DB_UID=<database>
DB_PWD=$(openssl rand -hex 24)
EOF
)
```

Only your user can read the file, and the command does not replace one that exists. To see the password, now or later:

```shell
cat ~/secrets/<name>.env
```

The server makes backups automatically, so there is no need to copy the password anywhere else.

After changing the file, run the workflow again from the repository's Actions tab. Restarting the container is not enough to load the new values. A new password also has to be changed in PostgreSQL, with `\password <database>`.

## 2. Database

Open the PostgreSQL CLI on the server with your admin user:

```shell
docker exec -it postgres psql -U <user>
```

Create the user and its database. `\password` asks for the password, which keeps it out of the history. Enter the one in the environment file:

```sql
CREATE ROLE <database> LOGIN;
\password <database>
CREATE DATABASE <database> OWNER <database>;
```

The application creates its own tables when it starts.

## 3. GitHub

1. Create a repository called `<name>` in the `zk-homeserver` organization. Leave it empty, without a README or a license.
2. Give it access to the self-hosted runner. It does not need any secrets.
3. In its settings, in "Pull Requests" of "General", leave only **"Allow merge commits"**. With a squash or a rebase, the next updates from the template would have conflicts, as [`workflow.md`](../workflow.md#updates-from-the-template) explains.

## 4. The first push

It deploys the application, so it needs the steps above. Claude can do it, if you say yes:

```powershell
git remote add origin https://github.com/zk-homeserver/<name>.git
git push -u origin main
```

From then on, every push to `main` deploys, also the merge of a pull request. A push to another branch does not.

The project now has two remotes: `origin` is its own repository, and `template` is only to get what is new there.

## 5. nginx

Follow [Adding an application](https://github.com/zk-homeserver/nginx#adding-an-application) in the `nginx` repository. Claude has already made its changes there, without a commit. Review them, commit and push, which deploys nginx.
