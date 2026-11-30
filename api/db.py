import copy
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional, Tuple

from bson.binary import Binary
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

CONFIG_FILE = BASE_DIR / "config.json"
CONFIG_DOC_ID = "portfolio_config"
RESUME_DOC_ID = "resume_pdf"

_client: Optional[MongoClient] = None


def load_default_config() -> Dict[str, Any]:
    """Load the baseline configuration from config.json."""
    if CONFIG_FILE.exists():
        with open(CONFIG_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


def is_mongodb_configured() -> bool:
    """Return True if MONGODB_URI is set to a non-placeholder value."""
    uri = os.getenv("MONGODB_URI", "").strip()
    if not uri:
        return False
    placeholders = ("<username>", "<password>", "<cluster>")
    return not any(p in uri for p in placeholders)


def get_database():
    """Return a cached MongoDB database handle, or None if not configured/reachable."""
    global _client
    if not is_mongodb_configured():
        return None

    uri = os.getenv("MONGODB_URI", "").strip()
    db_name = os.getenv("MONGODB_DB_NAME", "portfolio_db").strip() or "portfolio_db"

    try:
        if _client is None:
            _client = MongoClient(uri, serverSelectionTimeoutMS=5000, connectTimeoutMS=5000)
        db = _client[db_name]
        # Verify connectivity on first use / health check
        return db
    except PyMongoError:
        _client = None
        return None


def check_db_health() -> Tuple[bool, str]:
    """Check MongoDB Atlas connectivity and return (connected, message)."""
    if not is_mongodb_configured():
        return False, "MONGODB_URI is not configured or still contains placeholders in .env"

    db = get_database()
    if db is None:
        return False, "Failed to initialize MongoDB client"

    try:
        db.command("ping")
        return True, "Connected to MongoDB Atlas"
    except PyMongoError as exc:
        return False, f"MongoDB connection error: {exc}"


def _deep_merge(base: Dict[str, Any], override: Dict[str, Any]) -> Dict[str, Any]:
    """Recursively merge override into base so newly added schema keys always exist."""
    result = copy.deepcopy(base)
    for key, val in override.items():
        if isinstance(val, dict) and isinstance(result.get(key), dict):
            result[key] = _deep_merge(result[key], val)
        else:
            result[key] = copy.deepcopy(val)
    return result


def get_portfolio_config() -> Tuple[Dict[str, Any], str]:
    """
    Fetch portfolio config from MongoDB Atlas.
    Auto-seeds from config.json if the database is connected and empty.
    Falls back to config.json if MongoDB is not configured or unreachable.
    Returns (config_dict, source).
    """
    default_cfg = load_default_config()
    db = get_database()
    if db is None:
        return default_cfg, "fallback"

    try:
        col = db["site_config"]
        doc = col.find_one({"_id": CONFIG_DOC_ID})
        if doc is None:
            seed_doc = copy.deepcopy(default_cfg)
            seed_doc["_id"] = CONFIG_DOC_ID
            seed_doc["_updatedAt"] = datetime.now(timezone.utc).isoformat()
            col.insert_one(seed_doc)
            return default_cfg, "mongodb"

        doc.pop("_id", None)
        updated_at = doc.pop("_updatedAt", None)
        merged = _deep_merge(default_cfg, doc)
        if updated_at:
            merged["_updatedAt"] = updated_at
        return merged, "mongodb"
    except PyMongoError:
        return default_cfg, "fallback"


def save_portfolio_config(new_config: Dict[str, Any]) -> Dict[str, Any]:
    """Persist the full portfolio config to MongoDB Atlas."""
    db = get_database()
    if db is None:
        raise RuntimeError("MongoDB Atlas is not configured. Please set MONGODB_URI in .env.")

    payload = copy.deepcopy(new_config)
    payload.pop("_id", None)
    payload["_updatedAt"] = datetime.now(timezone.utc).isoformat()

    col = db["site_config"]
    col.replace_one({"_id": CONFIG_DOC_ID}, {"_id": CONFIG_DOC_ID, **payload}, upsert=True)
    return payload


def update_config_section(section: str, section_data: Any) -> Dict[str, Any]:
    """Update a single top-level section of the portfolio config in MongoDB Atlas."""
    db = get_database()
    if db is None:
        raise RuntimeError("MongoDB Atlas is not configured. Please set MONGODB_URI in .env.")

    current, _ = get_portfolio_config()
    current[section] = section_data
    return save_portfolio_config(current)


def reset_portfolio_config() -> Dict[str, Any]:
    """Reset the MongoDB Atlas config back to config.json defaults."""
    default_cfg = load_default_config()
    return save_portfolio_config(default_cfg)


def save_resume_file(filename: str, content_type: str, data: bytes) -> Dict[str, Any]:
    """Store an uploaded resume PDF in MongoDB Atlas and update profile.resumeFile."""
    db = get_database()
    if db is None:
        raise RuntimeError("MongoDB Atlas is not configured. Please set MONGODB_URI in .env.")

    now = datetime.now(timezone.utc).isoformat()
    assets = db["site_assets"]
    assets.replace_one(
        {"_id": RESUME_DOC_ID},
        {
            "_id": RESUME_DOC_ID,
            "filename": filename,
            "content_type": content_type,
            "data": Binary(data),
            "size": len(data),
            "updated_at": now,
        },
        upsert=True,
    )

    version_ts = int(datetime.now(timezone.utc).timestamp())
    resume_url = f"/api/resume/file?v={version_ts}"
    current, _ = get_portfolio_config()
    current.setdefault("profile", {})["resumeFile"] = resume_url
    current["profile"]["resumeFileName"] = filename
    save_portfolio_config(current)

    return {"filename": filename, "size": len(data), "url": resume_url, "updated_at": now}


def get_resume_file() -> Optional[Dict[str, Any]]:
    """Retrieve the uploaded resume PDF from MongoDB Atlas, if present."""
    db = get_database()
    if db is None:
        return None

    try:
        doc = db["site_assets"].find_one({"_id": RESUME_DOC_ID})
        return doc
    except PyMongoError:
        return None
