import re
from pathlib import Path

APP_DIRECTORY = Path(__file__).parent.parent / "app"
INDEX = (APP_DIRECTORY / "static" / "index.html").read_text(encoding="utf-8")
URLS = re.findall(r'(?:href|src)="([^"]+)"', INDEX)


def test_urls_are_relative():
    """A URL that starts with "/" works on the development PC and fails behind nginx."""
    assert [url for url in URLS if url.startswith("/")] == []


def test_files_exist():
    files = [url for url in URLS if url.startswith("static/")]
    assert "static/favicon.svg" in files
    assert [file for file in files if not (APP_DIRECTORY / file).is_file()] == []
