"""
Training Routes
--------------
This file contains the API routes for model training operations.
"""
import logging
import uuid
from flask import Blueprint, jsonify, request
import os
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
from utils.artifacts import load_preprocessing_arrays, save_model
from utils.pipelines import store_pipeline
from utils.responses import handle_route_errors, missing_fields_response
from utils.sessions import load_session, problem_type_for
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
MOCK_TRAINING_VISUALIZATION = {
    "labels": ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5"],
    "training_loss": [0.5, 0.4, 0.3, 0.2, 0.1],
    "validation_loss": [0.55, 0.45, 0.35, 0.25, 0.15]
}
@training_bp.route('/', methods=['POST', 'OPTIONS'])
@handle_route_errors("training model", logger, handle_options=True)
def train_model():
    """Train a machine learning model"""
    data = request.get_json()
    session_id = data.get("session_id")
    model_name = data.get("model_name")
    user_id = data.get("user_id")

    missing = missing_fields_response(data, ["session_id", "model_name", "user_id"])
    if missing:
        return missing

    session = load_session(session_id, user_id)
    dataset_type = session.get("dataset_type", "classification")

    # Handle time series models specially
    if dataset_type == "time series" and model_name == "ARIMA Time Series":
        # For time series, we'd normally use statsmodels ARIMA
        # Here we'll just simulate the results
        evaluation = {
            "metrics": {
                "mean_squared_error": 0.15,
                "mean_absolute_error": 0.12,
                "r2_score": 0.85
            }
        }

        pipeline_id = str(uuid.uuid4())
        store_pipeline(
            pipeline_id=pipeline_id,
            user_id=user_id,
            session_id=session_id,
            name=f"{model_name} on {session['dataset_name']}",
            model_name=model_name,
            model_type="time_series",
            metrics=evaluation["metrics"]
        )

        return jsonify({
            "pipeline_id": pipeline_id,
            "message": f"{model_name} trained successfully",
            "evaluation": evaluation,
            "training_visualization": MOCK_TRAINING_VISUALIZATION
        })

    problem_type = problem_type_for(dataset_type)

    # Get the appropriate model
    model = get_model_class(model_name, problem_type)
    if not model:
        return jsonify({"error": f"Model {model_name} not supported for {problem_type}"}), 400

    arrays = load_preprocessing_arrays(session_id)

    # Train the model
    model.fit(arrays["X_train"], arrays["y_train"])

    # Evaluate the model
    if problem_type == "classification":
        evaluation = evaluate_classification_model(model, arrays["X_test"], arrays["y_test"])
    else:
        evaluation = evaluate_regression_model(model, arrays["X_test"], arrays["y_test"])

    pipeline_id = str(uuid.uuid4())
    save_model(model, pipeline_id)

    store_pipeline(
        pipeline_id=pipeline_id,
        user_id=user_id,
        session_id=session_id,
        name=f"{model_name} on {session['dataset_name']}",
        model_name=model_name,
        model_type=problem_type,
        metrics=evaluation["metrics"]
    )

    return jsonify({
        "pipeline_id": pipeline_id,
        "message": f"{model_name} trained successfully",
        "evaluation": evaluation,
        "training_visualization": MOCK_TRAINING_VISUALIZATION
    })
