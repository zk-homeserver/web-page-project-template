# project-name

A web dashboard for <the data>.

- **<Section>**: <what it shows>.

Once deployed, it is available at `http://homeserver/project-name/`.

To deploy it for the first time, follow [`SETUP.md`](./SETUP.md).

## Development

Copy `.env.sample` to `.env`, fill in the values, and run the commands below. On the server, the variables are in `~/secrets/project-name.env` instead.

```shell
uv run uvicorn app.main:app --reload
uv run pytest
```

| File                | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| `app/main.py`       | Web server and API                                   |
| `app/schema.sql`    | Tables                                               |
| `app/static/`       | Page, icon, styles and charts ([ECharts](https://echarts.apache.org), loaded from a CDN) |

Real data must never be committed. `.gitignore` excludes the `data` folder.
