"""
Artifact Path Helpers
---------------------
Client supplied identifiers are used to build artifact paths, so they are
validated as UUIDs to keep them from escaping the artifacts directory.
"""
import os
from uuid import UUID

ARTIFACTS_ROOT = "artifacts"


def is_valid_id(value) -> bool:
    """True when the value is a well formed UUID."""
    if not isinstance(value, str):
        return False
    try:
        UUID(value)
    except ValueError:
        return False
    return True


def artifact_dir(kind: str, identifier: str) -> str:
    """Path of an artifact directory, e.g. artifacts/models/<pipeline_id>."""
    if not is_valid_id(identifier):
        raise ValueError(f"Invalid identifier: {identifier}")
    return os.path.join(ARTIFACTS_ROOT, kind, identifier)
