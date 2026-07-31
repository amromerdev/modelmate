"""
Response Helpers
----------------
Shared helpers for building JSON error responses and for the
"log the exception, return a 500" pattern used by every route.
"""
import logging
from functools import wraps

from flask import jsonify, request


class ApiError(Exception):
    """An error that should be returned to the client with a specific status."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def error_response(message, status=400):
    return jsonify({"error": message}), status


def missing_fields_response(data, required_fields):
    """Return an error response if any required field is missing, else None."""
    missing = [field for field in required_fields if not (data or {}).get(field)]
    if not missing:
        return None
    if len(missing) == 1:
        return error_response(f"{missing[0]} is required", 400)
    return error_response(f"Missing required parameters ({', '.join(missing)})", 400)


def handle_route_errors(action, logger=None, handle_options=False):
    """Wrap a route so ApiError becomes its status and anything else becomes a 500.

    ``action`` is used in the log message, e.g. "generating SHAP values".
    """
    log = logger or logging.getLogger(__name__)

    def decorator(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            if handle_options and request.method == 'OPTIONS':
                return '', 200
            try:
                return view(*args, **kwargs)
            except ApiError as e:
                return error_response(e.message, e.status)
            except Exception as e:
                log.error(f"Error {action}: {str(e)}", exc_info=True)
                return error_response(str(e), 500)

        return wrapper

    return decorator
