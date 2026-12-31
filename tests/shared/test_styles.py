"""The rules of docs/styles/ that can be checked by reading the code.

They are for the pages of a project, and most of them also for the shared files. The ones that need
judgment, such as which component is the right one, are for whoever reviews the page.

When a rule cannot be followed, such as for a new component of the project, `project/spec.md` has to
say why. What is written there as docs/technical/testing.md explains is accepted here: a size, a class
like `.card`, an element like `<input>`, or a color of the project like `--series-1`.
"""

import re

import pytest
from test_page import SCRIPTS, SHARED_DIRECTORY, STATIC_DIRECTORY, icons

ROOT = STATIC_DIRECTORY.parents[1]


def read(path):
    return path.read_text(encoding="utf-8")


def slug(name):
    return name.lower().replace(" ", "-")


def without_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.DOTALL)


def without_js_comments(js):
    """An address such as "https://…" has no space before it, so it stays."""
    return re.sub(r"(?:^|(?<=\s))//.*", "", without_comments(js), flags=re.MULTILINE)


def classes_of(css):
    return set(re.findall(r"\.([a-z][\w-]*)", re.sub(r'url\("[^"]*"\)', "", without_comments(css))))


def sizes_of(text):
    """The sizes that a document has, such as "8 px", "44 × 44 px" or "From 64 to 184 px"."""
    return {int(size) for size in re.findall(r"(\d+)(?= px| (?:×|to) \d+ px)", text)}


SPEC = read(ROOT / "project" / "spec.md")
COMPONENTS = read(ROOT / "docs" / "styles" / "components.md")
SHARED_CSS = read(SHARED_DIRECTORY / "style.css")
CATALOG = read(SHARED_DIRECTORY / "catalog-components.js")

SIZES = sizes_of(read(ROOT / "docs" / "styles" / "sizes.md")) | sizes_of(SPEC) | {0}
PALETTE = re.search(r":root \{.*?\n\}", SHARED_CSS, re.DOTALL).group()
COLORS = re.findall(r"^  (--[\w-]+):", PALETTE, re.MULTILINE)

# What a page can use by itself: components.md explains them in "Without a function".
LAYOUT_CLASSES = {"note", "below", "form", "pair", "filters", "icons"}
COMPONENT_CLASSES = classes_of(SHARED_CSS) - LAYOUT_CLASSES
CONTROLS = "button|input|select|textarea|dialog|details|summary|table|header|nav|h1|h2|h3"

# They only work with HTTPS, or on localhost, which hides it. docs/technical/page.md has what to use.
ONLY_HTTPS = r"\b(?:crypto\.(?:randomUUID|subtle)|navigator\.(?:clipboard|serviceWorker|wakeLock))\b"

COLOR_FUNCTION = r"\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch)a?\("
COLOR_NAMES = (
    "aqua|beige|black|blue|brown|coral|crimson|cyan|fuchsia|gold|gray|green|grey|indigo|ivory|khaki|"
    "lavender|lime|magenta|maroon|navy|olive|orange|pink|purple|red|salmon|silver|tan|teal|tomato|"
    "turquoise|violet|white|yellow"
)


def check(problems):
    assert not problems, "\n" + "\n".join(problems)


def size_problems(code):
    for size in re.findall(r"(?<![\w.#])(\d*\.?\d+)px\b", code):
        if float(size) not in SIZES:
            yield f"{size}px is not in docs/styles/sizes.md"
    for size in re.findall(r"(?<![\w.#])\d*\.?\d+(?:rem|pt|pc|cm|mm|in)\b", code):
        yield f"{size}: the sizes are in px"


def variables_of(css, js=""):
    """The ones that can be used in var(): the colors, and what the styles or a module define."""
    defined = re.findall(r"(--[\w-]+)\s*:", without_comments(css))
    return {*COLORS, *defined, *re.findall(r"""setProperty\(\s*["'`](--[\w-]+)""", js)}


def variable_problems(code, variables):
    for name, is_start in re.findall(r"var\(\s*(--[\w-]+)(\$\{)?", code):
        # With `var(--series-${index})`, only its start is known.
        if not any(other.startswith(name) if is_start else other == name for other in variables):
            yield f"{name} does not exist: docs/styles/colors.md has the colors"


