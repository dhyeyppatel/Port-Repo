import json
import os
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from api.auth import create_access_token, require_admin, verify_admin_credentials
from api.db import (
    BASE_DIR,
    check_db_health,
    get_portfolio_config,
    get_resume_file,
    reset_portfolio_config,
    save_portfolio_config,
    save_resume_file,
    update_config_section,
)

MAX_RESUME_BYTES = 4 * 1024 * 1024  # 4 MB (Vercel serverless payload friendly)

app = FastAPI(
    title="Portfolio CMS & Admin API",
    description="Dynamic Python + MongoDB Atlas backend for the Interactive Chatbot Portfolio",
    version="1.0.0",
)

allowed_origins_raw = os.getenv("ALLOWED_ORIGINS", "*").strip()
allowed_origins = (
    ["*"]
    if allowed_origins_raw == "*"
    else [o.strip() for o in allowed_origins_raw.split(",") if o.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    username: str
    password: str


@app.get("/api")
def api_root():
    return {
        "status": "ok",
        "service": "Portfolio CMS & Admin API",
        "endpoints": ["/api/health", "/api/config", "/api/auth/login", "/api/ads/serve"],
    }


@app.get("/api/health")
def health_check():
    connected, message = check_db_health()
    return {
        "status": "ok",
        "database_connected": connected,
        "database_name": os.getenv("MONGODB_DB_NAME", "portfolio_db"),
        "message": message,
    }


@app.get("/api/config")
def read_config():
    config, source = get_portfolio_config()
    return {"source": source, "config": config}


@app.put("/api/config")
def replace_config(payload: Dict[str, Any], admin: str = Depends(require_admin)):
    try:
        saved = save_portfolio_config(payload)
        return {"status": "saved", "updated_by": admin, "config": saved}
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))


@app.patch("/api/config/{section}")
def patch_config_section(
    section: str,
    payload: Dict[str, Any],
    admin: str = Depends(require_admin),
):
    if "data" not in payload:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Request body must contain a 'data' field.",
        )
    try:
        saved = update_config_section(section, payload["data"])
        return {"status": "saved", "section": section, "updated_by": admin, "config": saved}
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))


@app.post("/api/config/reset")
def reset_config(admin: str = Depends(require_admin)):
    try:
        saved = reset_portfolio_config()
        return {"status": "reset", "updated_by": admin, "config": saved}
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))


@app.post("/api/auth/login")
def login(body: LoginRequest):
    if not verify_admin_credentials(body.username, body.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )
    return create_access_token(body.username)


@app.get("/api/auth/verify")
def verify_session(admin: str = Depends(require_admin)):
    return {"authenticated": True, "username": admin}


@app.post("/api/upload/resume")
async def upload_resume(
    file: UploadFile = File(...),
    admin: str = Depends(require_admin),
):
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported for resume upload.",
        )

    data = await file.read()
    if len(data) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")
    if len(data) > MAX_RESUME_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Resume PDF must be 4 MB or smaller.",
        )

    try:
        info = save_resume_file(filename, file.content_type or "application/pdf", data)
        return {"status": "uploaded", "updated_by": admin, **info}
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))


@app.get("/api/resume/file")
def serve_resume_file():
    doc = get_resume_file()
    if doc and doc.get("data"):
        filename = doc.get("filename", "Resume.pdf")
        return Response(
            content=bytes(doc["data"]),
            media_type=doc.get("content_type", "application/pdf"),
            headers={"Content-Disposition": f'inline; filename="{filename}"'},
        )

    # Fallback to default PDF in repository root
    config, _ = get_portfolio_config()
    default_name = config.get("profile", {}).get("resumeFileName", "Dhyey Patel - Resume.pdf")
    local_pdf = BASE_DIR / default_name
    if not local_pdf.exists():
        local_pdf = BASE_DIR / "Dhyey Patel - Resume.pdf"
    if local_pdf.exists():
        return FileResponse(path=str(local_pdf), media_type="application/pdf", filename=local_pdf.name)

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume file not found.")


def _fetch_ads_from_server(url: str, api_key: str = "") -> list:
    headers = {"Accept": "application/json"}
    if api_key:
        headers["X-API-Key"] = api_key
    req = urllib.request.Request(url, headers=headers, method="GET")
    with urllib.request.urlopen(req, timeout=5) as resp:
        body = json.loads(resp.read().decode("utf-8"))
        return body if isinstance(body, list) else body.get("value", body.get("ads", []))


@app.get("/api/ads/serve")
def serve_custom_ads(placement: str = "website"):
    config, _ = get_portfolio_config()
    custom_ads = config.get("customAds", {})
    if not custom_ads.get("enabled", True):
        return {"enabled": False, "ads": []}

    base_url = (custom_ads.get("apiBaseUrl") or os.getenv("ADS_API_BASE_URL", "https://ads.dhyey.cc")).rstrip("/")
    api_key = os.getenv("ADS_API_KEY", "").strip()
    target_placement = placement or custom_ads.get("placement", "website")
    qs = urllib.parse.urlencode({"placement": target_placement, "track_impression": "false"})
    url = f"{base_url}/api/v1/ads/serve?{qs}"

    try:
        ads = _fetch_ads_from_server(url, api_key)
        # Fallback to public serve if developer key's category filter returns empty
        if not ads and api_key:
            ads = _fetch_ads_from_server(url, "")
        return {"enabled": True, "ads": ads}
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        return {"enabled": True, "ads": [], "error": str(exc)}


@app.post("/api/ads/{campaign_id}/impression")
def record_custom_ad_impression(campaign_id: str):
    config, _ = get_portfolio_config()
    custom_ads = config.get("customAds", {})
    if not custom_ads.get("enabled", True):
        return {"status": "disabled"}

    base_url = (custom_ads.get("apiBaseUrl") or os.getenv("ADS_API_BASE_URL", "https://ads.dhyey.cc")).rstrip("/")
    api_key = os.getenv("ADS_API_KEY", "").strip()
    url = f"{base_url}/api/v1/ads/{urllib.parse.quote(campaign_id, safe='')}/impression"

    headers = {"Accept": "application/json"}
    if api_key:
        headers["X-API-Key"] = api_key

    req = urllib.request.Request(url, data=b"", headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {"status": "recorded"}
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        return {"status": "error", "detail": str(exc)}


# Static file serving (works both locally and when Vercel routes root/assets to FastAPI)
if (BASE_DIR / "index.html").exists():

    @app.get("/")
    def serve_index():
        return FileResponse(str(BASE_DIR / "index.html"))

    @app.get("/admin")
    def serve_admin():
        return FileResponse(str(BASE_DIR / "admin.html"))

    @app.get("/ct")
    @app.get("/ct/")
    @app.get("/commonthread")
    @app.get("/commonthread/")
    def serve_commonthread():
        return FileResponse(str(BASE_DIR / "commonthread" / "index.html"))

    app.mount("/", StaticFiles(directory=str(BASE_DIR)), name="static")
