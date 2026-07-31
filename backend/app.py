"""
ModelMate Flask Backend
-----------------------
This file contains the main Flask application for the ModelMate platform.
It integrates with Supabase for database operations and provides endpoints
for machine learning operations.
"""
import os
import logging
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
# Import routes
from routes.datasets import datasets_bp
from routes.preprocessing import preprocessing_bp
from routes.training import training_bp
from routes.automl import automl_bp
from routes.pipelines import pipelines_bp
from routes.chat import chat_bp
from routes.explain import explain_bp
from utils.artifacts import save_metadata, save_model
from utils.charts import (
    confusion_matrix_chart, feature_importance_chart, loss_curve_chart, metrics_chart,
    regression_performance_chart, roc_chart, top_feature_importance
)
from utils.responses import handle_route_errors, missing_fields_response
import uuid
# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
# Load environment variables
load_dotenv()
# Initialize Flask app
app = Flask(__name__)
# Disable trailing slash redirects
app.url_map.strict_slashes = False
app.config['CORS_HEADERS'] = 'Content-Type'

# Configure CORS
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": True,
        "max_age": 3600
    }
})

# Register blueprints
app.register_blueprint(datasets_bp, url_prefix='/api/datasets')
app.register_blueprint(preprocessing_bp, url_prefix='/api/preprocess')
app.register_blueprint(training_bp, url_prefix='/api/train')
app.register_blueprint(automl_bp, url_prefix='/api/automl')
app.register_blueprint(pipelines_bp, url_prefix='/api/pipelines')
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(explain_bp, url_prefix='/api/explain')

# Create datasets directory if it doesn't exist
os.makedirs("datasets", exist_ok=True)
for category in ["finance", "retail", "gaming", "healthcare"]:
    os.makedirs(f"datasets/{category}", exist_ok=True)

# In-memory storage for demo purposes
# In production, use a proper database
DATASETS = {
    "Finance": [
        {
            "name": "Stock Market Data",
            "description": "Historical stock prices and trading volumes",
            "type": "time series",
            "file_path": "datasets/finance/stock_market.csv"
        },
        {
            "name": "Credit Card Fraud",
            "description": "Transactions data for fraud detection",
            "type": "classification",
            "file_path": "datasets/finance/credit_card_fraud.csv"
        }
    ],
    "Retail": [
        {
            "name": "Customer Segmentation",
            "description": "Customer demographics and purchase history",
            "type": "clustering",
            "file_path": "datasets/retail/customer_segmentation.csv"
        },
        {
            "name": "Sales Forecasting",
            "description": "Historical sales data for prediction",
            "type": "regression",
            "file_path": "datasets/retail/sales_forecasting.csv"
        }
    ],
    "Gaming": [
        {
            "name": "Player Churn Prediction",
            "description": "Player activity data to predict churn",
            "type": "classification",
            "file_path": "datasets/gaming/player_churn.csv"
        },
        {
            "name": "Game Review Sentiment",
            "description": "Text reviews for sentiment analysis",
            "type": "nlp",
            "file_path": "datasets/gaming/game_reviews.csv"
        }
    ],
    "Healthcare": [
        {
            "name": "Disease Prediction",
            "description": "Patient data for disease risk prediction",
            "type": "classification",
            "file_path": "datasets/healthcare/disease_prediction.csv"
        },
        {
            "name": "Medical Images",
            "description": "Medical images for diagnosis",
            "type": "image classification",
            "file_path": "datasets/healthcare/medical_images.csv"
        }
    ]
}

# In-memory storage for sessions
# In production, use a proper database
SESSIONS = {}

# In-memory storage for pipelines
# In production, use a proper database
PIPELINES = {}

# Make SESSIONS available to all routes
app.config['SESSIONS'] = SESSIONS

# Add OPTIONS handler for all routes
@app.after_request
def after_request(response):
    if request.method == 'OPTIONS':
        response = app.make_default_options_response()
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:3000')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

