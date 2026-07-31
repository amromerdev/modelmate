"""
Tests for the training routes and evaluation helpers.
"""
import json
from unittest.mock import MagicMock, patch

import numpy as np
import pytest
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LinearRegression

from routes.training import (
    evaluate_classification_model,
    evaluate_regression_model,
    get_model_class,
    training_bp,
)


@pytest.fixture
def client(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return make_client(training_bp, "/api/train", config={"SESSIONS": {}})


@pytest.mark.parametrize(
    "model_name,problem_type,expected",
    [
        ("Random Forest", "classification", RandomForestClassifier),
        ("Random Forest", "regression", RandomForestRegressor),
        ("Linear Regression", "regression", LinearRegression),
    ],
)
def test_get_model_class_known_models(model_name, problem_type, expected):
    assert isinstance(get_model_class(model_name, problem_type), expected)


@pytest.mark.parametrize(
    "model_name,problem_type",
    [
        ("Linear Regression", "classification"),
        ("Nonexistent Model", "regression"),
        ("Random Forest", "time series"),
    ],
)
def test_get_model_class_unknown_combinations(model_name, problem_type):
    assert get_model_class(model_name, problem_type) is None


def fitted_classifier():
    X = np.random.default_rng(0).normal(size=(40, 3))
    y = np.array([0, 1] * 20)
    return RandomForestClassifier(n_estimators=5, random_state=0).fit(X, y), X, y


def test_evaluate_classification_model():
    model, X, y = fitted_classifier()

    result = evaluate_classification_model(model, X, y)

    assert set(result["metrics"]) == {"accuracy", "precision", "recall", "f1"}
    assert 0.0 <= result["metrics"]["accuracy"] <= 1.0
    assert np.array(result["confusion_matrix"]).shape == (2, 2)
    assert len(result["feature_importance"]) == 3


def test_evaluate_regression_model_with_and_without_importance():
    X = np.random.default_rng(1).normal(size=(30, 2))
    y = X[:, 0] * 2 + 1

    forest = evaluate_regression_model(
        RandomForestRegressor(n_estimators=5, random_state=0).fit(X, y), X, y
    )
    linear = evaluate_regression_model(LinearRegression().fit(X, y), X, y)

    assert set(forest["metrics"]) == {"mean_squared_error", "r2_score"}
    assert len(forest["feature_importance"]) == 2
    assert linear["feature_importance"] is None
    assert linear["metrics"]["r2_score"] == pytest.approx(1.0)


@pytest.mark.parametrize(
    "payload,expected",
    [
        ({"model_name": "Random Forest", "user_id": "u1"}, "Session ID and model name are required"),
        ({"session_id": "s1", "user_id": "u1"}, "Session ID and model name are required"),
        ({"session_id": "s1", "model_name": "Random Forest"}, "User ID is required"),
    ],
)
def test_train_validation(client, payload, expected):
    response = client.post("/api/train/", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == expected


def test_train_options_preflight(client):
    assert client.options("/api/train/").status_code == 200


def supabase_mock(session_data):
    client = MagicMock()
    table = client.table.return_value
    table.select.return_value.eq.return_value.execute.return_value = MagicMock(data=session_data)
    table.insert.return_value.execute.return_value = MagicMock(data=[{}], spec=["data"])
    return client


def write_preprocessing_artifacts(tmp_path, session_id, classification=True):
    prep_dir = tmp_path / "artifacts" / "preprocessing" / session_id
    prep_dir.mkdir(parents=True)
    rng = np.random.default_rng(0)
    X_train, X_test = rng.normal(size=(40, 3)), rng.normal(size=(10, 3))
    if classification:
        y_train, y_test = np.array([0, 1] * 20), np.array([0, 1] * 5)
    else:
        y_train, y_test = rng.normal(size=40), rng.normal(size=10)
    np.save(prep_dir / "X_train.npy", X_train)
    np.save(prep_dir / "X_test.npy", X_test)
    np.save(prep_dir / "y_train.npy", y_train)
    np.save(prep_dir / "y_test.npy", y_test)
    return prep_dir


@patch("routes.training.get_supabase_client")
def test_train_session_not_found(mock_get_client, client):
    mock_get_client.return_value = supabase_mock([])

    response = client.post(
        "/api/train/", json={"session_id": "s1", "model_name": "Random Forest", "user_id": "u1"}
    )

    assert response.status_code == 404
    assert response.get_json()["error"] == "Session not found"


@patch("routes.training.get_supabase_client")
def test_train_unsupported_model(mock_get_client, client):
    mock_get_client.return_value = supabase_mock(
        [{"id": "s1", "dataset_type": "classification", "dataset_name": "d"}]
    )

    response = client.post(
        "/api/train/", json={"session_id": "s1", "model_name": "Linear Regression", "user_id": "u1"}
    )

    assert response.status_code == 400
    assert "not supported" in response.get_json()["error"]


@patch("routes.training.get_supabase_client")
def test_train_missing_artifacts(mock_get_client, client):
    mock_get_client.return_value = supabase_mock(
        [{"id": "s1", "dataset_type": "classification", "dataset_name": "d"}]
    )

    response = client.post(
        "/api/train/", json={"session_id": "s1", "model_name": "Random Forest", "user_id": "u1"}
    )

    assert response.status_code == 404
    assert response.get_json()["error"] == "Preprocessing artifacts not found"


@patch("routes.training.get_supabase_client")
def test_train_classification_success(mock_get_client, client, tmp_path):
    write_preprocessing_artifacts(tmp_path, "s1")
    mock_get_client.return_value = supabase_mock(
        [{"id": "s1", "dataset_type": "classification", "dataset_name": "d"}]
    )

    body = client.post(
        "/api/train/", json={"session_id": "s1", "model_name": "Decision Tree", "user_id": "u1"}
    ).get_json()

    assert "accuracy" in body["evaluation"]["metrics"]
    assert (tmp_path / "artifacts" / "models" / body["pipeline_id"] / "model.joblib").exists()
    assert body["training_visualization"]["labels"][0] == "Epoch 1"


@patch("routes.training.get_supabase_client")
def test_train_regression_success(mock_get_client, client, tmp_path):
    write_preprocessing_artifacts(tmp_path, "s2", classification=False)
    mock_get_client.return_value = supabase_mock(
        [{"id": "s2", "dataset_type": "regression", "dataset_name": "d"}]
    )

    body = client.post(
        "/api/train/", json={"session_id": "s2", "model_name": "Linear Regression", "user_id": "u1"}
    ).get_json()

    assert set(body["evaluation"]["metrics"]) == {"mean_squared_error", "r2_score"}


@patch("routes.training.get_supabase_client")
def test_train_time_series_returns_simulated_results(mock_get_client, client):
    mock_get_client.return_value = supabase_mock(
        [{"id": "s3", "dataset_type": "time series", "dataset_name": "d"}]
    )

    body = client.post(
        "/api/train/", json={"session_id": "s3", "model_name": "ARIMA Time Series", "user_id": "u1"}
    ).get_json()

    assert body["evaluation"]["metrics"]["r2_score"] == 0.85
    assert body["message"].startswith("ARIMA Time Series trained")


@patch("routes.training.get_supabase_client")
def test_train_falls_back_to_local_metadata(mock_get_client, client, tmp_path):
    prep_dir = write_preprocessing_artifacts(tmp_path, "s4")
    (prep_dir / "metadata.json").write_text(
        json.dumps({"dataset_name": "local", "feature_names": ["a", "b", "c"]})
    )
    mock_get_client.return_value = supabase_mock([])

    body = client.post(
        "/api/train/", json={"session_id": "s4", "model_name": "Decision Tree", "user_id": "u1"}
    ).get_json()

    assert "pipeline_id" in body


def test_train_falls_back_to_in_memory_session(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    write_preprocessing_artifacts(tmp_path, "s5")
    sessions = {"s5": {"dataset_type": "classification", "dataset_name": "memory"}}
    test_client = make_client(training_bp, "/api/train", config={"SESSIONS": sessions})

    with patch("routes.training.get_supabase_client", side_effect=RuntimeError("db down")):
        response = test_client.post(
            "/api/train/",
            json={"session_id": "s5", "model_name": "Decision Tree", "user_id": "u1"},
        )

    assert response.status_code == 500  # pipeline insert needs Supabase, session lookup succeeded
    assert "error" in response.get_json()


def test_train_supabase_error_without_fallback(client):
    with patch("routes.training.get_supabase_client", side_effect=RuntimeError("db down")):
        response = client.post(
            "/api/train/",
            json={"session_id": "unknown", "model_name": "Decision Tree", "user_id": "u1"},
        )

    assert response.status_code == 500
    assert "Session retrieval error" in response.get_json()["error"]
