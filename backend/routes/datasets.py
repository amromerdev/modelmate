"""
Datasets Routes
--------------
This file contains the API routes for dataset operations.
"""

import logging
import os
import pandas as pd
import numpy as np
from flask import Blueprint, jsonify, request
from services.auth import require_auth
from services.supabase_client import get_supabase_client

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
datasets_bp = Blueprint('datasets', __name__)

# Helper function to generate mock data for datasets that don't exist
def generate_mock_data(dataset_info):
    """Generate mock data for demonstration purposes"""
    dataset_type = dataset_info["type"]
    n_samples = 1000
    n_features = 10
    
    if dataset_type == "classification":
        X = np.random.randn(n_samples, n_features)
        y = np.random.randint(0, 2, size=n_samples)
        df = pd.DataFrame(X, columns=[f"feature_{i}" for i in range(n_features)])
        df["target"] = y
    
    elif dataset_type == "regression":
        X = np.random.randn(n_samples, n_features)
        y = np.random.randn(n_samples)
        df = pd.DataFrame(X, columns=[f"feature_{i}" for i in range(n_features)])
        df["target"] = y
    
    elif dataset_type == "clustering":
        X = np.random.randn(n_samples, n_features)
        df = pd.DataFrame(X, columns=[f"feature_{i}" for i in range(n_features)])
    
    elif dataset_type == "time series":
        dates = pd.date_range(start="2020-01-01", periods=n_samples)
        values = np.cumsum(np.random.randn(n_samples))
        df = pd.DataFrame({"date": dates, "value": values})
        for i in range(3):
            df[f"feature_{i}"] = np.random.randn(n_samples)
    
    elif dataset_type == "nlp":
        texts = [
            "This game is amazing",
            "Worst game ever",
            "I love this game",
            "The graphics are terrible",
            "Great gameplay but poor story"
        ]
        df = pd.DataFrame({
            "text": [texts[np.random.randint(0, len(texts))] for _ in range(n_samples)],
            "sentiment": np.random.randint(0, 3, size=n_samples)  # 0: negative, 1: neutral, 2: positive
        })
    
    elif dataset_type == "image classification":
        # Simulate image features
        X = np.random.randn(n_samples, 20)  # More features for image data
        y = np.random.randint(0, 3, size=n_samples)  # 3 classes
        df = pd.DataFrame(X, columns=[f"image_feature_{i}" for i in range(20)])
        df["diagnosis"] = y
    
    else:
        df = pd.DataFrame(np.random.randn(n_samples, n_features), 
                         columns=[f"feature_{i}" for i in range(n_features)])
    
    # Save the dataframe
    os.makedirs(os.path.dirname(dataset_info["file_path"]), exist_ok=True)
    df.to_csv(dataset_info["file_path"], index=False)
    return df

# Helper function to get dataset info by name
def get_dataset_info(dataset_name):
    """Find dataset info by name from Supabase"""
    supabase = get_supabase_client()
    
    # Query the datasets table
    response = supabase.table('datasets').select('*').eq('name', dataset_name).execute()
    
    if response.data and len(response.data) > 0:
        return response.data[0]
    return None

# Helper function to load a dataset by name
def load_dataset(dataset_name):
    """Load a dataset by name"""
    dataset_info = get_dataset_info(dataset_name)
    if not dataset_info:
        return None, "Dataset not found"
    
    try:
        # Check if the file exists, if not generate mock data
        if not os.path.exists(dataset_info["file_path"]):
            df = generate_mock_data(dataset_info)
        else:
            df = pd.read_csv(dataset_info["file_path"])
        return df, None
    except Exception as e:
        logger.error(f"Error loading dataset {dataset_name}: {str(e)}")
        return None, str(e)

@datasets_bp.route('/', methods=['GET'])
@require_auth
def get_datasets():
    """Get all available datasets"""
    try:
        supabase = get_supabase_client()
        
        # Query the datasets table
        response = supabase.table('datasets').select('*').execute()
        
        # Organize datasets by category
        datasets_by_category = {}
        for dataset in response.data:
            category = dataset['category']
            if category not in datasets_by_category:
                datasets_by_category[category] = []
            
            datasets_by_category[category].append({
                'name': dataset['name'],
                'description': dataset['description'],
                'type': dataset['type'],
                'file_path': dataset['file_path']
            })
        
        return jsonify(datasets_by_category)
    
    except Exception as e:
        logger.error(f"Error getting datasets: {str(e)}")
        return jsonify({"error": str(e)}), 500

@datasets_bp.route('/<dataset_name>', methods=['GET'])
@require_auth
def get_dataset(dataset_name):
    """Get a specific dataset by name"""
    dataset_info = get_dataset_info(dataset_name)
    if not dataset_info:
        return jsonify({"error": "Dataset not found"}), 404
    
    df, error = load_dataset(dataset_name)
    if error:
        return jsonify({"error": error}), 500
    
    # Get basic stats and preview
    stats = {
        "shape": df.shape,
        "columns": df.columns.tolist(),
        "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
        "missing_values": df.isnull().sum().to_dict(),
        "numeric_columns": df.select_dtypes(include=np.number).columns.tolist(),
        "categorical_columns": df.select_dtypes(include=['object']).columns.tolist()
    }
    
    # Generate alerts
    alerts = []
    
    # Check for missing values
    missing_pct = df.isnull().mean().max() * 100
    if missing_pct > 0:
        alerts.append({
            "type": "info" if missing_pct < 5 else "warning",
            "message": f"{missing_pct:.1f}% of records have missing values"
        })
    
    # Check for class imbalance if it's a classification dataset
    if dataset_info["type"] == "classification" and "target" in df.columns:
        class_counts = df["target"].value_counts()
        if len(class_counts) > 1:
            imbalance_ratio = class_counts.max() / class_counts.min()
            if imbalance_ratio > 3:
                alerts.append({
                    "type": "warning",
                    "message": f"Dataset is imbalanced (ratio: {imbalance_ratio:.1f})"
                })
    
    return jsonify({
        "info": dataset_info,
        "stats": stats,
        "preview": df.head(10).to_dict(orient="records"),
        "alerts": alerts
    })
