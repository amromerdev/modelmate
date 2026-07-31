"""
SHAP Explainability Routes
-------------------------
This file contains routes for SHAP-based model explanations.
"""
import logging
from flask import Blueprint, jsonify, request
import shap

from utils.artifacts import load_model, load_preprocessing_arrays, load_preprocessing_metadata
from utils.responses import handle_route_errors, missing_fields_response

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
shap_bp = Blueprint('shap', __name__)

@shap_bp.route('/', methods=['POST'])
@handle_route_errors("generating SHAP values", logger)
def get_shap_values():
    """Get SHAP values for a trained model"""
    data = request.get_json()
    pipeline_id = data.get("pipeline_id")
    session_id = data.get("session_id")
    sample_count = data.get("sample_count", 10)  # Number of samples to explain

    missing = missing_fields_response(data, ["pipeline_id", "session_id"])
    if missing:
        return missing

    model = load_model(pipeline_id)
    X_test = load_preprocessing_arrays(session_id, ["X_test"])["X_test"]
    metadata = load_preprocessing_metadata(session_id)
    feature_names = metadata.get("feature_names", [])

    # Limit the number of samples for explanation
    if sample_count > X_test.shape[0]:
        sample_count = X_test.shape[0]

    X_sample = X_test[:sample_count]

    # Create a SHAP explainer based on model type
    if hasattr(model, "predict_proba"):
        # For classifiers
        explainer = shap.KernelExplainer(model.predict_proba, X_sample[:5])
        shap_values = explainer.shap_values(X_sample)

        # For multi-class, we'll just use the first class for simplicity
        if isinstance(shap_values, list):
            shap_values = shap_values[0]

        base_value = explainer.expected_value
        if isinstance(base_value, list):
            base_value = base_value[0]
    else:
        # For regressors
        explainer = shap.KernelExplainer(model.predict, X_sample[:5])
        shap_values = explainer.shap_values(X_sample)
        base_value = explainer.expected_value

    # Prepare feature values for display
    feature_values = []
    for i in range(sample_count):
        sample_values = {}
        for j, feature in enumerate(feature_names):
            if j < X_sample.shape[1]:
                sample_values[feature] = float(X_sample[i, j])
        feature_values.append(sample_values)

    return jsonify({
        "shap_values": shap_values.tolist(),
        "base_value": float(base_value),
        "feature_names": feature_names,
        "feature_values": feature_values
    })
