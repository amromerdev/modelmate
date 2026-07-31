"""
Tests for the AutoML route guard clauses.

The AutoML route depends on TPOT, which is optional in some environments, so the
whole module is skipped when TPOT is unavailable.
"""
from unittest.mock import MagicMock, patch

import pytest

pytest.importorskip("tpot", reason="TPOT is required for the AutoML routes")

from routes.automl import automl_bp  # noqa: E402


@pytest.fixture
def client(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return make_client(automl_bp, "/api/automl")


def supabase_mock(session_data):
    client = MagicMock()
    client.table.return_value.select.return_value.eq.return_value.execute.return_value = MagicMock(
        data=session_data
    )
    return client


@pytest.mark.parametrize(
    "payload,expected",
    [
        ({"user_id": "u1"}, "Session ID is required"),
        ({"session_id": "s1"}, "User ID is required"),
    ],
)
def test_validation(client, payload, expected):
    response = client.post("/api/automl/", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == expected


@patch("routes.automl.get_supabase_client")
def test_session_not_found_in_supabase(mock_get_client, client):
    mock_get_client.return_value = supabase_mock([])

    response = client.post("/api/automl/", json={"session_id": "s1", "user_id": "u1"})

    assert response.status_code == 404
    assert response.get_json()["error"] == "Session not found in Supabase"


def test_in_memory_session_skips_supabase(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    sessions = {"s1": {"dataset_type": "classification", "dataset_name": "memory"}}
    test_client = make_client(automl_bp, "/api/automl", config={"SESSIONS": sessions})

    with patch("routes.automl.get_supabase_client") as mock_get_client:
        response = test_client.post("/api/automl/", json={"session_id": "s1", "user_id": "u1"})

    mock_get_client.assert_not_called()
    assert response.status_code == 404
    assert response.get_json()["error"] == "Preprocessing artifacts not found"


@patch("routes.automl.get_supabase_client")
def test_missing_preprocessing_artifacts(mock_get_client, client):
    mock_get_client.return_value = supabase_mock(
        [{"id": "s1", "dataset_type": "classification", "dataset_name": "d"}]
    )

    response = client.post("/api/automl/", json={"session_id": "s1", "user_id": "u1"})

    assert response.status_code == 404
    assert response.get_json()["error"] == "Preprocessing artifacts not found"


@patch("routes.automl.get_supabase_client")
def test_supabase_failure_without_local_artifacts(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("db down")

    response = client.post("/api/automl/", json={"session_id": "s1", "user_id": "u1"})

    assert response.status_code == 404
    assert "could not be loaded from artifacts" in response.get_json()["error"]
