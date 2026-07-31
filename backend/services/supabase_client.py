"""
Supabase Client Service
-----------------------
This module provides a Supabase client instance for database operations.
"""
import logging
import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

class SupabaseClient:
    _instance: Client | None = None
    
    @classmethod
    def get_instance(cls) -> Client:
        if cls._instance is None:
            supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
            supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
            
            if not supabase_url or not supabase_key:
                raise ValueError("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables")
            
            cls._instance = create_client(supabase_url, supabase_key)
        
        return cls._instance
    
    @classmethod
    def reset_instance(cls):
        """Reset the instance (useful for testing)"""
        cls._instance = None

# Export a function to get the Supabase client
def get_supabase_client() -> Client:
    return SupabaseClient.get_instance()

# Helper function to save session data to Supabase
def save_session_to_supabase(session_data):
    """Save session data to Supabase"""
    try:
        client = get_supabase_client()
        response = client.table('sessions').insert(session_data).execute()
        
        if hasattr(response, 'error') and response.error:
            logger.error("Error storing session in Supabase: %s", response.error)
            return False
        
        return True
    except Exception:
        logger.exception("Error storing session in Supabase")
        return False

# Helper function to save pipeline data to Supabase
def save_pipeline_to_supabase(pipeline_data):
    """Save pipeline data to Supabase"""
    try:
        client = get_supabase_client()
        response = client.table('pipelines').insert(pipeline_data).execute()
        
        if hasattr(response, 'error') and response.error:
            logger.error("Error storing pipeline in Supabase: %s", response.error)
            return False
        
        return True
    except Exception:
        logger.exception("Error storing pipeline in Supabase")
        return False

# Helper function to get session data from Supabase
def get_session_from_supabase(session_id):
    """Get session data from Supabase"""
    try:
        client = get_supabase_client()
        response = client.table('sessions').select('*').eq('id', session_id).execute()
        
        if hasattr(response, 'error') and response.error:
            logger.error("Error retrieving session from Supabase: %s", response.error)
            return None
        
        if not response.data or len(response.data) == 0:
            return None
        
        return response.data[0]
    except Exception:
        logger.exception("Error retrieving session from Supabase")
        return None

# Helper function to get pipeline data from Supabase
def get_pipeline_from_supabase(pipeline_id):
    """Get pipeline data from Supabase"""
    try:
        client = get_supabase_client()
        response = client.table('pipelines').select('*').eq('id', pipeline_id).execute()
        
        if hasattr(response, 'error') and response.error:
            logger.error("Error retrieving pipeline from Supabase: %s", response.error)
            return None
        
        if not response.data or len(response.data) == 0:
            return None
        
        return response.data[0]
    except Exception:
        logger.exception("Error retrieving pipeline from Supabase")
        return None
