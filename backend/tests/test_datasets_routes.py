"""
Tests for the datasets routes and helpers.
"""
from unittest.mock import MagicMock, patch

import pandas as pd
import pytest

from routes.datasets import (
    datasets_bp,
    generate_mock_data,
    get_dataset_info,
    load_dataset,
)


@pytest.fixture
def client(make_client):
    return make_client(datasets_bp, "/api/datasets")


def supabase_mock(select_data=None, eq_data=None):
    client = MagicMock()
    table = client.table.return_value
    table.select.return_value.execute.return_value = MagicMock(data=select_data or [])
    table.select.return_value.eq.return_value.execute.return_value = MagicMock(data=eq_data or [])
    return client


@pytest.mark.parametrize(
    "dataset_type,expected_columns",
    [
        ("classification", ["feature_0", "target"]),
        ("regression", ["feature_0", "target"]),
        ("clustering", ["feature_0"]),
        ("time series", ["date", "value", "feature_0"]),
        ("nlp", ["text", "sentiment"]),
        ("image classification", ["image_feature_0", "diagnosis"]),
        ("unknown", ["feature_0"]),
    ],
)
def test_generate_mock_data_writes_csv(tmp_path, dataset_type, expected_columns):
    file_path = tmp_path / "sub" / "data.csv"
    df = generate_mock_data({"type": dataset_type, "file_path": str(file_path)})

    assert file_path.exists()
    assert len(df) == 1000
    for column in expected_columns:
        assert column in df.columns


@patch("routes.datasets.get_supabase_client")
def test_get_dataset_info_found_and_missing(mock_get_client):
    mock_get_client.return_value = supabase_mock(eq_data=[{"name": "Titanic"}])
    assert get_dataset_info("Titanic") == {"name": "Titanic"}

    mock_get_client.return_value = supabase_mock(eq_data=[])
    assert get_dataset_info("Nope") is None


@patch("routes.datasets.get_dataset_info")
def test_load_dataset_unknown_name(mock_info):
    mock_info.return_value = None

    df, error = load_dataset("Nope")

    assert df is None
    assert error == "Dataset not found"


@patch("routes.datasets.get_dataset_info")
def test_load_dataset_reads_existing_file(mock_info, tmp_path):
    csv_path = tmp_path / "data.csv"
    pd.DataFrame({"a": [1, 2]}).to_csv(csv_path, index=False)
    mock_info.return_value = {"type": "classification", "file_path": str(csv_path)}

    df, error = load_dataset("Existing")

    assert error is None
    assert df["a"].tolist() == [1, 2]


@patch("routes.datasets.get_dataset_info")
def test_load_dataset_generates_missing_file(mock_info, tmp_path):
    csv_path = tmp_path / "missing.csv"
    mock_info.return_value = {"type": "classification", "file_path": str(csv_path)}

    df, error = load_dataset("Generated")

    assert error is None
    assert csv_path.exists()
    assert "target" in df.columns


@patch("routes.datasets.get_dataset_info")
def test_load_dataset_returns_error_message_on_failure(mock_info, tmp_path):
    bad_path = tmp_path / "bad.csv"
    bad_path.write_text("a,b\n1\n")
    mock_info.return_value = {"type": "classification", "file_path": str(bad_path)}

    with patch("routes.datasets.pd.read_csv", side_effect=ValueError("bad csv")):
        df, error = load_dataset("Broken")

    assert df is None
    assert error == "bad csv"


@patch("routes.datasets.get_supabase_client")
def test_get_datasets_groups_by_category(mock_get_client, client):
    mock_get_client.return_value = supabase_mock(
        select_data=[
            {
                "category": "Health",
                "name": "Diabetes",
                "description": "d",
                "type": "classification",
                "file_path": "p",
            },
            {
                "category": "Health",
                "name": "Heart",
                "description": "d",
                "type": "classification",
                "file_path": "p",
            },
            {
                "category": "Finance",
                "name": "Loans",
                "description": "d",
                "type": "regression",
                "file_path": "p",
            },
        ]
    )

    body = client.get("/api/datasets/").get_json()

    assert sorted(body) == ["Finance", "Health"]
    assert [d["name"] for d in body["Health"]] == ["Diabetes", "Heart"]


@patch("routes.datasets.get_supabase_client")
def test_get_datasets_handles_errors(mock_get_client, client):
    mock_get_client.side_effect = RuntimeError("db down")

    response = client.get("/api/datasets/")

    assert response.status_code == 500
    assert response.get_json()["error"] == "db down"


@patch("routes.datasets.get_dataset_info")
def test_get_dataset_not_found(mock_info, client):
    mock_info.return_value = None

    response = client.get("/api/datasets/Nope")

    assert response.status_code == 404


@patch("routes.datasets.load_dataset")
@patch("routes.datasets.get_dataset_info")
def test_get_dataset_load_error(mock_info, mock_load, client):
    mock_info.return_value = {"type": "classification", "file_path": "p"}
    mock_load.return_value = (None, "boom")

    response = client.get("/api/datasets/Titanic")

    assert response.status_code == 500
    assert response.get_json()["error"] == "boom"


@patch("routes.datasets.load_dataset")
@patch("routes.datasets.get_dataset_info")
def test_get_dataset_returns_stats_and_alerts(mock_info, mock_load, client):
    mock_info.return_value = {"type": "classification", "file_path": "p"}
    df = pd.DataFrame(
        {
            "feature": [1.0, 2.0, None] + [3.0] * 17,
            "label": ["a", "b", "c"] + ["a"] * 17,
            "target": [0] * 19 + [1],
        }
    )
    mock_load.return_value = (df, None)

    body = client.get("/api/datasets/Titanic").get_json()

    assert body["stats"]["shape"] == [20, 3]
    assert body["stats"]["numeric_columns"] == ["feature", "target"]
    assert body["stats"]["categorical_columns"] == ["label"]
    assert body["stats"]["missing_values"]["feature"] == 1
    assert len(body["preview"]) == 10
    assert {alert["type"] for alert in body["alerts"]} == {"warning"}
    assert any("missing values" in alert["message"] for alert in body["alerts"])
    assert any("imbalanced" in alert["message"] for alert in body["alerts"])


@patch("routes.datasets.load_dataset")
@patch("routes.datasets.get_dataset_info")
def test_get_dataset_small_missing_ratio_is_info(mock_info, mock_load, client):
    mock_info.return_value = {"type": "classification", "file_path": "p"}
    df = pd.DataFrame(
        {
            "feature": [None] + [1.0] * 49,
            "target": [0] * 25 + [1] * 25,
        }
    )
    mock_load.return_value = (df, None)

    body = client.get("/api/datasets/Titanic").get_json()

    assert [alert["type"] for alert in body["alerts"]] == ["info"]


@patch("routes.datasets.load_dataset")
@patch("routes.datasets.get_dataset_info")
def test_get_dataset_without_alerts(mock_info, mock_load, client):
    mock_info.return_value = {"type": "regression", "file_path": "p"}
    mock_load.return_value = (pd.DataFrame({"a": [1.0, 2.0], "target": [0.5, 1.5]}), None)

    body = client.get("/api/datasets/Housing").get_json()

    assert body["alerts"] == []
