from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path
from typing import Annotated
from uuid import UUID

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from pydantic import BaseModel, FiniteFloat, StringConstraints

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


def change(query: str, parameters: dict) -> None:
    """A phone can lose the answer and send it again, so there can be nothing left to change."""
    with pool.connection() as connection:
        connection.execute(query, parameters)


def change_existing(query: str, parameters: dict) -> None:
    """For what only makes sense if it still exists."""
    with pool.connection() as connection:
        if connection.execute(query, parameters).rowcount == 0:
            raise HTTPException(404, "This does not exist any more.")


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIRECTORY / "index.html")


# EXAMPLE: replace with this project's queries, with one endpoint per section of the page.


@app.get("/api/overview")
def get_overview() -> dict:
    [overview] = fetch_all(
        """
        SELECT
            count(*) AS entries,
            avg(value) AS average,
            max(day) AS latest_day,
            (SELECT value FROM entry ORDER BY day DESC LIMIT 1) AS latest
        FROM entry
        """
    )
    return overview


@app.get("/api/entries")
def list_entries() -> list[dict]:
    """The latest entries."""
    return fetch_all("SELECT day, value FROM entry ORDER BY day DESC LIMIT 50")


class EntryInput(BaseModel):
    value: FiniteFloat


@app.put("/api/entries/{day}", status_code=204)
def save_entry(day: date, entry: EntryInput) -> None:
    """Add the entry of a day, or replace it."""
    change(
        """
        INSERT INTO entry (day, value)
        VALUES (%(day)s, %(value)s)
        ON CONFLICT (day) DO UPDATE SET value = excluded.value
        """,
        {"day": day, "value": entry.value},
    )


@app.delete("/api/entries/{day}", status_code=204)
def delete_entry(day: date) -> None:
    change("DELETE FROM entry WHERE day = %(day)s", {"day": day})


@app.get("/api/items")
def list_items() -> list[dict]:
    return fetch_all("SELECT id, name, done FROM item ORDER BY position, id")


class ItemInput(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class ItemDone(BaseModel):
    done: bool


class ItemOrder(BaseModel):
    ids: list[UUID]


# Before the next one, or else "order" would be read as an id.
@app.put("/api/items/order", status_code=204)
def order_items(order: ItemOrder) -> None:
    change_existing(
        """
        UPDATE item
        SET position = place.position
        FROM unnest(%(ids)s::uuid[]) WITH ORDINALITY AS place (id, position)
        WHERE item.id = place.id
        """,
        {"ids": order.ids},
    )


@app.put("/api/items/{item_id}", status_code=204)
def save_item(item_id: UUID, item: ItemInput) -> None:
    """Add an item at the end, or change the name of one that exists."""
    change(
        """
        INSERT INTO item (id, name, position)
        SELECT %(id)s, %(name)s, coalesce(max(position), 0) + 1 FROM item
        ON CONFLICT (id) DO UPDATE SET name = excluded.name
        """,
        {"id": item_id, "name": item.name},
    )


@app.put("/api/items/{item_id}/done", status_code=204)
def save_item_done(item_id: UUID, item: ItemDone) -> None:
    change_existing(
        "UPDATE item SET done = %(done)s WHERE id = %(id)s", {"id": item_id, "done": item.done}
    )


@app.delete("/api/items/{item_id}", status_code=204)
def delete_item(item_id: UUID) -> None:
    change("DELETE FROM item WHERE id = %(id)s", {"id": item_id})


app.mount("/static", StaticFiles(directory=STATIC_DIRECTORY), name="static")
