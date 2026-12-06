"""FastAPI application entry point."""

import mimetypes
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import get_config
from app.routes import health, session, settings

mimetypes.add_type("application/wasm", ".wasm")

config = get_config()

app = FastAPI(
    title=config.app_name,
    version=config.app_version,
    description=(
        "Backend API for Touchless Kitchen Assistant. "
        "Handles configuration, logical session lifecycle, and static SPA serving."
    ),
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://touchless-kitchen-assistant-1.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(settings.router, prefix="/api")
app.include_router(session.router, prefix="/api")


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Return structured JSON for unexpected server errors."""
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected internal server error occurred.",
            "path": str(request.url.path),
        },
    )


def _mount_frontend(application: FastAPI, dist_path: Path) -> None:
    """Serve built React SPA files when frontend/dist exists."""
    index_file = dist_path / "index.html"
    if not dist_path.is_dir() or not index_file.is_file():
        return

    assets_dir = dist_path / "assets"
    if assets_dir.is_dir():
        application.mount(
            "/assets",
            StaticFiles(directory=str(assets_dir)),
            name="frontend-assets",
        )

    @application.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path == "api":
            raise HTTPException(status_code=404, detail="API endpoint not found.")
        candidate = (dist_path / full_path).resolve()
        if (
            full_path
            and candidate.is_file()
            and candidate.is_relative_to(dist_path.resolve())
        ):
            return FileResponse(candidate)
        return FileResponse(index_file)


_mount_frontend(app, Path(config.frontend_dist_dir))
