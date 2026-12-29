"""The web server, which creates the tables when it starts and serves the page. main.py has the API."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.shared.database import SCHEMA, pool

STATIC_DIRECTORY = Path(__file__).parents[1] / "static"


@asynccontextmanager
async def lifespan(app: FastAPI):
    with pool:
        with pool.connection() as connection:
            connection.execute(SCHEMA)
        yield


app = FastAPI(lifespan=lifespan)


@app.middleware("http")
async def revalidate_cache(request: Request, call_next):
    """Make browsers check for a new version, so a deployment is visible immediately."""
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-cache"
    return response


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIRECTORY / "shared" / "index.html")


app.mount("/static", StaticFiles(directory=STATIC_DIRECTORY), name="static")
