"""
Test Supabase connection
"""
from backend.services.supabase_client import get_supabase_client

def test_connection():
    try:
        client = get_supabase_client()
        # Try to fetch something simple
        response = client.table('users').select("*").limit(1).execute()
        print("✅ Database connection successful!")
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {str(e)}")
        return False

if __name__ == "__main__":
    test_connection() 