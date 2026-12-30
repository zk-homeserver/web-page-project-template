"""Runs before an agent finishes: the pages that it changed have to follow docs/styles/.

An exit code of 2 sends the agent back to work, with the text of stderr. It happens only once, so an
agent that cannot correct it can still finish and say so.
"""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHANGES = ["app/static", "docs/styles", "tests/shared"]
TESTS = ["tests/shared/test_page.py", "tests/shared/test_styles.py"]

if json.load(sys.stdin).get("stop_hook_active"):
    sys.exit()

changed = subprocess.run(
    ["git", "status", "--porcelain", "--", *CHANGES], cwd=ROOT, capture_output=True, text=True
)
if not changed.stdout.strip():
    sys.exit()

tests = subprocess.run(
    [sys.executable, "-m", "pytest", "-q", "--tb=short", "--no-header", *TESTS],
    cwd=ROOT,
    capture_output=True,
    encoding="utf-8",
    errors="replace",
)
if tests.returncode:
    sys.stderr.reconfigure(encoding="utf-8")
    sys.stderr.write(
        "The page does not follow the rules of docs/styles/ and docs/technical/page.md. Read them and"
        " correct what this change caused, without changing the test or the files of the template. If"
        " it cannot be corrected now, say so in the final message.\n\n" + tests.stdout
    )
    sys.exit(2)
