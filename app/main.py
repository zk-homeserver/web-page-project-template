from contextlib import asynccontextmanager
from datetime import date, timedelta
from pathlib import Path
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.database import SCHEMA, connection_settings

STATIC_DIRECTORY = Path(__file__).parent / "static"

pool = ConnectionPool(
    kwargs={**connection_settings(), "row_factory": dict_row},
    min_size=1,
    max_size=4,
    check=ConnectionPool.check_connection,
    open=False,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    with pool:
        with pool.connection() as connection:
            connection.execute(SCHEMA)
        yield


app = FastAPI(title="Project Name", lifespan=lifespan)


@app.middleware("http")
async def revalidate_cache(request: Request, call_next):
    """Make browsers check for a new version, so a deployment is visible immediately."""
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-cache"
    return response


def fetch_all(query: str, parameters: dict | None = None) -> list[dict]:
    with pool.connection() as connection:
        return connection.execute(query, parameters).fetchall()


def get_filters(
    start: date, end: date, bucket: Literal["day", "week", "month"] = "day"
) -> dict:
    return {"start": start, "end": end, "bucket": bucket}


Filters = Annotated[dict, Depends(get_filters)]


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIRECTORY / "index.html")


@app.get("/api/status")
def get_status() -> dict:
    """The period that has data."""
    [period] = fetch_all("SELECT min(day) AS first_day, max(day) AS last_day FROM entry")
    return period


# EXAMPLE: replace with this project's queries, with one endpoint per section of the page.


def summarize(filters: dict) -> dict:
    [summary] = fetch_all(
        """
        SELECT count(*) AS days, sum(value) AS total, avg(value) AS average
        FROM entry
        WHERE day BETWEEN %(start)s AND %(end)s
        """,
        filters,
    )
    return summary


@app.get("/api/overview")
def get_overview(filters: Filters) -> dict:
    """Daily values averaged per bucket. Buckets without data are included as null."""
    points = fetch_all(
        """
        SELECT bucket::date AS day, avg(value) AS value
        FROM generate_series(
            date_trunc(%(bucket)s, %(start)s::timestamp),
            %(end)s::timestamp,
            ('1 ' || %(bucket)s)::interval
        ) AS bucket
        LEFT JOIN entry
            ON day BETWEEN %(start)s AND %(end)s
            AND date_trunc(%(bucket)s, day::timestamp) = bucket
        GROUP BY bucket
        ORDER BY bucket
        """,
        filters,
    )
    length = filters["end"] - filters["start"] + timedelta(days=1)
    previous = {**filters, "start": filters["start"] - length, "end": filters["end"] - length}
    return {
        "points": points,
        "summary": summarize(filters),
        "previous": summarize(previous),
    }


app.mount("/static", StaticFiles(directory=STATIC_DIRECTORY), name="static")
