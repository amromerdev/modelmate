"""
Tests for the pipelines routes.
"""
import os
from unittest.mock import MagicMock, patch

import joblib
import numpy as np
import pytest

from routes.pipelines import pipelines_bp


@pytest.fixture
def client(make_client):
    return make_client(pipelines_bp, "/api/pipelines")


def select_mock(data):
    client = MagicMock()
    client.table.return_value.select.return_value.eq.return_value.execute.return_value = MagicMock(data=data)
    return client


def test_get_pipelines_requires_user_id(client):
    response = client.get("/api/pipelines/")

    assert response.status_code == 400
    assert response.get_json()["error"] == "User ID is required"


@patch("routes.pipelines.get_supabase_client")
def test_get_pipelines_returns_summaries(mock_get_client, client):
    mock_get_client.return_value = select_mock(
        [
            {
                "id": "p1",
                "name": "My pipeline",
                "model_name": "Random Forest",
                "created_at": "2024-01-01",
                "evaluation_metrics": {"accuracy": 0.9},
                "extra": "ignored",
            }
        ]
    )

    body = client.get("/api/pipelines/?user_id=u1").get_json()

    assert body == [
        {
            "id": "p1",
            "name": "My pipeline",
            "model": "Random Forest",
            "date": "2024-01-01",
            "metrics": {"accuracy": 0.9},
        }
    ]


@patch("routes.pipelines.get_supabase_client")
def test_get_pipelines_empty(mock_get_client, client):
    mock_get_client.return_value = select_mock([])

    assert client.get("/api/pipelines/?user_id=u1").get_json() == []


