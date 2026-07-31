"""
Authentication Service
----------------------
Verifies Supabase access tokens sent by the frontend and exposes the
authenticated user to the route handlers.
"""
import logging
import os
from functools import wraps

import requests
from flask import g, jsonify, request

logger = logging.getLogger(__name__)

AUTH_TIMEOUT_SECONDS = 10


def _verify_access_token(token: str):
    """Return the Supabase user for a valid access token, otherwise None."""
    supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
    anon_key = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

    if not supabase_url or not anon_key:
        raise RuntimeError(
            "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set "
            "to verify access tokens"
        )

    response = requests.get(
        f"{supabase_url.rstrip('/')}/auth/v1/user",
        headers={"Authorization": f"Bearer {token}", "apikey": anon_key},
        timeout=AUTH_TIMEOUT_SECONDS,
    )

    if response.status_code != 200:
        return None

    user = response.json()
    return user if user.get("id") else None


def require_auth(view):
    """Reject requests without a valid Supabase access token."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        if request.method == "OPTIONS":
            return view(*args, **kwargs)

        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify({"error": "Missing or invalid authorization header"}), 401

        try:
            user = _verify_access_token(header[len("Bearer "):])
        except Exception as e:
            logger.error(f"Error verifying access token: {str(e)}")
            return jsonify({"error": "Could not verify credentials"}), 503

        if not user:
            return jsonify({"error": "Invalid or expired token"}), 401

        g.user = user
        g.user_id = user["id"]
        return view(*args, **kwargs)

    return wrapper


def current_user_id() -> str:
    """The id of the user authenticated for the current request."""
    return g.user_id
