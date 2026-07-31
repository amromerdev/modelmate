"""
Session Helpers
---------------
Shared lookup of a preprocessing session. A session may live in Supabase, in
the in-memory ``SESSIONS`` config (demo fallback) or only as the metadata
written next to the preprocessing artifacts.
"""
import logging
from datetime import datetime

from flask import current_app

from services.supabase_client import get_supabase_client
from utils.artifacts import load_preprocessing_metadata
from utils.responses import ApiError

logger = logging.getLogger(__name__)


def _session_from_supabase(session_id):
    try:
        supabase = get_supabase_client()
        response = supabase.table('sessions').select('*').eq('id', session_id).execute()
        if response.data:
            return response.data[0]
    except Exception as e:
        logger.error(f"Error retrieving session from Supabase: {str(e)}")
    return None


def _session_from_memory(session_id):
    sessions = current_app.config.get('SESSIONS', {})
    return sessions.get(session_id)


def _session_from_artifacts(session_id, user_id=None):
    metadata = load_preprocessing_metadata(session_id, required=False)
    if metadata is None:
        return None
    return {
        "id": session_id,
        "user_id": user_id,
        "dataset_name": metadata.get("dataset_name", "unknown"),
        "dataset_type": "classification",
        "feature_count": len(metadata.get("feature_names", [])),
        "created_at": metadata.get("created_at", datetime.now().isoformat()),
    }


def load_session(session_id, user_id=None):
    """Return the session for ``session_id`` or raise ApiError(404)."""
    session = (
        _session_from_supabase(session_id)
        or _session_from_memory(session_id)
        or _session_from_artifacts(session_id, user_id)
    )
    if not session:
        raise ApiError("Session not found", 404)
    return session


def problem_type_for(dataset_type):
    """Map a dataset type onto the problem type used to pick models/metrics."""
    if dataset_type == "time series":
        return "time series"
    if dataset_type in ["classification", "image classification"]:
        return "classification"
    return "regression"
