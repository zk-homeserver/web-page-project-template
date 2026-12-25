from datetime import date

import pytest

from app.importer import InvalidFileError, find_data_files, read_rows


def write_file(file_path, *lines):
    file_path.write_text("\n".join(["date,value", *lines]), encoding="utf-8")
    return file_path


def ignore_progress(progress, row_count, message):
    pass


def test_repeated_rows_are_read_once(tmp_path):
    files = [
        write_file(tmp_path / "1.csv", "2026-01-01,1.5", "2026-01-01,1.5"),
        write_file(tmp_path / "2.csv", "2026-01-01,1.5", "2026-01-02,2"),
    ]
    assert list(read_rows(files, ignore_progress)) == [
        (date(2026, 1, 1), 1.5),
        (date(2026, 1, 2), 2.0),
    ]


def test_progress(tmp_path):
    files = [write_file(tmp_path / f"{day}.csv", f"2026-01-0{day},1") for day in (1, 2)]
    updates = []
    list(read_rows(files, lambda *update: updates.append(update)))
    assert [(progress, count) for progress, count, _ in updates] == [(0, 0), (50, 1), (100, 2)]


def test_find_data_files(tmp_path):
    expected = write_file(tmp_path / "data.csv")
    (tmp_path / "notes.txt").touch()
    assert find_data_files(tmp_path) == [expected]


@pytest.mark.parametrize("line", ["2026-01-0", "2026-01-01", "2026-01-01,abc", "yesterday,1"])
def test_invalid_file_is_rejected(tmp_path, line):
    file_path = write_file(tmp_path / "data.csv", line)
    with pytest.raises(InvalidFileError, match=file_path.name):
        list(read_rows([file_path], ignore_progress))
