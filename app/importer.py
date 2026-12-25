"""Load the files in the data folder into PostgreSQL, replacing the previous import.

The dashboard starts this as a separate process: python -m app.importer <run_id>
"""

import csv
import logging
import sys
from collections.abc import Callable, Iterable, Iterator
from datetime import date
from pathlib import Path

import psycopg

from app.database import DATA_PATH, connection_settings

logger = logging.getLogger(__name__)

# EXAMPLE: replace with this project's files and columns.
FILE_PATTERN = "*.csv"
COLUMNS = ("day", "value")

ProgressCallback = Callable[[int, int, str], None]


class InvalidFileError(Exception):
    pass


def find_data_files(directory: Path = DATA_PATH) -> list[Path]:
    return sorted(directory.glob(FILE_PATTERN))


def parse_row(row: dict[str, str]) -> tuple:
    """EXAMPLE: convert a row in the file to a row in the table, in the order of COLUMNS."""
    return date.fromisoformat(row["date"]), float(row["value"])


def read_file(file_path: Path) -> Iterator[tuple]:
    """Read one row at a time, so memory use does not depend on the file size."""
    try:
        with file_path.open(encoding="utf-8-sig", newline="") as file:
            for row in csv.DictReader(file):
                yield parse_row(row)
    except (ValueError, KeyError, TypeError, csv.Error) as error:
        raise InvalidFileError(f"{file_path.name} is incomplete or is not valid") from error


def read_rows(file_paths: Iterable[Path], on_progress: ProgressCallback) -> Iterator[tuple]:
    """Read every file, without the rows that are repeated between or within files."""
    sizes = {file_path: file_path.stat().st_size for file_path in file_paths}
    total_size = sum(sizes.values()) or 1
    bytes_read = 0
    seen = set()
    for file_path, size in sizes.items():
        on_progress(bytes_read * 100 // total_size, len(seen), f"Reading {file_path.name}")
        for row in read_file(file_path):
            key = row[0]  # EXAMPLE: whatever makes a row unique
            if key not in seen:
                seen.add(key)
                yield row
        bytes_read += size
    on_progress(100, len(seen), "Saving")


def import_files(
    connection: psycopg.Connection, file_paths: Iterable[Path], on_progress: ProgressCallback
) -> int:
    """Replace all data in one transaction, so a failed import changes nothing."""
    count = 0
    with connection.transaction(), connection.cursor() as cursor:
        # Unlike TRUNCATE, this lets the dashboard read the previous data in the meantime.
        cursor.execute("DELETE FROM entry")
        with cursor.copy(f"COPY entry ({', '.join(COLUMNS)}) FROM STDIN") as copy:
            for row in read_rows(file_paths, on_progress):
                copy.write_row(row)
                count += 1
    connection.execute("VACUUM ANALYZE entry")
    return count


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    run_id = int(sys.argv[1])

    # Progress uses its own connection, because the import is a single transaction.
    with (
        psycopg.connect(**connection_settings(), autocommit=True) as status_connection,
        psycopg.connect(**connection_settings(), autocommit=True) as connection,
    ):

        def on_progress(progress: int, row_count: int, message: str) -> None:
            status_connection.execute(
                "UPDATE import_run SET progress = %s, row_count = %s, message = %s WHERE id = %s",
                (progress, row_count, message, run_id),
            )

        def finish(status: str, message: str | None) -> None:
            status_connection.execute(
                "UPDATE import_run SET status = %s, message = %s, finished_at = now() WHERE id = %s",
                (status, message, run_id),
            )

        try:
            file_paths = find_data_files()
            if not file_paths:
                raise InvalidFileError(f"There are no {FILE_PATTERN} files in the data folder")
            row_count = import_files(connection, file_paths, on_progress)
        except InvalidFileError as error:
            logger.exception("Invalid file")
            finish("failed", str(error))
        except Exception as error:
            logger.exception("Import failed")
            finish("failed", f"{type(error).__name__}: {error}")
        else:
            logger.info("Imported %s rows from %s files", row_count, len(file_paths))
            finish("done", None)


if __name__ == "__main__":
    main()
