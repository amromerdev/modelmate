"""
Shared pytest fixtures for the ModelMate backend test suite.
"""
import os
import sys

import pytest
from flask import Flask

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


@pytest.fixture(autouse=True)
def supabase_env(monkeypatch):
    """Provide fake Supabase credentials so client construction never reads real config."""
    monkeypatch.setenv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "mock-service-role-key")


@pytest.fixture
def make_client():
    """Build a Flask test client for a single blueprint."""
    def _make_client(blueprint, url_prefix, config=None):
        app = Flask(__name__)
        app.url_map.strict_slashes = False
        app.config.update(TESTING=True, **(config or {}))
        app.register_blueprint(blueprint, url_prefix=url_prefix)
        return app.test_client()

    return _make_client