def css_problems(css, accepted="", js=""):
    """What is wrong in the styles. `accepted` is a text with what the project can use or change, and
    `js` has its modules, which can define a variable."""
    css = without_comments(css)
    yield from size_problems(css)
    yield from variable_problems(css, variables_of(css, js))
    for name, value in re.findall(r"([\w-]+)\s*:\s*([^;{}]+)[;}]", css):
        is_own = name.startswith("--") and name not in COLORS and f"`{name}`" in accepted
        if is_own and re.fullmatch(r"light-dark\((?:[^()]|\([^()]*\))*\)", value.strip()):
            continue
        colors = re.findall(rf"#[0-9a-fA-F]{{3,8}}\b|{COLOR_FUNCTION}", value)
        if re.search(r"^--|color|background|border|outline|shadow|fill|stroke", name):
            colors += re.findall(rf"(?<![\w-])(?:{COLOR_NAMES})(?![\w-])", value)
        for color in colors:
            yield f"{name}: {color} is not one of the colors in docs/styles/colors.md"
    for selector in re.findall(r"([^{};]+)\{", css):
        for name in classes_of(selector) & COMPONENT_CLASSES:
            if f"`.{name}`" not in accepted:
                yield f".{name} belongs to a component, which looks the same in every project"
        for name in re.findall(rf"(?<![\w.#-])(?:{CONTROLS})(?![\w-])", selector):
            if f"`<{name}>`" not in accepted:
                yield f"{name} belongs to a component, which looks the same in every project"


def js_problems(js, css="", accepted=""):
    """What is wrong in a module of a page. `css` has the styles of the project, and `accepted` is a
    text with what else it can use."""
    js = without_js_comments(js)
    own_classes = classes_of(css)
    yield from size_problems(js)
    yield from variable_problems(js, variables_of(css, js))
    for name in re.findall(ONLY_HTTPS, js):
        yield f"{name} needs HTTPS, which the server does not have"
    for name in re.findall(r"\b(?:innerHTML|outerHTML|insertAdjacentHTML|createElement)\b", js):
        yield f"{name}: use element() of shared/dom.js"
    for name in re.findall(rf'\belement\(\s*"({CONTROLS})"', js):
        if f"`<{name}>`" not in accepted:
            yield f"<{name}> is made by a component of docs/styles/components.md"
    for names in re.findall(r'\belement\(\s*"\w+",\s*["`]([^"`]*)["`]', js):
        for name in re.sub(r"\$\{[^}]*\}", "", names).split():
            if name in COMPONENT_CLASSES:
                if f"`.{name}`" not in accepted:
                    yield f'"{name}" is the class of a component, which has a function'
            elif name not in LAYOUT_CLASSES | own_classes:
                yield f'"{name}" is a class without a style'
    if re.search(r"\bshowDialog\(\s*(?:\"\"|''|``|null|undefined)\s*[,)]", js):
        yield "showDialog(): a dialog needs a title"
    # "#feed" can be a page.
    no_addresses = re.sub(r"""\b(?:hash|href)\s*(?:[=:]|[!=]==?)\s*["'`]#[^"'`]*["'`]""", "", js)
    no_addresses = re.sub(r"\b(?:push|replace)State\([^)]*\)", "", no_addresses)
    for color in re.findall(rf'{COLOR_FUNCTION}|["`]#[0-9a-fA-F]{{3,8}}["`]', no_addresses):
        yield f"{color} is not one of the colors in docs/styles/colors.md"


# The pages


def test_pages_use_the_components():
    css = read(STATIC_DIRECTORY / "style.css")
    problems = [
        f"{path.name}: {problem}"
        for path in STATIC_DIRECTORY.rglob("*.js")
        if SHARED_DIRECTORY not in path.parents
        for problem in js_problems(read(path), css, SPEC)
    ]
    check(problems)


def test_styles_of_the_project():
    check(list(css_problems(read(STATIC_DIRECTORY / "style.css"), SPEC, SCRIPTS)))


@pytest.mark.parametrize(
    "css",
    [
        ".own { margin: 9999px; }",
        ".own { margin: 1rem; }",
        ".own { color: #fff; }",
        ".own { background: rgb(0 0 0 / 0.5); }",
        ".own { border: 1px solid red; }",
        ".own { color: var(--unknown); }",
        ".own .card { padding: 8px; }",
        "button { padding: 8px; }",
    ],
)
def test_wrong_styles_are_found(css):
    assert list(css_problems(css))


@pytest.mark.parametrize(
    "js",
    [
        'node.innerHTML = "<b>text</b>";',
        'document.createElement("div");',
        'element("select", "");',
        'element("button", "", "Text");',
        'element("div", "card", "Text");',
        'element("div", "unknown", "Text");',
        'node.style.width = "9999px";',
        'node.style.color = "#fff";',
        'node.style.color = "var(--unknown)";',
        "node.style.color = `var(--unknown-${index})`;",
        'if (location.hash === "#feed") node.style.color = "#fff";',
        "const id = crypto.randomUUID();",
        "navigator.clipboard.writeText(text);",
        'showDialog("", build);',
    ],
)
def test_wrong_pages_are_found(js):
    assert list(js_problems(js))