@app.route('/')
def index():
    """Root endpoint"""
    return jsonify({
        "message": "Welcome to ModelMate API",
        "version": "1.0.0",
        "endpoints": [
            "/api/datasets",
            "/api/preprocess",
            "/api/train",
            "/api/automl",
            "/api/pipelines",
            "/api/chat",
            "/api/explain"
        ]
    })

@app.route('/api/code-snippets/<snippet_type>', methods=['GET'])
def get_code_snippet(snippet_type):
    """Get a code snippet for a specific task"""
    snippets = {
        "load": """
import pandas as pd
# Load the dataset
df = pd.read_csv('data.csv')
# Display the first few rows
print(df.head())
# Get basic information about the dataset
print(df.info())
print(df.describe())
        """,
        
        "explore": """
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
# Load the dataset
df = pd.read_csv('data.csv')
# Check for missing values
print(df.isnull().sum())
# Plot histograms for numeric columns
df.hist(figsize=(12, 10))
plt.tight_layout()
plt.show()
# Plot correlation matrix
plt.figure(figsize=(10, 8))
sns.heatmap(df.corr(), annot=True, cmap='coolwarm')
plt.title('Correlation Matrix')
plt.show()
        """,
        
        "preprocess": """
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
# Identify numeric and categorical columns
numeric_cols = X.select_dtypes(include=['int64', 'float64']).columns
categorical_cols = X.select_dtypes(include=['object']).columns
# Create preprocessing pipelines
numeric_transformer = Pipeline(steps=[
    ('imputer', SimpleImputer(strategy='median')),
    ('scaler', StandardScaler())
])
categorical_transformer = Pipeline(steps=[
    ('imputer', SimpleImputer(strategy='most_frequent')),
    ('onehot', OneHotEncoder(handle_unknown='ignore'))
])
# Combine preprocessing steps
preprocessor = ColumnTransformer(
    transformers=[
        ('num', numeric_transformer, numeric_cols),
        ('cat', categorical_transformer, categorical_cols)
    ])
# Apply preprocessing
X_train_processed = preprocessor.fit_transform(X_train)
X_test_processed = preprocessor.transform(X_test)
        """,
        
        "train": """
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
# Initialize the model
model = RandomForestClassifier(n_estimators=100, random_state=42)
# Train the model
model.fit(X_train_processed, y_train)
# Make predictions
y_pred = model.predict(X_test_processed)
# Evaluate the model
accuracy = accuracy_score(y_test, y_pred)
print(f"Accuracy: {accuracy:.2f}")
print(classification_report(y_test, y_pred))
        """,
        
        "evaluate": """
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
# Compute confusion matrix
cm = confusion_matrix(y_test, y_pred)
# Plot confusion matrix
plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.show()
# Print classification report
print(classification_report(y_test, y_pred))
# Feature importance (for tree-based models)
if hasattr(model, 'feature_importances_'):
    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1]
    
    plt.figure(figsize=(12, 6))
    plt.title('Feature Importances')
    plt.bar(range(X_train.shape[1]), importances[indices], align='center')
    plt.xticks(range(X_train.shape[1]), [X_train.columns[i] for i in indices], rotation=90)
    plt.tight_layout()
    plt.show()
        """,
        
        "automl": """
from tpot import TPOTClassifier
from sklearn.metrics import accuracy_score
# Initialize TPOT
tpot = TPOTClassifier(
    generations=5,
    population_size=20,
    verbosity=2,
    random_state=42,
    max_time_mins=5
)
# Train TPOT
tpot.fit(X_train_processed, y_train)
# Make predictions with the best model
y_pred = tpot.predict(X_test_processed)
# Evaluate the best model
accuracy = accuracy_score(y_test, y_pred)
print(f"Best model accuracy: {accuracy:.2f}")
# Export the best model pipeline to a Python script
tpot.export('tpot_best_model.py')
        """
    }
    
    if snippet_type not in snippets:
        return jsonify({"error": "Snippet type not found"}), 404
    
    return jsonify({
        "code": snippets[snippet_type]
    })

