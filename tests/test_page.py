import re
from pathlib import Path

STATIC_DIRECTORY = Path(__file__).parent.parent / "app" / "static"
INDEX = (STATIC_DIRECTORY / "index.html").read_text(encoding="utf-8")
STYLE = (STATIC_DIRECTORY / "style.css").read_text(encoding="utf-8")
SCRIPTS = "".join(path.read_text(encoding="utf-8") for path in STATIC_DIRECTORY.glob("*.js"))
INDEX_URLS = re.findall(r'(?:href|src)="([^"]+)"', INDEX)
STYLE_URLS = re.findall(r'url\("([^"]+)"\)', STYLE)


def test_urls_are_relative():
    """A URL that starts with "/" works on the development PC and fails behind nginx."""
    assert [url for url in INDEX_URLS + STYLE_URLS if url.startswith("/")] == []


def test_files_exist():
    files = [url.removeprefix("static/") for url in INDEX_URLS if url.startswith("static/")]
    assert "favicon.svg" in files
    files += STYLE_URLS
    assert [file for file in files if not (STATIC_DIRECTORY / file).is_file()] == []


def test_icons_have_their_style():
    """Without its rule, an icon is a square. The second URL loads its file with the page."""
    icons = {path.stem for path in (STATIC_DIRECTORY / "icons").iterdir()}
    used = {
        *re.findall(r'\b(?:icon|iconButton|createToggleButton)\(\s*"(\w+)"', SCRIPTS),
        *re.findall(r'data-icon="(\w+)"', INDEX),
    }
    for names in re.findall(r"\bdataset\.icon = ([^;]+);", SCRIPTS):  # one that changes
        used.update(re.findall(r'"(\w+)"', names))
    assert "close" in used
    assert used <= icons
    for name in icons:
        assert f'[data-icon="{name}"]' in STYLE
        assert STYLE_URLS.count(f"icons/{name}.svg") == 2
