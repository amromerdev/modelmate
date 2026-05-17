"""
Explainability Routes
--------------------
This package contains routes for model explainability features.
"""
from flask import Blueprint

# Create blueprint
explain_bp = Blueprint('explain', __name__)

# Import routes after blueprint creation to avoid circular imports
from routes.explain.shap import shap_bp
from routes.explain.counterfactual import counterfactual_bp

# Register sub-blueprints
explain_bp.register_blueprint(shap_bp, url_prefix='/shap')
explain_bp.register_blueprint(counterfactual_bp, url_prefix='/counterfactual')

@explain_bp.route('/', methods=['GET'])
def explain_info():
    """Get information about available explainability methods"""
    from flask import jsonify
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
