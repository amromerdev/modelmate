"""
Preprocessing Routes
-------------------
This file contains the API routes for data preprocessing operations.
"""
import logging
import uuid
import numpy as np
import pandas as pd
from datetime import datetime
from flask import Blueprint, jsonify, request
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
import joblib
import os
import json
from services.supabase_client import get_supabase_client
from routes.datasets import get_dataset_info, load_dataset
# Configure logging
logger = logging.getLogger(__name__)
# Create blueprint
preprocessing_bp = Blueprint('preprocessing', __name__)
# Create directory for storing preprocessing artifacts
os.makedirs("artifacts/preprocessing", exist_ok=True)
@preprocessing_bp.route('/', methods=['POST'])
def preprocess_dataset():
    """Preprocess a dataset"""
    data = request.json
    dataset_name = data.get("dataset_name")
    preprocessing_steps = data.get("preprocessing_steps", {})
    user_id = data.get("user_id")
    
    if not dataset_name:
        return jsonify({"error": "Dataset name is required"}), 400
    
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400
    
    df, error = load_dataset(dataset_name)
    if error:
        return jsonify({"error": error}), 500
    
    try:
        # Create a session ID for this preprocessing job
        session_id = str(uuid.uuid4())
        
        # Extract features and target
        target_column = preprocessing_steps.get("target_column", "target")
        if target_column in df.columns:
            X = df.drop(columns=[target_column])
            y = df[target_column]
        else:
            X = df
            y = None
        
        # Identify numeric and categorical columns
        numeric_cols = X.select_dtypes(include=['int64', 'float64']).columns.tolist()
        categorical_cols = X.select_dtypes(include=['object']).columns.tolist()
        
        # Create preprocessing pipeline
        numeric_transformer = Pipeline(steps=[
            ('imputer', SimpleImputer(strategy=preprocessing_steps.get("numeric_impute_strategy", "median"))),
            ('scaler', StandardScaler())
        ])
        
        categorical_transformer = Pipeline(steps=[
            ('imputer', SimpleImputer(strategy=preprocessing_steps.get("categorical_impute_strategy", "most_frequent"))),
            ('onehot', OneHotEncoder(handle_unknown='ignore'))
        ])
        
        preprocessor = ColumnTransformer(
            transformers=[
                ('num', numeric_transformer, numeric_cols),
                ('cat', categorical_transformer, categorical_cols)
            ]
        )
        
        # Fit and transform the data
        X_processed = preprocessor.fit_transform(X)
        
        # Split the data
        test_size = preprocessing_steps.get("test_size", 0.2)
        if y is not None:
            X_train, X_test, y_train, y_test = train_test_split(
                X_processed, y, test_size=test_size, random_state=42
            )
        else:
            X_train, X_test = train_test_split(
                X_processed, test_size=test_size, random_state=42
            )
            y_train, y_test = None, None
        
        # Create preprocessing directory
        preprocessing_dir = f"artifacts/preprocessing/{session_id}"
        os.makedirs(preprocessing_dir, exist_ok=True)
        
        # Save preprocessed data
        np.save(f"{preprocessing_dir}/X_train.npy", X_train)
        np.save(f"{preprocessing_dir}/X_test.npy", X_test)
        if y_train is not None:
            np.save(f"{preprocessing_dir}/y_train.npy", y_train)
            np.save(f"{preprocessing_dir}/y_test.npy", y_test)
        
        # Save preprocessor
        joblib.dump(preprocessor, f"{preprocessing_dir}/preprocessor.joblib")
        
        # Save preprocessing metadata
        metadata = {
            "session_id": session_id,
            "dataset_name": dataset_name,
            "preprocessing_steps": preprocessing_steps,
            "feature_names": X.columns.tolist(),
            "target_name": target_column if target_column in df.columns else None,
            "created_at": datetime.now().isoformat()
        }
        with open(f"{preprocessing_dir}/metadata.json", "w") as f:
            json.dump(metadata, f)
        
        # Store session data in Supabase
        session_warning = None
        try:
            supabase = get_supabase_client()
            session_data = {
                "id": session_id,
                "user_id": user_id,
                "dataset_name": dataset_name,
                "dataset_type": preprocessing_steps.get("dataset_type", "classification"),
                "feature_count": len(X.columns),
                "sample_count": len(X),
                "preprocessing_steps": preprocessing_steps,
                "created_at": datetime.now().isoformat()
            }
            
            response = supabase.table('sessions').insert(session_data).execute()
            
            if hasattr(response, 'error') and response.error:
                logger.error("Error storing session in Supabase: %s", response.error)
                session_warning = str(response.error)
        except Exception as e:
            logger.exception("Error storing session in Supabase")
            session_warning = str(e)
        
        # Also store session in memory for fallback
        from flask import current_app
        if 'SESSIONS' in current_app.config:
            current_app.config['SESSIONS'][session_id] = {
                "dataset_name": dataset_name,
                "dataset_type": preprocessing_steps.get("dataset_type", "classification"),
                "X_train": X_train,
                "X_test": X_test,
                "y_train": y_train,
                "y_test": y_test,
                "feature_names": X.columns.tolist(),
                "target_name": target_column if target_column in df.columns else None
            }
        
        # The session is still usable via local artifacts, but the caller needs to know
        # persistence failed so it can warn the user instead of hitting "Session not found" later
        result = {
            "session_id": session_id,
            "message": "Dataset preprocessed successfully",
            "metadata": metadata
        }
        if session_warning:
            result["warning"] = f"Session could not be saved to the database: {session_warning}"
        
        return jsonify(result)
        
    except Exception as e:
        logger.exception("Error preprocessing dataset")
        return jsonify({"error": str(e)}), 500
