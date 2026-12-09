import os
import sys
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure the python/ directory is on sys.path whether running as script or bundled exe
_this_dir = os.path.dirname(os.path.abspath(__file__))
if _this_dir not in sys.path:
    sys.path.insert(0, _this_dir)

from routers import database as db_router, images as images_router, views as views_router, workspace as workspace_router, profiles as profiles_router, shortlist as shortlist_router, columns as columns_router, filters as filters_router, arcs as arcs_router
from domains.worker.router import router as worker_router
from domains.worker.free_agents_router import router as worker_free_agents_router
from domains.belt.router import router as belt_router
from domains.team.router import router as team_router
from domains.stable.router import router as stable_router
from domains.show.router import router as show_router
from domains.show.cards_router import router as cards_router
from domains.show.history_router import router as show_history_router
from domains.storyline.router import router as storyline_router
from domains.storyline.planned_router import router as planned_storyline_router
from domains.company.router import router as company_router
from domains.company.finance_router import router as finance_router
from domains.company.service import get_all_feds
from domains.game.router import router as game_router
from domains.diary.diary_router import router as diary_router
from domains.collateral.collateral_router import router as collateral_router
from core.errors import register_error_handlers

_uvicorn_server = None

app = FastAPI(title="TEW Tracker API", version="1.0.0")
register_error_handlers(app)

app.add_middleware(
    CORSMiddleware,
    # localhost/127.0.0.1 covers the Vite dev server; app://bundle is the custom
    # scheme the packaged Electron renderer is served from (see electron/main.js),
    # which lets the desktop build keep webSecurity enabled.
    allow_origin_regex=r"^(app://bundle|http://(localhost|127\.0\.0\.1)(:\d+)?)$",
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(game_router)
app.include_router(worker_router)
app.include_router(company_router)
app.include_router(db_router.router)
app.include_router(images_router.router)
app.include_router(team_router)
app.include_router(stable_router)
app.include_router(views_router.router)
app.include_router(show_router)
app.include_router(cards_router)
app.include_router(planned_storyline_router)
app.include_router(workspace_router.router)
app.include_router(profiles_router.router)
app.include_router(show_history_router)
app.include_router(storyline_router)
app.include_router(finance_router)
app.include_router(worker_free_agents_router)
app.include_router(shortlist_router.router)
app.include_router(columns_router.router)
app.include_router(filters_router.router)
app.include_router(belt_router)
app.include_router(arcs_router.router)
app.include_router(diary_router)
app.include_router(collateral_router)


@app.get("/api/health", include_in_schema=False)
def health():
    return {"status": "ok"}

@app.get("/api/feds", include_in_schema=False)
def all_feds():
    return {"feds": [f.model_dump() for f in get_all_feds()]}

@app.post("/api/system/shutdown", include_in_schema=False)
def shutdown():
    """Ask this backend's own Uvicorn server to stop gracefully.

    Electron owns the child process and is responsible for waiting for it to
    exit (and, if necessary, terminating that specific child). Never discover
    or terminate processes by port: those ports may belong to unrelated apps.
    """
    if _uvicorn_server is not None:
        _uvicorn_server.should_exit = True
    return {"ok": True}


# For development, the backend is launched via `uvicorn main:app --reload`
# directly from the npm script. The __main__ block below only runs when
# the script is executed directly (bundled exe / "py python/main.py").
if __name__ == "__main__":
    port = int(os.environ.get("TEW_API_PORT", "8567"))

    try:
        config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="info")
        _uvicorn_server = uvicorn.Server(config)
        _uvicorn_server.run()
    except OSError as e:
        print(f"ERROR: Port {port} is already in use ({e}).")
        print("Make sure only one instance of the backend is running.")
        exit(1)
