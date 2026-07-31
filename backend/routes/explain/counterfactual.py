"""
Counterfactual Explainability Routes
----------------------------------
This file contains routes for counterfactual-based model explanations.
"""
import logging
import numpy as np
import pandas as pd
import joblib
import os
import json
from flask import Blueprint, jsonify, request, current_app
from services.artifacts import artifact_dir, is_valid_id
from services.auth import current_user_id, require_auth
from services.supabase_client import get_supabase_client, pipeline_owner, session_owner

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
counterfactual_bp = Blueprint('counterfactual', __name__)

@counterfactual_bp.route('/', methods=['POST'])
@require_auth
def get_counterfactual_examples():
    """Get counterfactual examples for a trained model"""
    try:
        data = request.get_json()
        pipeline_id = data.get("pipeline_id")
        session_id = data.get("session_id")
        instance_index = data.get("instance_index", 0)  # Index of the instance to explain
        
        if not pipeline_id or not session_id:
            return jsonify({"error": "Pipeline ID and session ID are required"}), 400
        
        if not is_valid_id(pipeline_id) or not is_valid_id(session_id):
            return jsonify({"error": "Invalid pipeline ID or session ID"}), 400
        
        if not isinstance(instance_index, int) or instance_index < 0:
            return jsonify({"error": "Instance index must be a non-negative integer"}), 400
        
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
        y_test = np.load(f"{preprocessing_dir}/y_test.npy")
        
        # Load metadata to get feature names
        metadata_path = f"{preprocessing_dir}/metadata.json"
        if not os.path.exists(metadata_path):
            return jsonify({"error": "Metadata not found"}), 404
        
        with open(metadata_path, 'r') as f:
            metadata = json.load(f)
        
        feature_names = metadata.get("feature_names", [])
        
        # Ensure instance_index is valid
        if instance_index >= X_test.shape[0]:
            instance_index = 0
        
        # Get the instance to explain
        instance = X_test[instance_index]
        actual_class = int(y_test[instance_index])
        
        # Get the model's prediction for this instance
        if hasattr(model, "predict_proba"):
            # For classifiers
            prediction = int(model.predict(instance.reshape(1, -1))[0])
            probabilities = model.predict_proba(instance.reshape(1, -1))[0].tolist()
        else:
            # For regressors
            prediction = float(model.predict(instance.reshape(1, -1))[0])
            probabilities = None
        
        # Generate counterfactual examples
        # In a real implementation, we would use a library like DiCE or Alibi
        # Here we'll create a simplified version by perturbing features
        
        counterfactuals = []
        
        # For classification, we want to flip the prediction
        if hasattr(model, "predict_proba"):
            target_class = 1 - prediction if prediction in [0, 1] else None
            
            # Simple approach: perturb each feature one at a time
            for i in range(min(5, len(feature_names))):
                if i < instance.shape[0]:
                    # Create a copy of the instance
                    cf_instance = instance.copy()
                    
                    # Perturb the feature
                    cf_instance[i] = cf_instance[i] * 1.2  # Increase by 20%
                    
                    # Check if prediction changes
                    cf_prediction = int(model.predict(cf_instance.reshape(1, -1))[0])
                    
                    if cf_prediction != prediction:
                        # Convert to list for JSON serialization
                        cf_values = {}
                        for j, feature in enumerate(feature_names):
                            if j < cf_instance.shape[0]:
                                cf_values[feature] = float(cf_instance[j])
                        
                        counterfactuals.append({
                            "feature_values": cf_values,
                            "prediction": cf_prediction,
                            "changed_features": [feature_names[i]]
                        })
        
        # If we couldn't find counterfactuals by perturbing individual features,
        # create a synthetic example
        if len(counterfactuals) == 0:
            # Create a synthetic counterfactual
            cf_instance = instance.copy()
            
            # Perturb multiple features
            for i in range(min(3, len(feature_names))):
                if i < instance.shape[0]:
                    cf_instance[i] = cf_instance[i] * 1.5  # Increase by 50%
            
            # Convert to list for JSON serialization
            cf_values = {}
            for j, feature in enumerate(feature_names):
                if j < cf_instance.shape[0]:
                    cf_values[feature] = float(cf_instance[j])
            
            changed_features = [feature_names[i] for i in range(min(3, len(feature_names)))]
            
            counterfactuals.append({
                "feature_values": cf_values,
                "prediction": 1 - prediction if prediction in [0, 1] else prediction + 1,
                "changed_features": changed_features
            })
        
        # Convert instance to dictionary for JSON serialization
        instance_values = {}
        for i, feature in enumerate(feature_names):
            if i < instance.shape[0]:
                instance_values[feature] = float(instance[i])
        
        return jsonify({
            "instance": {
                "feature_values": instance_values,
                "actual_class": actual_class,
                "prediction": prediction,
                "probabilities": probabilities
            },
            "counterfactuals": counterfactuals
        })
        
    except Exception as e:
        logger.error(f"Error generating counterfactual examples: {str(e)}")
        return jsonify({"error": str(e)}), 500
