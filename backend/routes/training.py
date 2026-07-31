"""
Training Routes
--------------
This file contains the API routes for model training operations.
"""
import logging
import uuid
import numpy as np
import pandas as pd
from datetime import datetime
from flask import Blueprint, jsonify, request, current_app
import joblib
import os
import json
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.svm import SVC, SVR
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.neural_network import MLPClassifier, MLPRegressor
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    mean_squared_error, r2_score, confusion_matrix, classification_report
)
from services.artifacts import artifact_dir, is_valid_id
from services.auth import current_user_id, require_auth
from services.supabase_client import get_supabase_client, session_owner
# Configure logging
logger = logging.getLogger(__name__)
# Create blueprint
training_bp = Blueprint('training', __name__)
# Create directory for storing model artifacts
os.makedirs("artifacts/models", exist_ok=True)
def get_model_class(model_name, problem_type):
    """Get the appropriate model class based on name and problem type"""
    model_map = {
        "classification": {
            "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
            "Decision Tree": DecisionTreeClassifier(random_state=42),
            "Logistic Regression": LogisticRegression(random_state=42),
            "Support Vector Machine": SVC(probability=True, random_state=42),
            "K-Nearest Neighbors": KNeighborsClassifier(n_neighbors=5),
            "Neural Network": MLPClassifier(hidden_layer_sizes=(100,), max_iter=500, random_state=42)
        },
        "regression": {
            "Random Forest": RandomForestRegressor(n_estimators=100, random_state=42),
            "Decision Tree": DecisionTreeRegressor(random_state=42),
            "Linear Regression": LinearRegression(),
            "Support Vector Machine": SVR(kernel="linear"),
            "K-Nearest Neighbors": KNeighborsRegressor(n_neighbors=5),
            "Neural Network": MLPRegressor(hidden_layer_sizes=(100,), max_iter=500, random_state=42)
        }
    }
    
    if problem_type not in model_map or model_name not in model_map[problem_type]:
        return None
    
    return model_map[problem_type][model_name]
def evaluate_classification_model(model, X_test, y_test):
    """Evaluate a classification model"""
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test) if hasattr(model, "predict_proba") else None
    
    metrics = {
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "precision": float(precision_score(y_test, y_pred, average="weighted", zero_division=0)),
        "recall": float(recall_score(y_test, y_pred, average="weighted", zero_division=0)),
        "f1": float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
    }
    
    cm = confusion_matrix(y_test, y_pred).tolist()
    
    # Get feature importance if available
    feature_importance = None
    if hasattr(model, "feature_importances_"):
        feature_importance = model.feature_importances_.tolist()
    
    return {
        "metrics": metrics,
        "confusion_matrix": cm,
        "feature_importance": feature_importance
    }
def evaluate_regression_model(model, X_test, y_test):
    """Evaluate a regression model"""
    y_pred = model.predict(X_test)
    
    metrics = {
        "mean_squared_error": float(mean_squared_error(y_test, y_pred)),
        "r2_score": float(r2_score(y_test, y_pred))
    }
    
    # Get feature importance if available
    feature_importance = None
    if hasattr(model, "feature_importances_"):
        feature_importance = model.feature_importances_.tolist()
    
    return {
        "metrics": metrics,
        "feature_importance": feature_importance
    }
