"""
Test Supabase Client
-------------------
This file contains tests for the Supabase client integration.
"""
import os
import unittest
from unittest.mock import patch, MagicMock
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from services.supabase_client import (
    get_supabase_client, 
    save_session_to_supabase, 
    save_pipeline_to_supabase,
    get_session_from_supabase,
    get_pipeline_from_supabase,
    SupabaseClient
)

class TestSupabaseClient(unittest.TestCase):
    """Test the Supabase client integration"""
    
    def setUp(self):
        """Set up test environment"""
        # Reset the Supabase client instance before each test
        SupabaseClient.reset_instance()
        
        # Mock environment variables
        self.env_patcher = patch.dict('os.environ', {
            'NEXT_PUBLIC_SUPABASE_URL': 'https://example.supabase.co',
            'SUPABASE_SERVICE_ROLE_KEY': 'mock-service-role-key'
        })
        self.env_patcher.start()
    
    def tearDown(self):
        """Clean up after tests"""
        self.env_patcher.stop()
    
    @patch('services.supabase_client.create_client')
    def test_get_supabase_client(self, mock_create_client):
        """Test getting the Supabase client"""
        # Set up mock
        mock_client = MagicMock()
        mock_create_client.return_value = mock_client
        
        # Call the function
        client = get_supabase_client()
        
        # Assertions
        mock_create_client.assert_called_once_with(
            'https://example.supabase.co', 
            'mock-service-role-key'
        )
        self.assertEqual(client, mock_client)
        
        # Call again to test singleton pattern
        client2 = get_supabase_client()
        self.assertEqual(client, client2)
        mock_create_client.assert_called_once()  # Should not be called again
    
    @patch('services.supabase_client.get_supabase_client')
    def test_save_session_to_supabase(self, mock_get_client):
        """Test saving session data to Supabase"""
        # Set up mock
        mock_client = MagicMock()
        mock_table = MagicMock()
        mock_insert = MagicMock()
        mock_execute = MagicMock()
        
        mock_get_client.return_value = mock_client
        mock_client.table.return_value = mock_table
        mock_table.insert.return_value = mock_insert
        mock_insert.execute.return_value = MagicMock(data=[{'id': 'test-session-id'}], error=None)
        
        # Test data
        session_data = {
            'id': 'test-session-id',
            'user_id': 'test-user-id',
            'dataset_name': 'test-dataset',
            'dataset_type': 'classification',
            'feature_count': 10,
            'sample_count': 100,
            'preprocessing_steps': {'target_column': 'target'},
            'created_at': '2025-04-24T00:00:00Z'
        }
        
        # Call the function
        result = save_session_to_supabase(session_data)
        
        # Assertions
        mock_get_client.assert_called_once()
        mock_client.table.assert_called_once_with('sessions')
        mock_table.insert.assert_called_once_with(session_data)
        mock_insert.execute.assert_called_once()
        self.assertTrue(result)
    
    @patch('services.supabase_client.get_supabase_client')
    def test_save_pipeline_to_supabase(self, mock_get_client):
        """Test saving pipeline data to Supabase"""
        # Set up mock
        mock_client = MagicMock()
        mock_table = MagicMock()
        mock_insert = MagicMock()
        mock_execute = MagicMock()
        
        mock_get_client.return_value = mock_client
        mock_client.table.return_value = mock_table
        mock_table.insert.return_value = mock_insert
        mock_insert.execute.return_value = MagicMock(data=[{'id': 'test-pipeline-id'}], error=None)
        
        # Test data
        pipeline_data = {
            'id': 'test-pipeline-id',
            'user_id': 'test-user-id',
            'session_id': 'test-session-id',
            'name': 'Random Forest on Test Dataset',
            'model_name': 'Random Forest',
            'model_type': 'classification',
            'evaluation_metrics': {
                'accuracy': 0.85,
                'precision': 0.82,
                'recall': 0.79,
                'f1': 0.80
            }
        }
        
        # Call the function
        result = save_pipeline_to_supabase(pipeline_data)
        
        # Assertions
        mock_get_client.assert_called_once()
        mock_client.table.assert_called_once_with('pipelines')
        mock_table.insert.assert_called_once_with(pipeline_data)
        mock_insert.execute.assert_called_once()
        self.assertTrue(result)
    
    @patch('services.supabase_client.get_supabase_client')
    def test_get_session_from_supabase(self, mock_get_client):
        """Test getting session data from Supabase"""
        # Set up mock
        mock_client = MagicMock()
        mock_table = MagicMock()
        mock_select = MagicMock()
        mock_eq = MagicMock()
        mock_execute = MagicMock()
        
        mock_get_client.return_value = mock_client
        mock_client.table.return_value = mock_table
        mock_table.select.return_value = mock_select
        mock_select.eq.return_value = mock_eq
        
        # Test data
        session_data = {
            'id': 'test-session-id',
            'user_id': 'test-user-id',
            'dataset_name': 'test-dataset',
            'dataset_type': 'classification'
        }
        
        # Success case
        mock_eq.execute.return_value = MagicMock(data=[session_data], error=None)
        result = get_session_from_supabase('test-session-id')
        self.assertEqual(result, session_data)
        
        # Not found case
        mock_eq.execute.return_value = MagicMock(data=[], error=None)
        result = get_session_from_supabase('non-existent-id')
        self.assertIsNone(result)
        
        # Error case
        mock_eq.execute.return_value = MagicMock(data=None, error="Database error")
        result = get_session_from_supabase('test-session-id')
        self.assertIsNone(result)
    
    @patch('services.supabase_client.get_supabase_client')
    def test_get_pipeline_from_supabase(self, mock_get_client):
        """Test getting pipeline data from Supabase"""
        # Set up mock
        mock_client = MagicMock()
        mock_table = MagicMock()
        mock_select = MagicMock()
        mock_eq = MagicMock()
        mock_execute = MagicMock()
        
        mock_get_client.return_value = mock_client
        mock_client.table.return_value = mock_table
        mock_table.select.return_value = mock_select
        mock_select.eq.return_value = mock_eq
        
        # Test data
        pipeline_data = {
            'id': 'test-pipeline-id',
            'user_id': 'test-user-id',
            'session_id': 'test-session-id',
            'name': 'Random Forest on Test Dataset',
            'model_name': 'Random Forest',
            'model_type': 'classification',
            'evaluation_metrics': {
                'accuracy': 0.85
            }
        }
        
        # Success case
        mock_eq.execute.return_value = MagicMock(data=[pipeline_data], error=None)
        result = get_pipeline_from_supabase('test-pipeline-id')
        self.assertEqual(result, pipeline_data)
        
        # Not found case
        mock_eq.execute.return_value = MagicMock(data=[], error=None)
        result = get_pipeline_from_supabase('non-existent-id')
        self.assertIsNone(result)
        
        # Error case
        mock_eq.execute.return_value = MagicMock(data=None, error="Database error")
        result = get_pipeline_from_supabase('test-pipeline-id')
        self.assertIsNone(result)

if __name__ == '__main__':
    unittest.main()
