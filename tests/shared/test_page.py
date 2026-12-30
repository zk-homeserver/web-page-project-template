import re
from pathlib import Path

STATIC_DIRECTORY = Path(__file__).parents[2] / "app" / "static"
SHARED_DIRECTORY = STATIC_DIRECTORY / "shared"
INDEX = (SHARED_DIRECTORY / "index.html").read_text(encoding="utf-8")
STYLES = {  # the ones of the template, and the ones of the project
    directory: (directory / "style.css").read_text(encoding="utf-8")
    for directory in [SHARED_DIRECTORY, STATIC_DIRECTORY]
}
SCRIPTS = "".join(path.read_text(encoding="utf-8") for path in STATIC_DIRECTORY.rglob("*.js"))
IMPORT = re.compile(r'import \{([^}]+)\} from "([^"]+)"')
INDEX_URLS = re.findall(r'(?:href|src)="([^"]+)"', INDEX)
CATALOG = (SHARED_DIRECTORY / "catalog.html").read_text(encoding="utf-8")
CATALOG_URLS = re.findall(r'(?:href|src)="([^"]+)"', CATALOG)


def style_urls(directory):
    return re.findall(r'url\("([^"]+)"\)', STYLES[directory])


def icons(directory):
    return {path.stem for path in (directory / "icons").glob("*.svg")}


def test_urls_are_relative():
    """A URL that starts with "/" works on the development PC and fails behind nginx."""
    urls = INDEX_URLS + CATALOG_URLS + style_urls(SHARED_DIRECTORY) + style_urls(STATIC_DIRECTORY)
    urls += re.findall(r'\b(?:from|import|api|fetch|href|src)\b\s*[(:=]?\s*["`]([^"`]+)', SCRIPTS)
    assert {"./dom.js", "api/${path}", "#${name}"} <= set(urls)  # all from shared/
    assert [url for url in urls if url.startswith("/")] == []


def test_files_exist():
    files = [url.removeprefix("static/") for url in INDEX_URLS if url.startswith("static/")]
    assert {"app.js", "style.css", "favicon.svg", "shared/style.css"} <= set(files)
    assert [file for file in files if not (STATIC_DIRECTORY / file).is_file()] == []
    # The catalog is also served alone, with only the files of its folder.
    assert "catalog.js" in CATALOG_URLS
    assert [url for url in CATALOG_URLS if url not in {p.name for p in SHARED_DIRECTORY.iterdir()}] == []
    for directory in STYLES:
        assert [url for url in style_urls(directory) if not (directory / url).is_file()] == []


def test_imports_exist():
    """With one name that does not, such as one that an update changed, the page stays empty."""
    imports = [
        (path, name, url)
        for path in STATIC_DIRECTORY.rglob("*.js")
        for names, url in IMPORT.findall(path.read_text(encoding="utf-8"))
        for name in re.findall(r"(\w+)(?:\s+as\s+\w+)?", names)
    ]
    assert imports
    for path, name, url in imports:
        module = (path.parent / url).read_text(encoding="utf-8")
        exported = re.search(rf"^export\b[^=(;]*\b{name}\b", module, re.MULTILINE)
        assert exported, f"{path.name} imports {name}, which {url} does not have"


def test_icons_have_their_style():
    """Without its rule, an icon is a square. The second URL loads its file with the page."""
    used = {
        *re.findall(r'\b(?:icon|createIconButton|createToggleButton)\(\s*"(\w+)"', SCRIPTS),
        *re.findall(r'data-icon="(\w+)"', INDEX),
    }
    for names in re.findall(r"\bdataset\.icon = ([^;]+);", SCRIPTS):  # one that changes
        used.update(re.findall(r'"(\w+)"', names))
    assert "close" in used
    assert used <= icons(SHARED_DIRECTORY) | icons(STATIC_DIRECTORY)
    for directory, style in STYLES.items():
        for name in icons(directory):
            assert f'[data-icon="{name}"]' in style
            assert style_urls(directory).count(f"icons/{name}.svg") == 2
