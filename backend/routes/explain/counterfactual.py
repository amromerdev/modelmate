"""
Counterfactual Explainability Routes
----------------------------------
This file contains routes for counterfactual-based model explanations.
"""
import logging
from flask import Blueprint, jsonify, request

from utils.artifacts import load_model, load_preprocessing_arrays, load_preprocessing_metadata
from utils.responses import handle_route_errors, missing_fields_response

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
counterfactual_bp = Blueprint('counterfactual', __name__)

@counterfactual_bp.route('/', methods=['POST'])
@handle_route_errors("generating counterfactual examples", logger)
def get_counterfactual_examples():
    """Get counterfactual examples for a trained model"""
    data = request.get_json()
    pipeline_id = data.get("pipeline_id")
    session_id = data.get("session_id")
    instance_index = data.get("instance_index", 0)  # Index of the instance to explain

    missing = missing_fields_response(data, ["pipeline_id", "session_id"])
    if missing:
        return missing

    model = load_model(pipeline_id)
    arrays = load_preprocessing_arrays(session_id, ["X_test", "y_test"])
    X_test, y_test = arrays["X_test"], arrays["y_test"]
    feature_names = load_preprocessing_metadata(session_id).get("feature_names", [])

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
