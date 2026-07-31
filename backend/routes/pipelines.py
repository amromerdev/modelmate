"""
Pipelines Routes
--------------
This file contains the API routes for pipeline operations.
"""

import logging
import numpy as np
import os
import shutil
from flask import Blueprint, jsonify, request
import joblib
import pandas as pd

from services.supabase_client import get_supabase_client
from utils.artifacts import model_dir, preprocessing_dir
from utils.responses import ApiError, handle_route_errors, missing_fields_response

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
pipelines_bp = Blueprint('pipelines', __name__)

@pipelines_bp.route('/', methods=['GET'])
@handle_route_errors("getting pipelines", logger)
def get_pipelines():
    """Get all saved pipelines for a user"""
    user_id = request.args.get('user_id')

    missing = missing_fields_response(request.args, ["user_id"])
    if missing:
        return missing

    # Get pipelines from Supabase
    supabase = get_supabase_client()
    response = supabase.table('pipelines').select('*').eq('user_id', user_id).execute()

    if not response.data:
        return jsonify([])

    return jsonify([
        {
            "id": pipeline["id"],
            "name": pipeline["name"],
            "model": pipeline["model_name"],
            "date": pipeline["created_at"],
            "metrics": pipeline["evaluation_metrics"]
        }
        for pipeline in response.data
    ])

@pipelines_bp.route('/', methods=['POST'])
@handle_route_errors("saving pipeline", logger)
def save_pipeline():
    """Save a pipeline with a custom name"""
    data = request.json
    pipeline_id = data.get("pipeline_id")
    pipeline_name = data.get("name")
    user_id = data.get("user_id")

    missing = missing_fields_response(data, ["pipeline_id", "name", "user_id"])
    if missing:
        return missing

    # Update the pipeline name in Supabase
    supabase = get_supabase_client()
    response = supabase.table('pipelines').update({"name": pipeline_name}).eq('id', pipeline_id).eq('user_id', user_id).execute()

    if not response.data:
        raise ApiError("Pipeline not found or you don't have permission to update it", 404)

    return jsonify({
        "message": "Pipeline saved successfully",
        "pipeline_id": pipeline_id
    })

@pipelines_bp.route('/<pipeline_id>', methods=['DELETE'])
@handle_route_errors("deleting pipeline", logger)
def delete_pipeline(pipeline_id):
    """Delete a saved pipeline"""
    user_id = request.args.get('user_id')

    missing = missing_fields_response(request.args, ["user_id"])
    if missing:
        return missing

    # Delete the pipeline from Supabase
    supabase = get_supabase_client()
    response = supabase.table('pipelines').delete().eq('id', pipeline_id).eq('user_id', user_id).execute()

    if not response.data:
        raise ApiError("Pipeline not found or you don't have permission to delete it", 404)

    # Delete model artifacts
    directory = model_dir(pipeline_id)
    if os.path.exists(directory):
        shutil.rmtree(directory)

    return jsonify({
        "message": "Pipeline deleted successfully"
    })

@pipelines_bp.route('/predict', methods=['POST'])
@handle_route_errors("making prediction", logger)
def predict():
    """Make predictions using a trained model"""
    data = request.json
    pipeline_id = data.get("pipeline_id")
    input_data = data.get("data")
    user_id = data.get("user_id")

    missing = missing_fields_response(data, ["pipeline_id", "data", "user_id"])
    if missing:
        return missing

    # Get pipeline info from Supabase
    supabase = get_supabase_client()
    pipeline_response = supabase.table('pipelines').select('*').eq('id', pipeline_id).eq('user_id', user_id).execute()

    if not pipeline_response.data:
        raise ApiError("Pipeline not found or you don't have permission to use it", 404)

    session_id = pipeline_response.data[0]["session_id"]

    # Get session info
    session_response = supabase.table('sessions').select('*').eq('id', session_id).execute()

    if not session_response.data:
        raise ApiError("Session not found", 404)

    # Load model and preprocessor
    model_path = f"{model_dir(pipeline_id)}/model.joblib"
    preprocessor_path = f"{preprocessing_dir(session_id)}/preprocessor.joblib"

    if not os.path.exists(model_path) or not os.path.exists(preprocessor_path):
        raise ApiError("Model or preprocessor artifacts not found", 404)

    model = joblib.load(model_path)
    preprocessor = joblib.load(preprocessor_path)

    # Preprocess the input data and predict
    X_processed = preprocessor.transform(pd.DataFrame([input_data]))
    prediction = model.predict(X_processed)[0]

    # Get prediction probabilities if available
    probabilities = None
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(X_processed)[0].tolist()

    return jsonify({
        "prediction": prediction.item() if isinstance(prediction, np.ndarray) else prediction,
        "probabilities": probabilities
    })
