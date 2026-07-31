"""
Live Supabase connectivity check.

This is an integration smoke test: it is skipped unless real Supabase
credentials are present in the environment.
"""
import os

import pytest

from services.supabase_client import get_supabase_client

pytestmark = pytest.mark.integration


@pytest.mark.skipif(
    os.getenv("RUN_SUPABASE_INTEGRATION_TESTS") != "1",
    reason="Set RUN_SUPABASE_INTEGRATION_TESTS=1 to run against a real Supabase project",
)
def test_connection():
    client = get_supabase_client()
    response = client.table('users').select("*").limit(1).execute()
    assert response.data is not None