@patch("routes.pipelines.get_supabase_client")
def test_get_pipelines_error(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("db down")

    response = client.get("/api/pipelines/?user_id=u1")

    assert response.status_code == 500
    assert response.get_json()["error"] == "db down"


@pytest.mark.parametrize(
    "payload,expected",
    [
        ({"name": "n", "user_id": "u1"}, "Pipeline ID and name are required"),
        ({"pipeline_id": "p1", "user_id": "u1"}, "Pipeline ID and name are required"),
        ({"pipeline_id": "p1", "name": "n"}, "User ID is required"),
    ],
)
def test_save_pipeline_validation(client, payload, expected):
    response = client.post("/api/pipelines/", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == expected


def update_mock(data):
    client = MagicMock()
    client.table.return_value.update.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=data
    )
    return client


@patch("routes.pipelines.get_supabase_client")
def test_save_pipeline_success(mock_get_client, client):
    mock_get_client.return_value = update_mock([{"id": "p1"}])

    body = client.post(
        "/api/pipelines/", json={"pipeline_id": "p1", "name": "n", "user_id": "u1"}
    ).get_json()

    assert body == {"message": "Pipeline saved successfully", "pipeline_id": "p1"}


@patch("routes.pipelines.get_supabase_client")
def test_save_pipeline_not_found(mock_get_client, client):
    mock_get_client.return_value = update_mock([])

    response = client.post(
        "/api/pipelines/", json={"pipeline_id": "p1", "name": "n", "user_id": "u1"}
    )

    assert response.status_code == 404


@patch("routes.pipelines.get_supabase_client")
def test_save_pipeline_error(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("db down")

    response = client.post(
        "/api/pipelines/", json={"pipeline_id": "p1", "name": "n", "user_id": "u1"}
    )

    assert response.status_code == 500


def delete_mock(data):
    client = MagicMock()
    client.table.return_value.delete.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=data
    )
    return client


def test_delete_pipeline_requires_user_id(client):
    assert client.delete("/api/pipelines/p1").status_code == 400


@patch("routes.pipelines.get_supabase_client")
def test_delete_pipeline_removes_artifacts(mock_get_client, client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    model_dir = tmp_path / "artifacts" / "models" / "p1"
    model_dir.mkdir(parents=True)
    (model_dir / "model.joblib").write_text("x")
    mock_get_client.return_value = delete_mock([{"id": "p1"}])

    response = client.delete("/api/pipelines/p1?user_id=u1")

    assert response.status_code == 200
    assert not model_dir.exists()


@patch("routes.pipelines.get_supabase_client")
def test_delete_pipeline_not_found(mock_get_client, client):
    mock_get_client.return_value = delete_mock([])

    assert client.delete("/api/pipelines/p1?user_id=u1").status_code == 404


@patch("routes.pipelines.get_supabase_client")
def test_delete_pipeline_error(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("db down")

    assert client.delete("/api/pipelines/p1?user_id=u1").status_code == 500


@pytest.mark.parametrize(
    "payload,expected",
    [
        ({"data": {"a": 1}, "user_id": "u1"}, "Pipeline ID and input data are required"),
        ({"pipeline_id": "p1", "user_id": "u1"}, "Pipeline ID and input data are required"),
        ({"pipeline_id": "p1", "data": {"a": 1}}, "User ID is required"),
    ],
)
def test_predict_validation(client, payload, expected):
    response = client.post("/api/pipelines/predict", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == expected


def predict_supabase_mock(pipeline_data, session_data):
    client = MagicMock()
    table = client.table.return_value
    table.select.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=pipeline_data
    )
    table.select.return_value.eq.return_value.execute.return_value = MagicMock(data=session_data)
    return client


@patch("routes.pipelines.get_supabase_client")
def test_predict_pipeline_not_found(mock_get_client, client):
    mock_get_client.return_value = predict_supabase_mock([], [])

    response = client.post(
        "/api/pipelines/predict", json={"pipeline_id": "p1", "data": {"a": 1}, "user_id": "u1"}
    )

    assert response.status_code == 404
    assert "Pipeline not found" in response.get_json()["error"]


@patch("routes.pipelines.get_supabase_client")
def test_predict_session_not_found(mock_get_client, client):
    mock_get_client.return_value = predict_supabase_mock([{"id": "p1", "session_id": "s1"}], [])

    response = client.post(
        "/api/pipelines/predict", json={"pipeline_id": "p1", "data": {"a": 1}, "user_id": "u1"}
    )

    assert response.status_code == 404
    assert response.get_json()["error"] == "Session not found"


@patch("routes.pipelines.get_supabase_client")
def test_predict_missing_artifacts(mock_get_client, client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    mock_get_client.return_value = predict_supabase_mock(
        [{"id": "p1", "session_id": "s1"}], [{"id": "s1"}]
    )

    response = client.post(
        "/api/pipelines/predict", json={"pipeline_id": "p1", "data": {"a": 1}, "user_id": "u1"}
    )

    assert response.status_code == 404
    assert "artifacts not found" in response.get_json()["error"]


class DummyPreprocessor:
    def transform(self, df):
        return df.to_numpy()


class DummyClassifier:
    def predict(self, X):
        return np.array([1])

    def predict_proba(self, X):
        return np.array([[0.25, 0.75]])


class DummyRegressor:
    def predict(self, X):
        return np.array([3.5])


def write_artifacts(tmp_path, model):
    model_dir = tmp_path / "artifacts" / "models" / "p1"
    prep_dir = tmp_path / "artifacts" / "preprocessing" / "s1"
    model_dir.mkdir(parents=True)
    prep_dir.mkdir(parents=True)
    joblib.dump(model, os.path.join(model_dir, "model.joblib"))
    joblib.dump(DummyPreprocessor(), os.path.join(prep_dir, "preprocessor.joblib"))


@patch("routes.pipelines.get_supabase_client")
def test_predict_classifier_returns_probabilities(mock_get_client, client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    write_artifacts(tmp_path, DummyClassifier())
    mock_get_client.return_value = predict_supabase_mock(
        [{"id": "p1", "session_id": "s1"}], [{"id": "s1"}]
    )

    body = client.post(
        "/api/pipelines/predict", json={"pipeline_id": "p1", "data": {"a": 1}, "user_id": "u1"}
    ).get_json()

    assert body["prediction"] == 1
    assert body["probabilities"] == [0.25, 0.75]


@patch("routes.pipelines.get_supabase_client")
def test_predict_regressor_has_no_probabilities(mock_get_client, client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    write_artifacts(tmp_path, DummyRegressor())
    mock_get_client.return_value = predict_supabase_mock(
        [{"id": "p1", "session_id": "s1"}], [{"id": "s1"}]
    )

    body = client.post(
        "/api/pipelines/predict", json={"pipeline_id": "p1", "data": {"a": 1}, "user_id": "u1"}
    ).get_json()

    assert body["prediction"] == pytest.approx(3.5)
    assert body["probabilities"] is None


@patch("routes.pipelines.get_supabase_client")
def test_predict_error(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("db down")

    response = client.post(
        "/api/pipelines/predict", json={"pipeline_id": "p1", "data": {"a": 1}, "user_id": "u1"}
    )

    assert response.status_code == 500
