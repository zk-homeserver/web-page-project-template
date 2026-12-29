"""An empty database for each test, in a schema of its own, so the rest of it stays as it is.

A module with tests imports its fixtures. Without the temporary PostgreSQL of
docs/technical/testing.md, that skips the tests of the module.
"""

import os

import pytest
from dotenv import load_dotenv

load_dotenv()

# A `.env` can have the real database
if os.getenv("DB_SERVER") != "localhost":
    pytest.skip("They need the temporary PostgreSQL in testing.md", allow_module_level=True)

os.environ["PGOPTIONS"] = "-c search_path=pytest -c timezone=UTC"

from app.shared import database  # noqa: E402


@pytest.fixture(scope="module", autouse=True)
def pool():
    with database.pool:
        yield
        execute("DROP SCHEMA pytest CASCADE")


@pytest.fixture(autouse=True)
def tables(pool):
    """Every test starts with empty tables."""
    execute("DROP SCHEMA IF EXISTS pytest CASCADE")
    execute("CREATE SCHEMA pytest")
    execute(database.SCHEMA)


def execute(query):
    with database.pool.connection() as connection:
        connection.execute(query)