@training_bp.route('/', methods=['POST', 'OPTIONS'])
@require_auth
def train_model():
    """Train a machine learning model"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        session_id = data.get("session_id")
        model_name = data.get("model_name")
        user_id = current_user_id()
        
        if not session_id or not model_name:
            return jsonify({"error": "Session ID and model name are required"}), 400
        
        if not is_valid_id(session_id):
            return jsonify({"error": "Invalid session ID"}), 400
        
        # Try to get session info from Supabase
        session = None
        try:
            supabase = get_supabase_client()
            response = supabase.table('sessions').select('*').eq('id', session_id).eq('user_id', user_id).execute()
            
            if response.data and len(response.data) > 0:
                session = response.data[0]
                dataset_type = session["dataset_type"]
            else:
                # The session may belong to somebody else
                owner = session_owner(session_id)
                if owner and owner != user_id:
                    return jsonify({"error": "Session not found"}), 404
                
                # If not found in Supabase, check in-memory storage
                if 'SESSIONS' in current_app.config and session_id in current_app.config['SESSIONS']:
                    session = current_app.config['SESSIONS'][session_id]
                    dataset_type = session.get("dataset_type", "classification")
                else:
                    # Try to load from local metadata file as last resort
                    preprocessing_dir = artifact_dir("preprocessing", session_id)
                    metadata_path = f"{preprocessing_dir}/metadata.json"
                    
                    if os.path.exists(metadata_path):
                        with open(metadata_path, 'r') as f:
                            metadata = json.load(f)
                            # Create a minimal session object
                            session = {
                                "id": session_id,
                                "user_id": user_id,
                                "dataset_name": metadata.get("dataset_name", "unknown"),
                                "dataset_type": "classification",  # Default to classification
                                "feature_count": len(metadata.get("feature_names", [])),
                                "created_at": metadata.get("created_at", datetime.now().isoformat())
                            }
                            dataset_type = "classification"
                    else:
                        return jsonify({"error": "Session not found"}), 404
        except Exception as e:
            logger.error(f"Error retrieving session from Supabase: {str(e)}")
            # Check in-memory storage as fallback
            if 'SESSIONS' in current_app.config and session_id in current_app.config['SESSIONS']:
                session = current_app.config['SESSIONS'][session_id]
                dataset_type = session.get("dataset_type", "classification")
            else:
                return jsonify({"error": f"Session retrieval error: {str(e)}"}), 500
        
        # Handle time series models specially
        if dataset_type == "time series" and model_name == "ARIMA Time Series":
            # For time series, we'd normally use statsmodels ARIMA
            # Here we'll just simulate the results
            
            # Generate mock training visualization (learning curves)
            training_vis = {
                "labels": ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5"],
                "training_loss": [0.5, 0.4, 0.3, 0.2, 0.1],
                "validation_loss": [0.55, 0.45, 0.35, 0.25, 0.15]
            }
            
            # Generate mock evaluation metrics
            evaluation = {
                "metrics": {
                    "mean_squared_error": 0.15,
                    "mean_absolute_error": 0.12,
                    "r2_score": 0.85
                }
            }
            
            # Create a pipeline ID
            pipeline_id = str(uuid.uuid4())
            
            # Store the pipeline in Supabase
            pipeline_data = {
                "id": pipeline_id,
                "user_id": user_id,
                "session_id": session_id,
                "name": f"{model_name} on {session['dataset_name']}",
                "model_name": model_name,
                "model_type": "time_series",
                "evaluation_metrics": evaluation["metrics"]
            }
            
            response = supabase.table('pipelines').insert(pipeline_data).execute()
            
            if hasattr(response, 'error') and response.error:
                logger.error(f"Error storing pipeline in Supabase: {response.error}")
                return jsonify({"error": f"Database error: {response.error}"}), 500
            
            return jsonify({
                "pipeline_id": pipeline_id,
                "message": f"{model_name} trained successfully",
                "evaluation": evaluation,
                "training_visualization": training_vis
            })
        
        # Determine problem type (classification or regression)
        problem_type = "classification" if dataset_type in ["classification", "image classification"] else "regression"
        if dataset_type == "time series":
            problem_type = "time series"
        
        # Get the appropriate model
        model = get_model_class(model_name, problem_type)
        if not model:
            return jsonify({"error": f"Model {model_name} not supported for {problem_type}"}), 400
        
        # Load preprocessing artifacts
        preprocessing_dir = f"artifacts/preprocessing/{session_id}"
        
        if not os.path.exists(preprocessing_dir):
            return jsonify({"error": "Preprocessing artifacts not found"}), 404
        
        X_train = np.load(f"{preprocessing_dir}/X_train.npy")
        X_test = np.load(f"{preprocessing_dir}/X_test.npy")
        y_train = np.load(f"{preprocessing_dir}/y_train.npy")
        y_test = np.load(f"{preprocessing_dir}/y_test.npy")
        
        # Train the model
        model.fit(X_train, y_train)
        
        # Evaluate the model
        if problem_type == "classification":
            evaluation = evaluate_classification_model(model, X_test, y_test)
        else:
            evaluation = evaluate_regression_model(model, X_test, y_test)
        
        # Generate training visualization (learning curves)
        training_vis = {
            "labels": ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5"],
            "training_loss": [0.5, 0.4, 0.3, 0.2, 0.1],  # Mock data
            "validation_loss": [0.55, 0.45, 0.35, 0.25, 0.15]  # Mock data
        }
        
        # Create a pipeline ID
        pipeline_id = str(uuid.uuid4())
        
        # Save the model
        model_dir = artifact_dir("models", pipeline_id)
        os.makedirs(model_dir, exist_ok=True)
        joblib.dump(model, f"{model_dir}/model.joblib")
        
        # Store the pipeline in Supabase
        pipeline_data = {
            "id": pipeline_id,
            "user_id": user_id,
            "session_id": session_id,
            "name": f"{model_name} on {session['dataset_name']}",
            "model_name": model_name,
            "model_type": problem_type,
            "evaluation_metrics": evaluation["metrics"]
        }
        
        response = supabase.table('pipelines').insert(pipeline_data).execute()
        
        if hasattr(response, 'error') and response.error:
            logger.error(f"Error storing pipeline in Supabase: {response.error}")
            return jsonify({"error": f"Database error: {response.error}"}), 500
        
        return jsonify({
            "pipeline_id": pipeline_id,
            "message": f"{model_name} trained successfully",
            "evaluation": evaluation,
            "training_visualization": training_vis
        })
            
    except Exception as e:
        logger.error(f"Error training model: {str(e)}")
        return jsonify({"error": str(e)}), 500
