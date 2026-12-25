import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

SCHEMA = (Path(__file__).parent / "schema.sql").read_text(encoding="utf-8")


def connection_settings() -> dict[str, str]:
    return {
        "host": os.environ["DB_SERVER"],
        "dbname": os.environ["DB_DATABASE"],
        "user": os.environ["DB_UID"],
        "password": os.environ["DB_PWD"],
    }