def test_right_ones_are_accepted():
    css = '.own { margin: 8px; color: var(--muted); mask: url("icons/red.svg"); inset: 0px; }'
    assert list(css_problems(css)) == []
    css += ":root { --series-1: light-dark(#257de0, #6aa9f0); }"
    js = """
        // It is not 9999px, and has no innerHTML.
        element("div", "own", element("p", "note", "Text"));
        node.style.setProperty("--place", "8px");
        location.hash = "#add";
        location.hash =
          "#feed";
        history.replaceState(null, "", "#bed");
        node.style.color = `var(--series-${index + 1})`;
        const link = { href: "#feed" };
        """
    assert list(js_problems(js, css)) == []
    assert list(css_problems(".own { left: var(--place); }", js=js)) == []


def test_new_component_is_accepted_once_the_project_describes_it():
    spec = "A Slider, with an `<input>`, the class `.card` and the color `--series-1`."
    css = ":root { --series-1: light-dark(#257de0, #6aa9f0); } .slider input { margin: 8px; }"
    js = 'element("input", "slider"); element("div", "card"); node.style.fill = "var(--series-1)";'
    assert len(list(css_problems(css))) == 3
    assert list(css_problems(css, spec)) == []
    assert len(list(js_problems(js, css))) == 2
    assert list(js_problems(js, css, spec)) == []
    assert list(js_problems(js, css, "The table `input`, and `.card`"))
    assert list(js_problems('element("div", "renamed");', accepted="`.renamed`"))


def test_new_color_is_for_both_modes_and_does_not_replace_another():
    spec = "`--series-1` and `--accent`"
    assert list(css_problems(":root { --series-1: #257de0; }", spec))
    assert list(css_problems(":root { --series-1: red; }", spec))
    assert list(css_problems(":root { --accent: light-dark(#257de0, #6aa9f0); }", spec))


# The template


def test_shared_styles_follow_the_same_sizes_and_colors():
    problems = css_problems(SHARED_CSS.replace(PALETTE, ""), js=SCRIPTS)
    check([problem for problem in problems if "belongs to a component" not in problem])


def test_catalog_uses_the_same_colors():
    problems = css_problems(read(SHARED_DIRECTORY / "catalog.css"))
    check([problem for problem in problems if "colors.md" in problem])


def catalog():
    """The components of the catalog, by their section: [(name, functions)]."""
    sections = {}
    for text in CATALOG.split("export const SECTIONS")[1].split('\n    name: "')[1:]:
        section = re.search(r'text: "([^"]+)"', text).group(1)
        found = re.findall(r'^        name: "([^"]+)",(?:\n        code: "([^"]+)",)?', text, re.M)
        sections[section] = [(name, code.split(", ") if code else []) for name, code in found]
    return sections


def test_catalog_and_documents_have_the_same_names():
    documented = {
        text.split("\n")[0]: re.findall(r"^### (.+)$", text, re.MULTILINE)
        for text in COMPONENTS.split("\n## ")[1:]
    }
    for section, components in catalog().items():
        assert documented[section] == [name for name, _ in components]


def test_catalog_has_every_component():
    """The function and the class of each one, and nothing that only the code has."""
    components = [component for section in catalog().values() for component in section]
    functions = {function for _, names in components for function in names}
    modules = [path for path in SHARED_DIRECTORY.glob("*.js") if "catalog" not in path.name]
    exported = {
        name
        for path in modules
        for name in re.findall(r"^export (?:async )?(?:function|const) (\w+)", read(path), re.M)
    }
    assert functions <= exported
    assert {name for name in exported if re.match("create|showDialog", name)} == functions
    assert [name for name in functions if f"`{name}()`" not in COMPONENTS] == []
    selectors = " ".join(re.findall(r"([^{};]+)\{", without_comments(SHARED_CSS)))
    for name, names in components:
        if names:
            assert re.search(rf"(?<![\w-]){slug(name)}(?![\w-])", selectors), name


def test_catalog_has_every_color_and_icon():
    colors = re.search(r"const COLORS = \[(.*?)\n\];", CATALOG, re.DOTALL).group(1)
    assert re.findall(r'\["(--[\w-]+)"', colors) == COLORS
    documented = read(ROOT / "docs" / "styles" / "colors.md")
    rows = re.findall(r"^\| (`--.+?) \|", documented, re.MULTILINE)
    assert set(re.findall(r"`(--[\w-]+)`", " ".join(rows))) == set(COLORS)
    assert set(re.findall(r"`(--[\w-]+)`", documented)) <= set(COLORS)
    names = re.search(r"const ICONS = \[(.*?)\];", CATALOG, re.DOTALL).group(1)
    assert set(re.findall(r'"(\w+)"', names)) == icons(SHARED_DIRECTORY)