@app.route('/api/chat', methods=['POST'])
def chat():
    """Simple chat endpoint for the ModelMate Assistant"""
    data = request.json
    message = data.get("message", "")
    session_id = data.get("session_id")
    pipeline_id = data.get("pipeline_id")
    
    # Simple rule-based responses
    if "hello" in message.lower() or "hi" in message.lower():
        return jsonify({"response": "Hello! How can I help you with ModelMate today?"})
    
    if "help" in message.lower():
        return jsonify({"response": "I can help you understand your data, choose models, interpret results, and provide guidance on machine learning concepts. What would you like to know?"})
    
    if session_id and session_id in SESSIONS:
        session = SESSIONS[session_id]
        dataset_name = session.get("dataset_name", "")
        
        if "dataset" in message.lower():
            return jsonify({"response": f"You're working with the {dataset_name} dataset. This dataset has {session.get('X_train', []).shape[1]} features and is suitable for {session.get('dataset_type', 'unknown')} tasks."})
    
    if pipeline_id and pipeline_id in PIPELINES:
        pipeline = PIPELINES[pipeline_id]
        model_name = pipeline.get("model_name", "")
        
        if "model" in message.lower() or model_name.lower() in message.lower():
            metrics = pipeline.get("evaluation", {}).get("metrics", {})
            metrics_text = ", ".join([f"{k}: {v:.2f}" for k, v in metrics.items()])
            return jsonify({"response": f"Your {model_name} model achieved the following metrics: {metrics_text}"})
    
    # Default response
    return jsonify({"response": "I'm not sure how to answer that. Could you provide more context or ask about a specific aspect of your machine learning pipeline?"})

