"""
AutoML Routes
------------
This file contains the API routes for AutoML operations.
"""

import logging
import uuid
import numpy as np
import os
import pandas as pd
from flask import Blueprint, jsonify, request
import joblib
from tpot import TPOTClassifier, TPOTRegressor
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, confusion_matrix,
    roc_curve, auc, mean_squared_error, r2_score
)
import matplotlib.pyplot as plt
import seaborn as sns
import time
import json

from services.artifacts import artifact_dir, is_valid_id
from services.auth import current_user_id, require_auth
from services.supabase_client import get_supabase_client, session_owner
from routes.training import evaluate_classification_model, evaluate_regression_model

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
automl_bp = Blueprint('automl', __name__)

@automl_bp.route('/', methods=['POST'])
@require_auth
def run_automl():
    """Run AutoML to find the best model"""
    data = request.json
    session_id = data.get("session_id")
    user_id = current_user_id()
    # Optional parameters for TPOT
    generations = data.get("generations", 5)
    population_size = data.get("population_size", 20)
    max_time_mins = data.get("max_time_mins", 3)  # Default to 3 minutes for quicker results
    
    if not session_id:
        return jsonify({"error": "Session ID is required"}), 400
    
    if not is_valid_id(session_id):
        return jsonify({"error": "Invalid session ID"}), 400
    
    owner = session_owner(session_id)
    if owner and owner != user_id:
        return jsonify({"error": "Session not found"}), 404
    
    # Get session info from in-memory storage or Supabase
    session = None
    
    # Try to get from application config (in-memory)
    if hasattr(request.app, 'config') and 'SESSIONS' in request.app.config and session_id in request.app.config['SESSIONS']:
        session = request.app.config['SESSIONS'][session_id]
    
    # If not in memory, try getting from Supabase
    if not session:
        try:
            supabase = get_supabase_client()
            response = supabase.table('sessions').select('*').eq('id', session_id).eq('user_id', user_id).execute()
            
            if not response.data or len(response.data) == 0:
                return jsonify({"error": "Session not found in Supabase"}), 404
            
            session = response.data[0]
        except Exception as e:
            logger.error(f"Error getting session from Supabase: {str(e)}")
            # Continue and try to load from local files
    
    # If still no session, check if preprocessing artifacts exist
    if not session:
        preprocessing_dir = artifact_dir("preprocessing", session_id)
        if os.path.exists(preprocessing_dir):
            # Try to load metadata if it exists
            metadata_path = f"{preprocessing_dir}/metadata.json"
            if os.path.exists(metadata_path):
                try:
                    with open(metadata_path, 'r') as f:
                        session = json.load(f)
                except Exception as e:
                    logger.error(f"Error loading metadata: {str(e)}")
            
            # If still no session, create minimal session info
            if not session:
                session = {
                    "id": session_id,
                    "dataset_type": "classification",  # Default, will try to determine from data
                    "dataset_name": "Unknown Dataset"
                }
    
    if not session:
        return jsonify({"error": "Session not found and could not be loaded from artifacts"}), 404
    
    dataset_type = session.get("dataset_type", "classification")
    dataset_name = session.get("dataset_name", "Unknown Dataset")
    
    try:
        # Load preprocessing artifacts
        preprocessing_dir = artifact_dir("preprocessing", session_id)
        
        if not os.path.exists(preprocessing_dir):
            return jsonify({"error": "Preprocessing artifacts not found"}), 404
        
        X_train = np.load(f"{preprocessing_dir}/X_train.npy")
        X_test = np.load(f"{preprocessing_dir}/X_test.npy")
        y_train = np.load(f"{preprocessing_dir}/y_train.npy")
        y_test = np.load(f"{preprocessing_dir}/y_test.npy")
        
        # Try to load feature names if available
        feature_names = None
        feature_names_path = f"{preprocessing_dir}/feature_names.json"
        if os.path.exists(feature_names_path):
            try:
                with open(feature_names_path, 'r') as f:
                    feature_names = json.load(f)
            except Exception as e:
                logger.error(f"Error loading feature names: {str(e)}")
        
        # Determine problem type by checking unique values in y
        if dataset_type in ["classification", "image classification"]:
            problem_type = "classification"
            n_classes = len(np.unique(y_train))
            if n_classes <= 2:
                problem_type_detail = "binary"
            else:
                problem_type_detail = "multiclass"
        else:
            problem_type = "regression"
            problem_type_detail = "regression"
        
        # Create directory for AutoML artifacts
        automl_dir = artifact_dir("automl", session_id)
        os.makedirs(automl_dir, exist_ok=True)
        
        start_time = time.time()
        
        try:
            # Run AutoML (TPOT)
            logger.info(f"Starting AutoML ({problem_type}) for session {session_id}")
            
            # Choose configuration based on problem type and dataset size
            if X_train.shape[0] > 1000 or X_train.shape[1] > 100:
                config_dict = "TPOT sparse"
                logger.info("Using sparse config for large dataset")
            else:
                config_dict = None  # Default config
            
            if problem_type == "classification":
                automl = TPOTClassifier(
                    generations=generations,
                    population_size=population_size,
                    verbosity=2,
                    random_state=42,
                    max_time_mins=max_time_mins,
                    config_dict=config_dict,
                    warm_start=True  # Allow resuming previous run
                )
            else:
                automl = TPOTRegressor(
                    generations=generations,
                    population_size=population_size,
                    verbosity=2,
                    random_state=42,
                    max_time_mins=max_time_mins,
                    config_dict=config_dict,
                    warm_start=True  # Allow resuming previous run
                )
            
            # Fit AutoML - Capture stdout to monitor progress
            logger.info(f"Fitting TPOT on dataset with {X_train.shape[0]} samples and {X_train.shape[1]} features")
            automl.fit(X_train, y_train)
            
            # Get the best model
            best_model = automl.fitted_pipeline_
            logger.info(f"Best pipeline: {best_model}")
            
            # Make predictions
            y_pred = best_model.predict(X_test)
            
            # Calculate evaluation metrics
            if problem_type == "classification":
                metrics = {
                    "accuracy": float(accuracy_score(y_test, y_pred)),
                    "precision": float(precision_score(y_test, y_pred, average='weighted', zero_division=0)),
                    "recall": float(recall_score(y_test, y_pred, average='weighted', zero_division=0)),
                    "f1": float(f1_score(y_test, y_pred, average='weighted', zero_division=0))
                }
                cm = confusion_matrix(y_test, y_pred)
                cm_data = cm.tolist()
                
                # ROC curve if binary classification
                roc_data = None
                if problem_type_detail == "binary" and hasattr(best_model, 'predict_proba'):
                    try:
                        y_probs = best_model.predict_proba(X_test)
                        y_prob = y_probs[:, 1]  # Probability of positive class
                        fpr, tpr, thresholds = roc_curve(y_test, y_prob)
                        auc_score = auc(fpr, tpr)
                        metrics["auc"] = float(auc_score)
                        
                        # Create ROC curve data for visualization
                        roc_data = {
                            "labels": [f"{x:.1f}" for x in np.arange(0, 1.1, 0.1)],
                            "datasets": [
                                {
                                    "label": "AutoML Best Model",
                                    "data": [float(tpr[np.argmin(np.abs(fpr - x))]) if x < max(fpr) else 1.0 for x in np.arange(0, 1.1, 0.1)],
                                    "borderColor": "rgb(75, 192, 192)",
                                    "backgroundColor": "rgba(75, 192, 192, 0.2)",
                                    "fill": True,
                                },
                                {
                                    "label": "Random Classifier",
                                    "data": list(np.arange(0, 1.1, 0.1)),
                                    "borderColor": "rgb(200, 200, 200)",
                                    "borderDash": [5, 5],
                                    "fill": False,
                                },
                            ],
                        }
                    except Exception as e:
                        logger.error(f"Error calculating ROC curve: {str(e)}")
            else:
                # Regression metrics
                metrics = {
                    "mean_squared_error": float(mean_squared_error(y_test, y_pred)),
                    "r2_score": float(r2_score(y_test, y_pred)),
                    "explained_variance": float(best_model.score(X_test, y_test))
                }
                cm_data = None
                roc_data = None
            
            # Check for feature importance
            feature_importance = None
            if hasattr(best_model, 'feature_importances_'):
                feature_importance = best_model.feature_importances_
                
                # Create a sorted list of feature importance
                if feature_names:
                    importance_pairs = sorted(zip(feature_names, feature_importance), 
                                           key=lambda x: x[1], reverse=True)
                    top_features = importance_pairs[:5]  # Top 5 features
                    
                    # Format for visualization
                    feature_importance_data = {
                        "feature_names": [pair[0] for pair in top_features],
                        "importance_values": [pair[1] for pair in top_features]
                    }
                else:
                    feature_names = [f"Feature {i}" for i in range(X_train.shape[1])]
                    importance_indices = np.argsort(feature_importance)[::-1][:5]
                    feature_importance_data = {
                        "feature_names": [feature_names[i] for i in importance_indices],
                        "importance_values": [feature_importance[i] for i in importance_indices]
                    }
            else:
                feature_importance_data = None
            
            # Get all models evaluated by AutoML
            all_models = []
            for i, (model_name, score) in enumerate(zip(automl.evaluated_individuals_.keys(), 
                                                     automl.evaluated_individuals_.values())):
                if i >= 5:  # Limit to top 5 models
                    break
                
                # Score is negative for classification (TPOT maximizes negative error)
                model_accuracy = 1 - score['internal_cv_score'] if problem_type == "classification" else score['internal_cv_score']
                
                # For each model in the top 5, try to estimate other metrics
                # This is just an approximation based on the best model's metrics
                model_metrics = {
                    "accuracy": float(model_accuracy),
                    "f1": float(metrics.get("f1", 0.9) * (model_accuracy / metrics.get("accuracy", 1.0))) if problem_type == "classification" else None,
                    "auc": float(metrics.get("auc", 0.92) * (model_accuracy / metrics.get("accuracy", 1.0))) if problem_type == "classification" and "auc" in metrics else None,
                    "r2_score": float(model_accuracy) if problem_type == "regression" else None
                }
                
                # Clean up model name for display
                display_name = model_name.split("(")[0] if "(" in model_name else model_name
                display_name = display_name.replace("TPOTClassifier", "").replace("TPOTRegressor", "").strip()
                if not display_name:
                    display_name = f"Model {i+1}"
                
                all_models.append({
                    "rank": i + 1,
                    "model": display_name,
                    "accuracy": model_metrics["accuracy"],
                    "f1": model_metrics["f1"],
                    "auc": model_metrics["auc"],
                    "r2_score": model_metrics["r2_score"]
                })
            
            # Create a pipeline ID
            pipeline_id = str(uuid.uuid4())
            
            # Save the model
            model_dir = artifact_dir("models", pipeline_id)
            os.makedirs(model_dir, exist_ok=True)
            joblib.dump(best_model, f"{model_dir}/model.joblib")
            
            # Create training visualization data (mock for AutoML)
            training_visualization = {
                "labels": [f"Generation {i+1}" for i in range(min(len(automl.history), 5))],
                "datasets": [
                    {
                        "label": "Best Score",
                        "data": [1 - h['internal_cv_score'] if problem_type == "classification" else h['internal_cv_score'] 
                                for h in list(automl.history.values())[:5]],
                        "borderColor": "rgb(75, 192, 192)",
                        "tension": 0.1
                    }
                ]
            }
            
            # Create evaluation visualization data
            eval_metrics = list(metrics.items())
            evaluation_visualization = {
                "labels": [item[0] for item in eval_metrics],
                "datasets": [
                    {
                        "label": "Metrics",
                        "data": [item[1] for item in eval_metrics],
                        "backgroundColor": [
                            "rgba(255, 99, 132, 0.6)",
                            "rgba(54, 162, 235, 0.6)",
                            "rgba(255, 206, 86, 0.6)",
                            "rgba(75, 192, 192, 0.6)"
                        ]
                    }
                ]
            }
            
            # Create confusion matrix visualization
            if problem_type == "classification":
                confusion_matrix_viz = {
                    "labels": ["Predicted Negative", "Predicted Positive"] if problem_type_detail == "binary" 
                              else [f"Class {i}" for i in range(n_classes)],
                    "datasets": [
                        {
                            "label": "Actual Negative",
                            "data": cm_data[0] if len(cm_data) > 0 else [0, 0],
                            "backgroundColor": "rgba(75, 192, 192, 0.6)"
                        },
                        {
                            "label": "Actual Positive",
                            "data": cm_data[1] if len(cm_data) > 1 else [0, 0],
                            "backgroundColor": "rgba(255, 99, 132, 0.6)"
                        }
                    ] if problem_type_detail == "binary" else [
                        {
                            "label": f"Actual Class {i}",
                            "data": row,
                            "backgroundColor": f"rgba({50 + i * 30}, {150 + i * 20}, {200 - i * 20}, 0.6)"
                        } for i, row in enumerate(cm_data)
                    ]
                }
            else:
                # For regression, create a different visualization
                confusion_matrix_viz = {
                    "labels": ["Model Performance"],
                    "datasets": [
                        {
                            "label": "R² Score",
                            "data": [metrics["r2_score"], 1-metrics["r2_score"]],
                            "backgroundColor": ["rgba(75, 192, 192, 0.6)", "rgba(255, 99, 132, 0.6)"]
                        }
                    ]
                }
            
            # Create feature importance visualization if available
            feature_importance_viz = None
            if feature_importance_data:
                feature_importance_viz = {
                    "labels": feature_importance_data["feature_names"],
                    "datasets": [
                        {
                            "label": "Feature Importance",
                            "data": feature_importance_data["importance_values"],
                            "backgroundColor": "rgba(54, 162, 235, 0.6)"
                        }
                    ]
                }
            
            # Save metadata about the AutoML run
            with open(f"{model_dir}/metadata.json", "w") as f:
                json.dump({
                    "model_name": "AutoML Best Model",
                    "dataset_name": dataset_name,
                    "dataset_type": dataset_type,
                    "feature_count": X_train.shape[1],
                    "is_classification": problem_type == "classification",
                    "metrics": metrics,
                    "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                    "elapsed_time": time.time() - start_time
                }, f)
            
            # Store the pipeline in Supabase if available
            try:
                supabase = get_supabase_client()
                pipeline_data = {
                    "id": pipeline_id,
                    "user_id": user_id,
                    "session_id": session_id,
                    "name": f"AutoML Best Model on {dataset_name}",
                    "model_name": "AutoML Best Model",
                    "model_type": problem_type,
                    "evaluation_metrics": metrics
                }
                
                response = supabase.table('pipelines').insert(pipeline_data).execute()
                
                if hasattr(response, 'error') and response.error:
                    logger.error(f"Error storing pipeline in Supabase: {response.error}")
            except Exception as e:
                logger.error(f"Error storing pipeline in Supabase: {str(e)}")
                # Continue without Supabase storage
            
            # Format response with all the visualization data
            return jsonify({
                "pipeline_id": pipeline_id,
                "message": "AutoML completed successfully",
                "best_model": str(best_model),
                "evaluation": {
                    "metrics": metrics,
                    "confusion_matrix": cm_data,
                    "feature_importance": feature_importance_data["importance_values"] if feature_importance_data else None
                },
                "trainingVisualization": training_visualization,
                "evaluationVisualization": evaluation_visualization,
                "confusionMatrix": confusion_matrix_viz,
                "featureImportance": feature_importance_viz,
                "roc": roc_data,
                "all_models": all_models
            })
            
        except Exception as e:
            logger.error(f"Error running AutoML: {str(e)}")
            return jsonify({"error": str(e)}), 500
            
    except Exception as e:
        logger.error(f"Error loading preprocessing artifacts: {str(e)}")
        return jsonify({"error": str(e)}), 500
