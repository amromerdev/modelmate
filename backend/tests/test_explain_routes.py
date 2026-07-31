"""
Tests for the explainability package routes (index + SHAP).
"""
import json

import joblib
import numpy as np
import pytest

from routes.explain import explain_bp
from routes.explain.routes import explain_bp as standalone_explain_bp
from routes.explain.shap import shap_bp


@pytest.fixture
def client(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return make_client(explain_bp, "/api/explain")


@pytest.mark.parametrize("blueprint", [explain_bp, standalone_explain_bp])
def test_explain_info_lists_methods(make_client, blueprint):
    test_client = make_client(blueprint, "/api/explain")

    body = test_client.get("/api/explain/").get_json()

    assert [m["name"] for m in body["available_methods"]] == ["SHAP", "Counterfactual"]
    assert body["available_methods"][0]["endpoint"] == "/api/explain/shap"


def test_sub_blueprints_are_registered(client):
    # Missing artifacts prove the sub-routes are reachable through the parent blueprint.
    assert client.post("/api/explain/shap/", json={}).status_code == 400
    assert client.post("/api/explain/counterfactual/", json={}).status_code == 400


@pytest.fixture
def shap_client(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return make_client(shap_bp, "/api/explain/shap")


class LinearRegressorStub:
    def predict(self, X):
        return np.atleast_2d(X).sum(axis=1)


def write_artifacts(tmp_path, model, with_metadata=True):
    model_dir = tmp_path / "artifacts" / "models" / "p1"
    prep_dir = tmp_path / "artifacts" / "preprocessing" / "s1"
    model_dir.mkdir(parents=True)
    prep_dir.mkdir(parents=True)
    joblib.dump(model, model_dir / "model.joblib")
    np.save(prep_dir / "X_test.npy", np.arange(12, dtype=float).reshape(6, 2))
    if with_metadata:
        (prep_dir / "metadata.json").write_text(json.dumps({"feature_names": ["f0", "f1"]}))


def post(client, **overrides):
    payload = {"pipeline_id": "p1", "session_id": "s1"}
    payload.update(overrides)
    return client.post("/api/explain/shap/", json=payload)


@pytest.mark.parametrize("payload", [{"pipeline_id": "p1"}, {"session_id": "s1"}])
def test_shap_validation(shap_client, payload):
    response = shap_client.post("/api/explain/shap/", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == "Pipeline ID and session ID are required"


def test_shap_model_not_found(shap_client):
    response = post(shap_client)

    assert response.status_code == 404
    assert response.get_json()["error"] == "Model not found"


def test_shap_preprocessing_artifacts_not_found(shap_client, tmp_path):
    model_dir = tmp_path / "artifacts" / "models" / "p1"
    model_dir.mkdir(parents=True)
    joblib.dump(LinearRegressorStub(), model_dir / "model.joblib")

    response = post(shap_client)

    assert response.status_code == 404
    assert response.get_json()["error"] == "Preprocessing artifacts not found"


def test_shap_metadata_not_found(shap_client, tmp_path):
    write_artifacts(tmp_path, LinearRegressorStub(), with_metadata=False)

    response = post(shap_client)

    assert response.status_code == 404
    assert response.get_json()["error"] == "Metadata not found"


def test_shap_values_for_regressor(shap_client, tmp_path):
    write_artifacts(tmp_path, LinearRegressorStub())

    body = post(shap_client, sample_count=2).get_json()

    assert body["feature_names"] == ["f0", "f1"]
    assert np.array(body["shap_values"]).shape == (2, 2)
    assert isinstance(body["base_value"], float)
    assert body["feature_values"][0] == {"f0": 0.0, "f1": 1.0}


def test_shap_sample_count_is_capped(shap_client, tmp_path):
    write_artifacts(tmp_path, LinearRegressorStub())

    body = post(shap_client, sample_count=100).get_json()

    assert len(body["feature_values"]) == 6


def test_shap_error_returns_500(shap_client, tmp_path):
    write_artifacts(tmp_path, LinearRegressorStub())
    (tmp_path / "artifacts" / "preprocessing" / "s1" / "X_test.npy").write_text("not npy")

    response = post(shap_client)

    assert response.status_code == 500
    assert "error" in response.get_json()