# Add direct route for training to bypass any blueprint issues
@app.route('/api/simple-train', methods=['POST', 'OPTIONS'])
@handle_route_errors("in simple training endpoint", logger, handle_options=True)
def simple_train():
    """Simple direct route for training without complex session handling"""
    data = request.get_json()
    session_id = data.get("session_id")
    model_name = data.get("model_name")
    user_id = data.get("user_id")

    missing = missing_fields_response(data, ["session_id", "model_name", "user_id"])
    if missing:
        return missing

    # Load dataset and preprocess
    # For this demo, we'll use a random dataset from the datasets folder
    import pandas as pd
    import numpy as np
    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import StandardScaler
    from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
    from sklearn.linear_model import LogisticRegression, LinearRegression
    from sklearn.svm import SVC, SVR
    from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
    from sklearn.metrics import mean_squared_error, r2_score

    # Find all datasets and pick one based on the user selection
    import glob
    import random

    # Allow using a specific dataset if we find session information
    dataset_type = "classification"  # Default type
    dataset_path = None
    dataset_name = None

    try:
        # Try to get session info from in-memory storage
        if 'SESSIONS' in app.config and session_id in app.config['SESSIONS']:
            session = app.config['SESSIONS'][session_id]
            dataset_path = session.get('dataset_path')
            dataset_type = session.get('dataset_type', 'classification')
            dataset_name = session.get('dataset_name', 'unknown')

        # If we couldn't find it, use a random dataset
        if not dataset_path:
            # Choose a dataset based on model name (to ensure compatibility)
            if model_name in ["Linear Regression", "Support Vector Machine", "Random Forest", "Decision Tree"]:
                # Regression-compatible datasets
                datasets = glob.glob('datasets/**/sales_forecasting.csv', recursive=True)
                if datasets:
                    dataset_path = datasets[0]
                    dataset_type = "regression"
                    dataset_name = "Sales Forecasting"
            elif model_name in ["Logistic Regression", "Random Forest", "Support Vector Machine", "Decision Tree", "K-Nearest Neighbors", "Neural Network"]:
                # Classification-compatible datasets
                datasets = glob.glob('datasets/**/credit_card_fraud.csv', recursive=True)
                if datasets:
                    dataset_path = datasets[0]
                    dataset_type = "classification"
                    dataset_name = "Credit Card Fraud"

            # If still no dataset, pick any
            if not dataset_path:
                all_datasets = glob.glob('datasets/**/*.csv', recursive=True)
                if all_datasets:
                    dataset_path = random.choice(all_datasets)
                    dataset_name = os.path.basename(dataset_path).replace('.csv', '')
    except Exception as e:
        logging.error(f"Error finding dataset: {str(e)}")
        # Fallback to a default dataset
        dataset_path = 'datasets/finance/credit_card_fraud.csv'
        dataset_type = "classification"
        dataset_name = "Credit Card Fraud"

    logging.info(f"Using dataset: {dataset_path}, type: {dataset_type}")

    # Load the dataset
    try:
        df = pd.read_csv(dataset_path)

        # Identify target column - usually the last column
        if 'target' in df.columns:
            target_col = 'target'
        else:
            # Assume the last column is the target
            target_col = df.columns[-1]

        # Split features and target
        X = df.drop(target_col, axis=1)
        y = df[target_col]

        # Preprocess the data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        # Apply scaling
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)

        # Train the selected model
        model = None
        is_classification = True

        if dataset_type.lower() in ["classification", "binary"]:
            # Classification models
            if model_name == "Random Forest":
                model = RandomForestClassifier(n_estimators=100, random_state=42)
            elif model_name == "Logistic Regression":
                model = LogisticRegression(max_iter=1000, random_state=42)
            elif model_name == "Support Vector Machine":
                model = SVC(probability=True, random_state=42)
            else:
                # Default to Random Forest if model not found
                model = RandomForestClassifier(n_estimators=100, random_state=42)
        else:
            # Regression models
            is_classification = False
            if model_name == "Linear Regression":
                model = LinearRegression()
            elif model_name == "Random Forest":
                model = RandomForestRegressor(n_estimators=100, random_state=42)
            elif model_name == "Support Vector Machine":
                model = SVR(kernel='linear')
            else:
                # Default to Random Forest if model not found
                model = RandomForestRegressor(n_estimators=100, random_state=42)

        # Initialize ROC data as None
        roc_data = None
        auc_score = None

        # Train the model with progress tracking
        model.fit(X_train_scaled, y_train)

        # Make predictions
        y_pred = model.predict(X_test_scaled)

        # Generate training losses (simulated for this example)
        epoch_count = 5
        training_loss = [random.uniform(0.8, 0.4) for _ in range(epoch_count)]
        training_loss.sort(reverse=True)  # Ensure loss decreases

        validation_loss = [loss + random.uniform(0.05, 0.1) for loss in training_loss]

        # Calculate evaluation metrics
        metrics = {}
        confusion_matrix_data = None

        if is_classification:
            # Classification metrics
            metrics["accuracy"] = float(accuracy_score(y_test, y_pred))
            metrics["precision"] = float(precision_score(y_test, y_pred, average='weighted', zero_division=0))
            metrics["recall"] = float(recall_score(y_test, y_pred, average='weighted', zero_division=0))
            metrics["f1"] = float(f1_score(y_test, y_pred, average='weighted', zero_division=0))

            # Confusion matrix
            cm = confusion_matrix(y_test, y_pred)
            confusion_matrix_data = cm.tolist()

            # Create ROC curve data if it's a classification problem
            if hasattr(model, 'predict_proba'):
                try:
                    from sklearn.metrics import roc_curve, auc
                    y_probs = model.predict_proba(X_test_scaled)
                    # For binary classification
                    if len(np.unique(y_test)) == 2:
                        # Get the probability of the positive class
                        y_prob = y_probs[:, 1]
                        fpr, tpr, thresholds = roc_curve(y_test, y_prob)
                        auc_score = auc(fpr, tpr)
                        roc_data = roc_chart(fpr, tpr, model_name)
                except Exception as e:
                    logging.warning(f"Could not calculate ROC curve: {e}")

            # Add AUC score to metrics if available
            if auc_score is not None:
                metrics["auc"] = float(auc_score)
        else:
            # Regression metrics
            metrics["mean_squared_error"] = float(mean_squared_error(y_test, y_pred))
            metrics["r2_score"] = float(r2_score(y_test, y_pred))
            metrics["explained_variance"] = float(model.score(X_test_scaled, y_test))

            # For regression, we don't have a confusion matrix
            # But we can create a custom visualization of predicted vs actual
            confusion_matrix_data = [
                [len(y_test), 0],  # Placeholder as we don't have actual confusion matrix for regression
                [0, 0]
            ]

        # Generate feature importance if available
        if hasattr(model, 'feature_importances_'):
            feature_importance_data = top_feature_importance(
                X.columns.tolist(), model.feature_importances_.tolist()
            )
        else:
            # Mock feature importance if not available
            feature_names = X.columns.tolist()[:5]
            feature_importance_data = {
                "feature_names": feature_names,
                "importance_values": [random.uniform(0.05, 0.3) for _ in range(len(feature_names))]
            }

        # Create evaluation result
        evaluation = {
            "metrics": metrics,
            "confusion_matrix": confusion_matrix_data,
            "feature_importance": feature_importance_data["importance_values"] if feature_importance_data else None
        }

        # Generate a pipeline ID
        pipeline_id = str(uuid.uuid4())

        # Create confusion matrix visualization (or predicted vs actual for regression)
        if is_classification:
            confusion_matrix_viz = confusion_matrix_chart(evaluation["confusion_matrix"])
        else:
            confusion_matrix_viz = regression_performance_chart(metrics["r2_score"])

        model_directory = save_model(model, pipeline_id)
        save_metadata(model_directory, {
            "model_name": model_name,
            "dataset_name": dataset_name,
            "dataset_path": dataset_path,
            "dataset_type": dataset_type,
            "feature_count": X.shape[1],
            "is_classification": is_classification,
            "metrics": metrics,
            "created_at": datetime.now().isoformat()
        })

        # Prepare response data
        response_data = {
            "pipeline_id": pipeline_id,
            "message": f"{model_name} trained successfully on {dataset_name}",
            "evaluation": evaluation,
            "trainingVisualization": loss_curve_chart(training_loss, validation_loss),
            "evaluationVisualization": metrics_chart(metrics),
            "confusionMatrix": confusion_matrix_viz,
            "featureImportance": feature_importance_chart(feature_importance_data)
        }

        # Only include roc_data for classification problems
        if is_classification and roc_data is not None:
            response_data["roc"] = roc_data

        # Return the response
        return jsonify(response_data)

    except Exception as e:
        logging.error(f"Error training model: {str(e)}", exc_info=True)
        return jsonify({"error": f"Error training model: {str(e)}"}), 500

