# project-name

A web dashboard for <the data>.

- **<Section>**: <what it shows>.

Once deployed, it is available at `http://homeserver/project-name/`.

## Setup

These steps are only needed once.

### 1. Database

Open the PostgreSQL CLI on the server with your admin user:

```shell
docker exec -it postgres psql -U <user>
```

Create the user and its database. `\password` asks for the password, which keeps it out of the history:

```sql
CREATE ROLE project_name LOGIN;
\password project_name
CREATE DATABASE project_name OWNER project_name;
```

The application creates its own tables when it starts.

### 2. GitHub

The repository needs access to the self-hosted runner, and these secrets in `Settings > Secrets and variables > Actions`:

| Secret   | Value                       |
| -------- | --------------------------- |
| `DB_UID` | `project_name`              |
| `DB_PWD` | The password from step 1    |

Every push to `main` then deploys the application.

### 3. nginx

In the `nginx` repository, add:

- the `location` in [`nginx/project-name.conf`](./nginx/project-name.conf) inside the `server` block of `default.conf`, and
- the link in [`nginx/home-page-card.html`](./nginx/home-page-card.html) at the end of `<main>` in `static/home_page.html`.

After deploying that repository, restart the container and check the configuration:

```shell
docker restart nginx && sleep 3 && docker exec nginx nginx -t
```

The restart is needed because `docker compose up` does not recreate a container when only the content of a mounted file changes.

## Import data

1. <How to get the data.>
2. Copy the files to the server:
    ```shell
    scp <files> zk@homeserver:~/data/project-name/
    ```
3. Select **Import** in the dashboard once the copy has finished.

An import replaces all existing data with the files in the folder, so keep every file there, not only the newest. It runs in a single transaction: if it fails, the previous data stays in place.

## How the numbers are calculated

- **Longer periods**: over 92 days the charts show weeks, and over two years they show months. Days without data are left out of the averages.
- **<Anything that is not obvious>**: <how it is calculated>.

## Development

Copy `.env.sample` to `.env`, fill in the values, and run:

```shell
uv run uvicorn app.main:app --reload
uv run pytest
```

| File                | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| `app/main.py`       | Web server and API                                   |
| `app/importer.py`   | Reads the data files and fills the database          |
| `app/schema.sql`    | Tables                                               |
| `app/static/`       | Page, styles and charts ([ECharts](https://echarts.apache.org), loaded from a CDN) |

Real data must never be committed. `.gitignore` excludes the `data` folder.
