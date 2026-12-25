import subprocess
import sys
from contextlib import asynccontextmanager
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from typing import Annotated, Literal

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from psycopg.errors import UniqueViolation
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.database import SCHEMA, connection_settings
from app.importer import FILE_PATTERN, find_data_files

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
        # The importer runs inside this container, so it cannot have survived a restart.
        fail_running_import("Interrupted by a restart")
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


def fail_running_import(message: str) -> None:
    with pool.connection() as connection:
        connection.execute(
            "UPDATE import_run SET status = 'failed', message = %s, finished_at = now()"
            " WHERE status = 'running'",
            (message,),
        )


def run_importer(run_id: int) -> None:
    """Import in a separate process, which keeps the dashboard responsive."""
    result = subprocess.run([sys.executable, "-m", "app.importer", str(run_id)])
    if result.returncode != 0:  # for example, stopped by the system for using too much memory
        fail_running_import(f"The importer stopped unexpectedly (exit code {result.returncode})")


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIRECTORY / "index.html")


@app.get("/api/status")
def get_status() -> dict:
    """The data files, the latest import, and the period that has data."""
    modified_times = [file_path.stat().st_mtime for file_path in find_data_files()]
    [period] = fetch_all("SELECT min(day) AS first_day, max(day) AS last_day FROM entry")
    runs = fetch_all("SELECT * FROM import_run ORDER BY id DESC LIMIT 1")
    [imported] = fetch_all(
        "SELECT max(started_at) AS started_at FROM import_run WHERE status = 'done'"
    )
    return {
        "file_count": len(modified_times),
        "files_modified_at": (
            datetime.fromtimestamp(max(modified_times), UTC) if modified_times else None
        ),
        "last_run": runs[0] if runs else None,
        "imported_at": imported["started_at"],
        **period,
    }


@app.post("/api/import", status_code=202)
def start_import(background_tasks: BackgroundTasks) -> dict:
    if not find_data_files():
        raise HTTPException(404, f"There are no {FILE_PATTERN} files in the data folder")
    try:
        [run] = fetch_all("INSERT INTO import_run DEFAULT VALUES RETURNING id")
    except UniqueViolation:
        raise HTTPException(409, "An import is already running") from None
    background_tasks.add_task(run_importer, run["id"])
    return run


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
