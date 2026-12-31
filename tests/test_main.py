"""The tests of the API, with an empty database for each one."""

from datetime import date
from uuid import uuid4

import pytest
from fastapi import HTTPException

# Before the application, because it checks that the database is the temporary one
from tests.shared.database import pool, tables  # noqa: F401

from app import main

# EXAMPLE: replace with the tests of this project's endpoints.


def save(day, value):
    main.save_entry(day, main.EntryInput(value=value))


def save_item(name, item_id=None):
    item_id = item_id or uuid4()
    main.save_item(item_id, main.ItemInput(name=name))
    return item_id


def test_overview():
    assert main.get_overview()["entries"] == 0
    save(date(2026, 1, 10), 10)
    save(date(2026, 3, 2), 50)
    assert main.get_overview() == {
        "entries": 2,
        "average": 30,
        "latest_day": date(2026, 3, 2),
        "latest": 50,
    }


def test_entry_is_added_replaced_and_deleted():
    first, second = date(2026, 3, 1), date(2026, 3, 2)
    save(first, 10)
    save(second, 20)
    save(second, 25)
    assert main.list_entries() == [{"day": second, "value": 25}, {"day": first, "value": 10}]
    assert main.list_entries(limit=1) == [{"day": second, "value": 25}]
    assert main.get_entry(second) == {"day": second, "value": 25}
    main.delete_entry(second)
    main.delete_entry(second)  # a phone can lose the answer, and send it again
    with pytest.raises(HTTPException):
        main.get_entry(second)
    assert main.list_entries() == [{"day": first, "value": 10}]


def test_items_keep_the_order_of_the_user():
    one, two, three = [save_item(name) for name in ["One", " Two ", "Three"]]
    assert [item["name"] for item in main.list_items()] == ["One", "Two", "Three"]
    main.order_items(main.ItemOrder(ids=[three, one, two]))
    save_item("Uno", one)
    assert [item["name"] for item in main.list_items()] == ["Three", "Uno", "Two"]
    main.delete_item(one)
    main.delete_item(one)  # a phone can lose the answer, and send it again
    assert [item["name"] for item in main.list_items()] == ["Three", "Two"]


def test_item_is_added_only_once():
    one = save_item("One")
    save_item("One", one)
    save_item("Two")
    assert [item["name"] for item in main.list_items()] == ["One", "Two"]


def test_item_is_done_and_not_done():
    one, two = save_item("One"), save_item("Two")
    assert [item["done"] for item in main.list_items()] == [False, False]
    main.save_item_done(two, main.ItemDone(done=True))
    main.save_item_done(two, main.ItemDone(done=True))
    save_item("Dos", two)
    assert main.list_items() == [
        {"id": one, "name": "One", "done": False},
        {"id": two, "name": "Dos", "done": True},
    ]
    main.save_item_done(two, main.ItemDone(done=False))
    assert [item["done"] for item in main.list_items()] == [False, False]
    main.delete_item(two)
    with pytest.raises(HTTPException):
        main.save_item_done(two, main.ItemDone(done=True))