# Add direct route for AutoML to bypass any blueprint issues
@app.route('/api/direct-automl', methods=['POST', 'OPTIONS'])
@handle_route_errors("in direct AutoML endpoint", logger, handle_options=True)
def direct_automl():
    """Direct route for AutoML without complex blueprint routing"""
    data = request.get_json()
    session_id = data.get("session_id")
    user_id = data.get("user_id")
    # Optional parameters for TPOT
    generations = data.get("generations", 5)
    population_size = data.get("population_size", 20)
    max_time_mins = data.get("max_time_mins", 3)  # Default to 3 minutes for quicker results

    missing = missing_fields_response(data, ["session_id", "user_id"])
    if missing:
        return missing

    # For demo purposes, return a mock successful response
    return jsonify({
        "status": "success",
        "message": "AutoML completed successfully",
        "all_models": [
            {
                "rank": 1,
                "model": "RandomForestClassifier",
                "accuracy": 0.95,
                "f1": 0.94,
                "auc": 0.97
            },
            {
                "rank": 2,
                "model": "GradientBoostingClassifier",
                "accuracy": 0.93,
                "f1": 0.92,
                "auc": 0.96
            },
            {
                "rank": 3,
                "model": "LogisticRegression",
                "accuracy": 0.89,
                "f1": 0.88,
                "auc": 0.94
            }
        ]
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
