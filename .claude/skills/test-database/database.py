# /// script
# requires-python = ">=3.12"
# dependencies = ["pixeltable-pgserver"]
# ///
"""A temporary PostgreSQL 16 for the tests. SKILL.md explains how to use it."""

import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import pixeltable_pgserver

BIN = Path(pixeltable_pgserver.__file__).parent / "pginstall" / "bin"
PROJECT = Path(__file__).resolve().parents[3].name
DATA = Path(tempfile.gettempdir()) / f"{PROJECT}-pg"
PORT = "5433"
CONNECTION = ["-h", "localhost", "-p", PORT, "-U", "postgres"]
VARIABLES = {
    "PGPORT": PORT,
    "DB_SERVER": "localhost",
    "DB_DATABASE": "test",
    "DB_UID": "postgres",
    "DB_PWD": "test",
}


def is_ready():
    command = [BIN / "pg_isready", "-h", "localhost", "-p", PORT]
    return subprocess.run(command, capture_output=True).returncode == 0


def is_ours():
    """The port can also have the database of another project."""
    command = [BIN / "psql", *CONNECTION, "-d", "postgres", "-Atc", "SHOW data_directory"]
    result = subprocess.run(command, capture_output=True, text=True)
    return result.returncode == 0 and Path(result.stdout.strip()) == DATA


def require_running():
    if not is_ready() or not is_ours():
        sys.exit("The temporary database of this project is not running. Use 'start' first.")


def start():
    if is_ready():
        if not is_ours():
            sys.exit(f"Port {PORT} already has another database. Stop that one first.")
        print("It was already running.")
        return
    if not (DATA / "PG_VERSION").exists():
        command = [BIN / "initdb", "-D", DATA, "-U", "postgres", "-A", "trust", "-E", "UTF8"]
        subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
    # Not with "pg_ctl start": it never returns when its output is captured
    server = subprocess.Popen(
        [BIN / "postgres", "-D", DATA, "-p", PORT],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP,
    )
    for _ in range(60):
        if is_ready():
            break
        if server.poll() is not None:
            sys.exit(f"PostgreSQL could not start. Another program may be using port {PORT}.")
        time.sleep(0.5)
    else:
        sys.exit("PostgreSQL did not start in 30 seconds.")
    databases = subprocess.run(
        [BIN / "psql", *CONNECTION, "-d", "postgres", "-Atc", "SELECT datname FROM pg_database"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.split()
    if VARIABLES["DB_DATABASE"] not in databases:
        subprocess.run([BIN / "createdb", *CONNECTION, VARIABLES["DB_DATABASE"]], check=True)
    print(f"Running on port {PORT}.")


def run(command):
    require_running()
    environment = os.environ | VARIABLES
    environment.pop("VIRTUAL_ENV", None)  # The one of this script, not of the project
    try:
        sys.exit(subprocess.call(command, env=environment))
    except KeyboardInterrupt:
        sys.exit(130)


def sql(text):
    require_running()
    command = [BIN / "psql", *CONNECTION, "-d", VARIABLES["DB_DATABASE"], "-v", "ON_ERROR_STOP=1"]
    # Not with "-c": Windows would change the encoding of the accents
    environment = os.environ | {"PGCLIENTENCODING": "UTF8"}
    result = subprocess.run([*command, "-1", "-f", "-"], input=text.encode(), env=environment)
    sys.exit(result.returncode)


def stop():
    if is_ready() and is_ours():
        command = [BIN / "pg_ctl", "-D", DATA, "-m", "fast", "stop"]
        subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
    if DATA.exists():
        shutil.rmtree(DATA)
    print("Stopped and deleted.")


match sys.argv[1:]:
    case ["start"]:
        start()
    case ["run", *command] if command:
        run(command)
    case ["sql", path] if path.endswith(".sql"):
        sql(Path(path).read_text(encoding="utf-8"))
    case ["sql", text]:
        sql(text)
    case ["stop"]:
        stop()
    case _:
        sys.exit("Use: database.py start | run <command> | sql <text or file.sql> | stop")
