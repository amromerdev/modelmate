"""
Pipeline Helpers
----------------
Shared persistence of trained pipelines to Supabase.
"""
import logging

from services.supabase_client import get_supabase_client
from utils.responses import ApiError

logger = logging.getLogger(__name__)


def store_pipeline(pipeline_id, user_id, session_id, name, model_name, model_type, metrics,
                   required=True):
    """Insert a pipeline row.

    With ``required=True`` a database error raises ApiError(500); otherwise the
    error is logged and ignored so the run can still be returned to the client.
    """
    pipeline_data = {
        "id": pipeline_id,
        "user_id": user_id,
        "session_id": session_id,
        "name": name,
        "model_name": model_name,
        "model_type": model_type,
        "evaluation_metrics": metrics,
    }

    try:
        supabase = get_supabase_client()
        response = supabase.table('pipelines').insert(pipeline_data).execute()
    except Exception as e:
        logger.error(f"Error storing pipeline in Supabase: {str(e)}")
        if required:
            raise ApiError(f"Database error: {str(e)}", 500)
        return None

    if getattr(response, 'error', None):
        logger.error(f"Error storing pipeline in Supabase: {response.error}")
        if required:
            raise ApiError(f"Database error: {response.error}", 500)

    return response
