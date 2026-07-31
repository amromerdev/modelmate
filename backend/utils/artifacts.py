"""
Artifact Helpers
----------------
Shared access to the on-disk artifacts produced by preprocessing, training
and AutoML runs.

Layout:
    artifacts/preprocessing/<session_id>/{X_train,X_test,y_train,y_test}.npy
    artifacts/preprocessing/<session_id>/{preprocessor.joblib,metadata.json}
    artifacts/models/<pipeline_id>/{model.joblib,metadata.json}
"""
import json
import os

import joblib
import numpy as np

from utils.responses import ApiError

ARTIFACTS_ROOT = "artifacts"


def preprocessing_dir(session_id):
    return f"{ARTIFACTS_ROOT}/preprocessing/{session_id}"


def model_dir(pipeline_id):
    return f"{ARTIFACTS_ROOT}/models/{pipeline_id}"


def automl_dir(session_id):
    return f"{ARTIFACTS_ROOT}/automl/{session_id}"


def load_model(pipeline_id):
    """Load a trained model, raising ApiError(404) when it is missing."""
    model_path = f"{model_dir(pipeline_id)}/model.joblib"
    if not os.path.exists(model_path):
        raise ApiError("Model not found", 404)
    return joblib.load(model_path)


def save_model(model, pipeline_id):
    """Persist a trained model and return its directory."""
    directory = model_dir(pipeline_id)
    os.makedirs(directory, exist_ok=True)
    joblib.dump(model, f"{directory}/model.joblib")
    return directory


def save_metadata(directory, metadata):
    os.makedirs(directory, exist_ok=True)
    with open(f"{directory}/metadata.json", "w") as f:
        json.dump(metadata, f)


def require_preprocessing_dir(session_id):
    directory = preprocessing_dir(session_id)
    if not os.path.exists(directory):
        raise ApiError("Preprocessing artifacts not found", 404)
    return directory


def load_preprocessing_arrays(session_id, names=("X_train", "X_test", "y_train", "y_test")):
    """Load the requested preprocessing arrays as a dict keyed by array name."""
    directory = require_preprocessing_dir(session_id)
    arrays = {}
    for name in names:
        path = f"{directory}/{name}.npy"
        if not os.path.exists(path):
            raise ApiError(f"Preprocessing artifact {name} not found", 404)
        arrays[name] = np.load(path)
    return arrays


def load_preprocessing_metadata(session_id, required=True):
    """Load metadata.json for a preprocessing session."""
    directory = preprocessing_dir(session_id)
    metadata_path = f"{directory}/metadata.json"
    if not os.path.exists(metadata_path):
        if required:
            raise ApiError("Metadata not found", 404)
        return None
    with open(metadata_path, 'r') as f:
        return json.load(f)


def load_feature_names(session_id):
    """Feature names for a session, from feature_names.json or metadata.json."""
    directory = preprocessing_dir(session_id)
    feature_names_path = f"{directory}/feature_names.json"
    if os.path.exists(feature_names_path):
        with open(feature_names_path, 'r') as f:
            return json.load(f)
    metadata = load_preprocessing_metadata(session_id, required=False)
    return (metadata or {}).get("feature_names")
