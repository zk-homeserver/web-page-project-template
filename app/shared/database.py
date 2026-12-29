"""The database: its settings, its connections, and the functions to read and change what it has."""

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import HTTPException
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

load_dotenv()

SCHEMA = (Path(__file__).parents[1] / "schema.sql").read_text(encoding="utf-8")


def connection_settings() -> dict[str, str]:
    return {
        "host": os.environ["DB_SERVER"],
        "dbname": os.environ["DB_DATABASE"],
        "user": os.environ["DB_UID"],
        "password": os.environ["DB_PWD"],
    }


pool = ConnectionPool(
    kwargs={**connection_settings(), "row_factory": dict_row},
    min_size=1,
    max_size=4,
    check=ConnectionPool.check_connection,
    open=False,
)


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
