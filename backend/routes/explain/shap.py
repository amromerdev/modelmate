"""
SHAP Explainability Routes
-------------------------
This file contains routes for SHAP-based model explanations.
"""
import logging
import numpy as np
import pandas as pd
import joblib
import os
import json
from flask import Blueprint, jsonify, request, current_app
import shap
from services.artifacts import artifact_dir, is_valid_id
from services.auth import current_user_id, require_auth
from services.supabase_client import get_supabase_client, pipeline_owner, session_owner

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
shap_bp = Blueprint('shap', __name__)

@shap_bp.route('/', methods=['POST'])
@require_auth
def get_shap_values():
    """Get SHAP values for a trained model"""
    try:
        data = request.get_json()
        pipeline_id = data.get("pipeline_id")
        session_id = data.get("session_id")
        sample_count = data.get("sample_count", 10)  # Number of samples to explain
        
        if not pipeline_id or not session_id:
            return jsonify({"error": "Pipeline ID and session ID are required"}), 400
        
        if not is_valid_id(pipeline_id) or not is_valid_id(session_id):
            return jsonify({"error": "Invalid pipeline ID or session ID"}), 400
        
        if not isinstance(sample_count, int) or sample_count < 1:
            return jsonify({"error": "Sample count must be a positive integer"}), 400
        
        user_id = current_user_id()
        if pipeline_owner(pipeline_id) != user_id or session_owner(session_id) != user_id:
            return jsonify({"error": "Pipeline not found"}), 404
        
        # Load the model
        model_path = os.path.join(artifact_dir("models", pipeline_id), "model.joblib")
        if not os.path.exists(model_path):
            return jsonify({"error": "Model not found"}), 404
        
        model = joblib.load(model_path)
        
        # Load preprocessing artifacts
        preprocessing_dir = artifact_dir("preprocessing", session_id)
        if not os.path.exists(preprocessing_dir):
            return jsonify({"error": "Preprocessing artifacts not found"}), 404
        
        X_test = np.load(f"{preprocessing_dir}/X_test.npy")
        
        # Load metadata to get feature names
        metadata_path = f"{preprocessing_dir}/metadata.json"
        if not os.path.exists(metadata_path):
            return jsonify({"error": "Metadata not found"}), 404
        
        with open(metadata_path, 'r') as f:
            metadata = json.load(f)
        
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
        
        # Convert to list for JSON serialization
        shap_values_list = shap_values.tolist()
        base_value_float = float(base_value)
        
        # Prepare feature values for display
        feature_values = []
        for i in range(sample_count):
            sample_values = {}
            for j, feature in enumerate(feature_names):
                if j < X_sample.shape[1]:
                    sample_values[feature] = float(X_sample[i, j])
            feature_values.append(sample_values)
        
        return jsonify({
            "shap_values": shap_values_list,
            "base_value": base_value_float,
            "feature_names": feature_names,
            "feature_values": feature_values
        })
        
    except Exception as e:
        logger.error(f"Error generating SHAP values: {str(e)}")
        return jsonify({"error": str(e)}), 500
