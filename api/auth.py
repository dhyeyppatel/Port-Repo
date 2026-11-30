import hmac
import os
from datetime import datetime, timedelta, timezone
from typing import Dict

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

security = HTTPBearer(auto_error=False)


def _get_jwt_secret() -> str:
    return os.getenv("JWT_SECRET", "dev-fallback-secret-change-in-env").strip()


def _get_jwt_hours() -> int:
    try:
        return int(os.getenv("JWT_EXPIRES_HOURS", "24"))
    except ValueError:
        return 24


def verify_admin_credentials(username: str, password: str) -> bool:
    """Verify admin username and password using constant-time comparison."""
    expected_user = os.getenv("ADMIN_USERNAME", "admin").strip()
    expected_pass = os.getenv("ADMIN_PASSWORD", "changeme123")

    user_ok = hmac.compare_digest(username.encode("utf-8"), expected_user.encode("utf-8"))
    pass_ok = hmac.compare_digest(password.encode("utf-8"), expected_pass.encode("utf-8"))
    return user_ok and pass_ok


def create_access_token(username: str) -> Dict[str, object]:
    """Create a signed HS256 JWT token for the authenticated admin."""
    hours = _get_jwt_hours()
    now = datetime.now(timezone.utc)
    exp = now + timedelta(hours=hours)
    payload = {
        "sub": username,
        "role": "admin",
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
    }
    token = jwt.encode(payload, _get_jwt_secret(), algorithm="HS256")
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": hours * 3600,
        "username": username,
    }


def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> str:
    """FastAPI dependency that validates the Bearer JWT token."""
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
        )

    token = credentials.credentials
    try:
        payload = jwt.decode(token, _get_jwt_secret(), algorithms=["HS256"])
        username = payload.get("sub")
        if not username or payload.get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid admin token",
            )
        return str(username)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again.",
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
        )
