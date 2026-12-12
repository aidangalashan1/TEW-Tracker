import logging
import os

import pyodbc
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from core.database import reconnect, current_path, browse_file, close as db_close, DatabaseDriverError
from core.datastore import init_store, reset_store
from core.images import get_image_root, auto_detect_image_root, set_image_root, clear_image_root
from core.errors import ApiError

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/database", tags=["database"])


@router.get("/status")
def status():
    from core.datastore import get_store
    path = current_path()
    connected = path is not None and os.path.isfile(path) and get_store() is not None
    img_root = get_image_root()
    return {
        "connected": connected,
        "path": path or "",
        "filename": os.path.basename(path) if path else "",
        "image_path": img_root or "",
        "image_configured": img_root is not None and os.path.isdir(img_root),
    }


class ConnectRequest(BaseModel):
    path: str


@router.post("/connect")
def connect(req: ConnectRequest):
    path = os.path.abspath(os.path.expanduser(req.path.strip())) if req.path else ""
    if not path or not os.path.isfile(path):
        raise HTTPException(400, f"File not found: {req.path}")

    try:
        reconnect(path)
        init_store(path)
        # Image auto-detection is optional: a malformed or unusual save path
        # must not make an otherwise valid database connection fail.
        if not get_image_root():
            try:
                img = auto_detect_image_root(path)
                if img:
                    set_image_root(img)
            except Exception:
                logger.exception("Image-folder auto-detection failed for %s", path)
        return {"ok": True, "path": path}
    except DatabaseDriverError as e:
        logger.warning("Access ODBC driver unavailable for %s: %s", path, e)
        raise ApiError(
            str(e),
            code="odbc_driver_mismatch" if e.mismatch else "odbc_driver_missing",
            status=424,
        )
    except pyodbc.Error:
        # A driver can be installed and still reject a non-Access, damaged,
        # password-protected, or currently locked file. Report this as a
        # user-correctable connection error rather than an opaque HTTP 500.
        logger.exception("ODBC could not open selected database: %s", path)
        raise ApiError(
            "The selected file could not be opened as a TEW Access database. "
            "Check that it is a valid .mdb/.accdb save file and that TEW is not "
            "currently locking it.",
            code="invalid_access_database",
            status=400,
        )
    except Exception:
        logger.exception("Unexpected database connection failure for %s", path)
        raise HTTPException(500, "Failed to connect to the selected database. See the backend log for details.")


@router.post("/browse")
def browse():
    try:
        path = browse_file()
        if path:
            return {"path": path, "cancelled": False}
        return {"path": None, "cancelled": True}
    except Exception:
        logger.exception("Failed to open database file dialog")
        raise HTTPException(500, "Failed to open file dialog. See the backend log for details.")


@router.post("/disconnect")
def disconnect():
    db_close()
    reset_store()
    clear_image_root()
    return {"ok": True}
