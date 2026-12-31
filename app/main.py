"""The API of this project. shared/server.py has the rest of the web server."""

from datetime import date
from typing import Annotated
from uuid import UUID

from fastapi import HTTPException
from pydantic import BaseModel, FiniteFloat, PositiveInt, StringConstraints

from app.shared.database import change, change_existing, fetch_all
from app.shared.server import app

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
def list_entries(limit: PositiveInt = 50) -> list[dict]:
    """The latest entries."""
    return fetch_all(
        "SELECT day, value FROM entry ORDER BY day DESC LIMIT %(limit)s", {"limit": limit}
    )


@app.get("/api/entries/{day}")
def get_entry(day: date) -> dict:
    entries = fetch_all("SELECT day, value FROM entry WHERE day = %(day)s", {"day": day})
    if not entries:
        raise HTTPException(404, "This does not exist any more.")
    return entries[0]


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
