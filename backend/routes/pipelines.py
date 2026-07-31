"""
Pipelines Routes
--------------
This file contains the API routes for pipeline operations.
"""

import logging
import uuid
import numpy as np
import os
from flask import Blueprint, jsonify, request
import joblib
import pandas as pd

from services.artifacts import artifact_dir, is_valid_id
from services.auth import current_user_id, require_auth
from services.supabase_client import get_supabase_client
from routes.datasets import get_dataset_info

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
pipelines_bp = Blueprint('pipelines', __name__)

@pipelines_bp.route('/', methods=['GET'])
@require_auth
def get_pipelines():
    """Get all saved pipelines for a user"""
    user_id = current_user_id()
    
    try:
        # Get pipelines from Supabase
        supabase = get_supabase_client()
        response = supabase.table('pipelines').select('*').eq('user_id', user_id).execute()
        
        if not response.data:
            return jsonify([])
        
        pipeline_list = []
        for pipeline in response.data:
            pipeline_list.append({
                "id": pipeline["id"],
                "name": pipeline["name"],
                "model": pipeline["model_name"],
                "date": pipeline["created_at"],
                "metrics": pipeline["evaluation_metrics"]
            })
        
        return jsonify(pipeline_list)
    
    except Exception as e:
        logger.error(f"Error getting pipelines: {str(e)}")
        return jsonify({"error": str(e)}), 500

@pipelines_bp.route('/', methods=['POST'])
@require_auth
def save_pipeline():
    """Save a pipeline with a custom name"""
    data = request.json
    pipeline_id = data.get("pipeline_id")
    pipeline_name = data.get("name")
    user_id = current_user_id()
    
    if not pipeline_id or not pipeline_name:
        return jsonify({"error": "Pipeline ID and name are required"}), 400
    
    if not is_valid_id(pipeline_id):
        return jsonify({"error": "Invalid pipeline ID"}), 400
    
    try:
        # Update the pipeline name in Supabase
        supabase = get_supabase_client()
        response = supabase.table('pipelines').update({"name": pipeline_name}).eq('id', pipeline_id).eq('user_id', user_id).execute()
        
        if not response.data or len(response.data) == 0:
            return jsonify({"error": "Pipeline not found or you don't have permission to update it"}), 404
        
        return jsonify({
            "message": "Pipeline saved successfully",
            "pipeline_id": pipeline_id
        })
    
    except Exception as e:
        logger.error(f"Error saving pipeline: {str(e)}")
        return jsonify({"error": str(e)}), 500

@pipelines_bp.route('/<pipeline_id>', methods=['DELETE'])
@require_auth
def delete_pipeline(pipeline_id):
    """Delete a saved pipeline"""
    user_id = current_user_id()
    
    if not is_valid_id(pipeline_id):
        return jsonify({"error": "Invalid pipeline ID"}), 400
    
    try:
        # Delete the pipeline from Supabase
        supabase = get_supabase_client()
        response = supabase.table('pipelines').delete().eq('id', pipeline_id).eq('user_id', user_id).execute()
        
        if not response.data or len(response.data) == 0:
            return jsonify({"error": "Pipeline not found or you don't have permission to delete it"}), 404
        
        # Delete model artifacts
        model_dir = artifact_dir("models", pipeline_id)
        if os.path.exists(model_dir):
            import shutil
            shutil.rmtree(model_dir)
        
        return jsonify({
            "message": "Pipeline deleted successfully"
        })
    
    except Exception as e:
        logger.error(f"Error deleting pipeline: {str(e)}")
        return jsonify({"error": str(e)}), 500

@pipelines_bp.route('/predict', methods=['POST'])
@require_auth
def predict():
    """Make predictions using a trained model"""
    data = request.json
    pipeline_id = data.get("pipeline_id")
    input_data = data.get("data")
    user_id = current_user_id()
    
    if not pipeline_id or not input_data:
        return jsonify({"error": "Pipeline ID and input data are required"}), 400
    
    if not is_valid_id(pipeline_id):
        return jsonify({"error": "Invalid pipeline ID"}), 400
    
    if not isinstance(input_data, dict):
        return jsonify({"error": "Input data must be an object of feature values"}), 400
    
    try:
        # Get pipeline info from Supabase
        supabase = get_supabase_client()
        pipeline_response = supabase.table('pipelines').select('*').eq('id', pipeline_id).eq('user_id', user_id).execute()
        
        if not pipeline_response.data or len(pipeline_response.data) == 0:
            return jsonify({"error": "Pipeline not found or you don't have permission to use it"}), 404
        
        pipeline = pipeline_response.data[0]
        session_id = pipeline["session_id"]
        
        # Get session info
        session_response = supabase.table('sessions').select('*').eq('id', session_id).execute()
        
        if not session_response.data or len(session_response.data) == 0:
            return jsonify({"error": "Session not found"}), 404
        
        session = session_response.data[0]
        
        if not is_valid_id(session_id):
            return jsonify({"error": "Invalid session ID"}), 400
        
        # Load model and preprocessor
        model_path = os.path.join(artifact_dir("models", pipeline_id), "model.joblib")
        preprocessor_path = os.path.join(artifact_dir("preprocessing", session_id), "preprocessor.joblib")
        
        if not os.path.exists(model_path) or not os.path.exists(preprocessor_path):
            return jsonify({"error": "Model or preprocessor artifacts not found"}), 404
        
        model = joblib.load(model_path)
        preprocessor = joblib.load(preprocessor_path)
        
        # Convert input data to DataFrame
        input_df = pd.DataFrame([input_data])
        
        # Preprocess the input data
        X_processed = preprocessor.transform(input_df)
        
        # Make prediction
        prediction = model.predict(X_processed)[0]
        
        # Get prediction probabilities if available
        probabilities = None
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(X_processed)[0].tolist()
        
        return jsonify({
            "prediction": prediction.item() if isinstance(prediction, np.ndarray) else prediction,
            "probabilities": probabilities
        })
        
    except Exception as e:
        logger.error(f"Error making prediction: {str(e)}")
        return jsonify({"error": str(e)}), 500
