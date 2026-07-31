"""
Tests for the preprocessing routes.
"""
import json
from unittest.mock import MagicMock, patch

import numpy as np
import pandas as pd
import pytest

from routes.preprocessing import preprocessing_bp


@pytest.fixture
def client(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return make_client(preprocessing_bp, "/api/preprocess", config={"SESSIONS": {}})


@pytest.fixture
def sample_df():
    rng = np.random.default_rng(0)
    return pd.DataFrame(
        {
            "num": rng.normal(size=50),
            "cat": ["a", "b"] * 25,
            "target": [0, 1] * 25,
        }
    )


def insert_mock():
    client = MagicMock()
    client.table.return_value.insert.return_value.execute.return_value = MagicMock(data=[{}])
    return client


@pytest.mark.parametrize(
    "payload,expected",
    [
        ({"user_id": "u1"}, "Dataset name is required"),
        ({"dataset_name": "d"}, "User ID is required"),
    ],
)
def test_validation(client, payload, expected):
    response = client.post("/api/preprocess/", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == expected


@patch("routes.preprocessing.load_dataset")
def test_dataset_load_error(mock_load, client):
    mock_load.return_value = (None, "Dataset not found")

    response = client.post("/api/preprocess/", json={"dataset_name": "d", "user_id": "u1"})

    assert response.status_code == 500
    assert response.get_json()["error"] == "Dataset not found"


@patch("routes.preprocessing.get_supabase_client")
@patch("routes.preprocessing.load_dataset")
def test_preprocess_with_target_writes_artifacts(mock_load, mock_client, client, sample_df, tmp_path):
    mock_load.return_value = (sample_df, None)
    mock_client.return_value = insert_mock()

    body = client.post(
        "/api/preprocess/",
        json={"dataset_name": "d", "user_id": "u1", "preprocessing_steps": {"target_column": "target"}},
    ).get_json()

    session_dir = tmp_path / "artifacts" / "preprocessing" / body["session_id"]
    assert body["metadata"]["feature_names"] == ["num", "cat"]
    assert body["metadata"]["target_name"] == "target"
    for name in ("X_train.npy", "X_test.npy", "y_train.npy", "y_test.npy", "preprocessor.joblib"):
        assert (session_dir / name).exists()
    assert json.loads((session_dir / "metadata.json").read_text())["dataset_name"] == "d"


@patch("routes.preprocessing.get_supabase_client")
@patch("routes.preprocessing.load_dataset")
def test_preprocess_without_target(mock_load, mock_client, client, sample_df, tmp_path):
    mock_load.return_value = (sample_df.drop(columns=["target"]), None)
    mock_client.return_value = insert_mock()

    body = client.post(
        "/api/preprocess/", json={"dataset_name": "d", "user_id": "u1"}
    ).get_json()

    session_dir = tmp_path / "artifacts" / "preprocessing" / body["session_id"]
    assert body["metadata"]["target_name"] is None
    assert not (session_dir / "y_train.npy").exists()


@patch("routes.preprocessing.get_supabase_client")
@patch("routes.preprocessing.load_dataset")
def test_preprocess_populates_in_memory_sessions(mock_load, mock_client, make_client, sample_df, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    sessions = {}
    test_client = make_client(preprocessing_bp, "/api/preprocess", config={"SESSIONS": sessions})
    mock_load.return_value = (sample_df, None)
    mock_client.return_value = insert_mock()

    body = test_client.post(
        "/api/preprocess/",
        json={"dataset_name": "d", "user_id": "u1", "preprocessing_steps": {"target_column": "target"}},
    ).get_json()

    cached = sessions[body["session_id"]]
    assert cached["dataset_name"] == "d"
    assert cached["feature_names"] == ["num", "cat"]
    assert cached["X_train"].shape[0] == 40


@patch("routes.preprocessing.get_supabase_client")
@patch("routes.preprocessing.load_dataset")
def test_supabase_failure_does_not_fail_request(mock_load, mock_client, client, sample_df):
    mock_load.return_value = (sample_df, None)
    mock_client.side_effect = RuntimeError("db down")

    response = client.post(
        "/api/preprocess/",
        json={"dataset_name": "d", "user_id": "u1", "preprocessing_steps": {"target_column": "target"}},
    )

    assert response.status_code == 200


@patch("routes.preprocessing.get_supabase_client")
@patch("routes.preprocessing.load_dataset")
def test_preprocessing_failure_returns_500(mock_load, mock_client, client, sample_df):
    mock_load.return_value = (sample_df, None)
    mock_client.return_value = insert_mock()

    response = client.post(
        "/api/preprocess/",
        json={
            "dataset_name": "d",
            "user_id": "u1",
            "preprocessing_steps": {"target_column": "target", "numeric_impute_strategy": "nope"},
        },
    )

    assert response.status_code == 500
    assert "error" in response.get_json()
