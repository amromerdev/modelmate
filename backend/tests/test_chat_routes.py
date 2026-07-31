"""
Tests for the chat routes.
"""
from unittest.mock import MagicMock, patch

import pytest

from routes.chat import chat_bp


@pytest.fixture
def client(make_client):
    return make_client(chat_bp, "/api/chat")


def make_supabase_mock(data):
    """Build a Supabase client mock whose query chain resolves to ``data``."""
    client = MagicMock()
    client.table.return_value.select.return_value.eq.return_value.execute.return_value = MagicMock(data=data)
    return client


def test_greeting_response(client):
    response = client.post("/api/chat/", json={"message": "Hello there"})

    assert response.status_code == 200
    assert "Hello!" in response.get_json()["response"]


def test_help_response(client):
    response = client.post("/api/chat/", json={"message": "I need HELP"})

    assert "machine learning concepts" in response.get_json()["response"]


def test_default_response_without_context(client):
    response = client.post("/api/chat/", json={"message": "what is the weather"})

    assert response.get_json()["response"].startswith("I'm not sure how to answer that")


@patch("routes.chat.get_supabase_client")
def test_dataset_question_uses_session(mock_get_client, client):
    mock_get_client.return_value = make_supabase_mock(
        [{"dataset_name": "Titanic", "dataset_type": "classification"}]
    )

    response = client.post(
        "/api/chat/", json={"message": "tell me about my dataset", "session_id": "s1"}
    )

    body = response.get_json()["response"]
    assert "Titanic" in body
    assert "classification" in body


@patch("routes.chat.get_supabase_client")
def test_dataset_question_falls_back_when_session_missing(mock_get_client, client):
    mock_get_client.return_value = make_supabase_mock([])

    response = client.post(
        "/api/chat/", json={"message": "tell me about my dataset", "session_id": "s1"}
    )

    assert response.get_json()["response"].startswith("I'm not sure how to answer that")


@patch("routes.chat.get_supabase_client")
def test_session_lookup_error_is_swallowed(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("boom")

    response = client.post(
        "/api/chat/", json={"message": "tell me about my dataset", "session_id": "s1"}
    )

    assert response.status_code == 200
    assert response.get_json()["response"].startswith("I'm not sure how to answer that")


@patch("routes.chat.get_supabase_client")
def test_model_question_reports_metrics(mock_get_client, client):
    mock_get_client.return_value = make_supabase_mock(
        [{"model_name": "Random Forest", "evaluation_metrics": {"accuracy": 0.9123}}]
    )

    response = client.post(
        "/api/chat/", json={"message": "how good is my model", "pipeline_id": "p1"}
    )

    body = response.get_json()["response"]
    assert "Random Forest" in body
    assert "accuracy: 0.91" in body


@patch("routes.chat.get_supabase_client")
def test_pipeline_lookup_error_is_swallowed(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("boom")

    response = client.post(
        "/api/chat/", json={"message": "how good is my model", "pipeline_id": "p1"}
    )

    assert response.status_code == 200
    assert response.get_json()["response"].startswith("I'm not sure how to answer that")
