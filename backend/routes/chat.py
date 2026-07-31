"""
Chat Routes
----------
This file contains the API routes for the ModelMate Assistant chat.
"""

import logging
from flask import Blueprint, jsonify, request

from services.auth import current_user_id, require_auth
from services.supabase_client import get_supabase_client

# Configure logging
logger = logging.getLogger(__name__)

# Create blueprint
chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/', methods=['POST'])
@require_auth
def chat():
    """Simple chat endpoint for the ModelMate Assistant"""
    data = request.json
    message = data.get("message", "")
    session_id = data.get("session_id")
    pipeline_id = data.get("pipeline_id")
    user_id = current_user_id()
    
    # Simple rule-based responses
    if "hello" in message.lower() or "hi" in message.lower():
        return jsonify({"response": "Hello! How can I help you with ModelMate today?"})
    
    if "help" in message.lower():
        return jsonify({"response": "I can help you understand your data, choose models, interpret results, and provide guidance on machine learning concepts. What would you like to know?"})
    
    if session_id:
        try:
            # Get session info from Supabase
            supabase = get_supabase_client()
            session_response = supabase.table('sessions').select('*').eq('id', session_id).eq('user_id', user_id).execute()
            
            if session_response.data and len(session_response.data) > 0:
                session = session_response.data[0]
                dataset_name = session.get("dataset_name", "")
                
                if "dataset" in message.lower():
                    return jsonify({"response": f"You're working with the {dataset_name} dataset. This dataset is suitable for {session.get('dataset_type', 'unknown')} tasks."})
        except Exception as e:
            logger.error(f"Error getting session info: {str(e)}")
    
    if pipeline_id:
        try:
            # Get pipeline info from Supabase
            supabase = get_supabase_client()
            pipeline_response = supabase.table('pipelines').select('*').eq('id', pipeline_id).eq('user_id', user_id).execute()
            
            if pipeline_response.data and len(pipeline_response.data) > 0:
                pipeline = pipeline_response.data[0]
                model_name = pipeline.get("model_name", "")
                
                if "model" in message.lower() or model_name.lower() in message.lower():
                    metrics = pipeline.get("evaluation_metrics", {})
                    metrics_text = ", ".join([f"{k}: {v:.2f}" for k, v in metrics.items()])
                    return jsonify({"response": f"Your {model_name} model achieved the following metrics: {metrics_text}"})
        except Exception as e:
            logger.error(f"Error getting pipeline info: {str(e)}")
    
    # Default response
    return jsonify({"response": "I'm not sure how to answer that. Could you provide more context or ask about a specific aspect of your machine learning pipeline?"})
