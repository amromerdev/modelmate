"""
Main Explainability Route
------------------------
This file contains the main route for model explainability.
"""
import logging
from flask import Blueprint, jsonify, request
from routes.explain.shap import shap_bp
from routes.explain.counterfactual import counterfactual_bp

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
explain_bp = Blueprint('explain', __name__)

# Register sub-blueprints
explain_bp.register_blueprint(shap_bp, url_prefix='/shap')
explain_bp.register_blueprint(counterfactual_bp, url_prefix='/counterfactual')

@explain_bp.route('/', methods=['GET'])
def explain_info():
    """Get information about available explainability methods"""
    return jsonify({
        "available_methods": [
            {
                "name": "SHAP",
                "description": "SHapley Additive exPlanations for understanding feature importance",
                "endpoint": "/api/explain/shap"
            },
            {
                "name": "Counterfactual",
                "description": "Counterfactual examples that show how to change the prediction",
                "endpoint": "/api/explain/counterfactual"
            }
        ]
    })
