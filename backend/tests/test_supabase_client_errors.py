"""
Error-path tests for the Supabase client helpers.
"""
from unittest.mock import MagicMock, patch

import pytest

from services.supabase_client import (
    SupabaseClient,
    get_pipeline_from_supabase,
    get_session_from_supabase,
    save_pipeline_to_supabase,
    save_session_to_supabase,
)


@pytest.fixture(autouse=True)
def reset_instance():
    SupabaseClient.reset_instance()
    yield
    SupabaseClient.reset_instance()


def test_missing_credentials_raise(monkeypatch):
    monkeypatch.delenv("NEXT_PUBLIC_SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)

    with pytest.raises(ValueError, match="must be set in environment variables"):
        SupabaseClient.get_instance()


def insert_mock(response):
    client = MagicMock()
    client.table.return_value.insert.return_value.execute.return_value = response
    return client


def select_mock(response):
    client = MagicMock()
    client.table.return_value.select.return_value.eq.return_value.execute.return_value = response
    return client


@pytest.mark.parametrize("save", [save_session_to_supabase, save_pipeline_to_supabase])
def test_save_reports_response_error(save):
    with patch("services.supabase_client.get_supabase_client") as mock_client:
        mock_client.return_value = insert_mock(MagicMock(error="nope", spec=["error"]))

        assert save({"id": "1"}) is False


@pytest.mark.parametrize("save", [save_session_to_supabase, save_pipeline_to_supabase])
def test_save_reports_exception(save):
    with patch("services.supabase_client.get_supabase_client", side_effect=RuntimeError("boom")):
        assert save({"id": "1"}) is False


@pytest.mark.parametrize("get", [get_session_from_supabase, get_pipeline_from_supabase])
def test_get_returns_none_on_response_error(get):
    with patch("services.supabase_client.get_supabase_client") as mock_client:
        mock_client.return_value = select_mock(MagicMock(error="nope", spec=["error"]))

        assert get("1") is None


@pytest.mark.parametrize("get", [get_session_from_supabase, get_pipeline_from_supabase])
def test_get_returns_none_when_empty(get):
    with patch("services.supabase_client.get_supabase_client") as mock_client:
        mock_client.return_value = select_mock(MagicMock(data=[], spec=["data"]))

        assert get("1") is None


@pytest.mark.parametrize("get", [get_session_from_supabase, get_pipeline_from_supabase])
def test_get_returns_none_on_exception(get):
    with patch("services.supabase_client.get_supabase_client", side_effect=RuntimeError("boom")):
        assert get("1") is None
