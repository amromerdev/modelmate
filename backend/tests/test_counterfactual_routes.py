"""
Tests for the counterfactual explainability routes.
"""
import json

import joblib
import numpy as np
import pytest

from routes.explain.counterfactual import counterfactual_bp


@pytest.fixture
def client(make_client, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return make_client(counterfactual_bp, "/api/explain/counterfactual")


class FlipClassifier:
    """Classifier that predicts 0 unless the first feature exceeds a threshold."""

    def predict(self, X):
        return np.array([1 if row[0] > 1.1 else 0 for row in np.atleast_2d(X)])

    def predict_proba(self, X):
        preds = self.predict(X)
        return np.array([[0.2, 0.8] if p else [0.8, 0.2] for p in preds])


class ConstantClassifier:
    def predict(self, X):
        return np.zeros(len(np.atleast_2d(X)), dtype=int)

    def predict_proba(self, X):
        return np.tile([0.9, 0.1], (len(np.atleast_2d(X)), 1))


class Regressor:
    def predict(self, X):
        return np.atleast_2d(X)[:, 0] * 2.0


def write_artifacts(tmp_path, model, feature_names=("f0", "f1", "f2"), first_value=1.0):
    model_dir = tmp_path / "artifacts" / "models" / "p1"
    prep_dir = tmp_path / "artifacts" / "preprocessing" / "s1"
    model_dir.mkdir(parents=True)
    prep_dir.mkdir(parents=True)
    joblib.dump(model, model_dir / "model.joblib")
    X_test = np.tile(np.array([first_value, 0.5, 0.25]), (4, 1))
    np.save(prep_dir / "X_test.npy", X_test)
    np.save(prep_dir / "y_test.npy", np.array([0, 1, 0, 1]))
    (prep_dir / "metadata.json").write_text(json.dumps({"feature_names": list(feature_names)}))


def post(client, **overrides):
    payload = {"pipeline_id": "p1", "session_id": "s1"}
    payload.update(overrides)
    return client.post("/api/explain/counterfactual/", json=payload)


@pytest.mark.parametrize("payload", [{"pipeline_id": "p1"}, {"session_id": "s1"}])
def test_validation(client, payload):
    response = client.post("/api/explain/counterfactual/", json=payload)

    assert response.status_code == 400
    assert response.get_json()["error"] == "Pipeline ID and session ID are required"


def test_model_not_found(client):
    response = post(client)

    assert response.status_code == 404
    assert response.get_json()["error"] == "Model not found"


def test_preprocessing_artifacts_not_found(client, tmp_path):
    model_dir = tmp_path / "artifacts" / "models" / "p1"
    model_dir.mkdir(parents=True)
    joblib.dump(Regressor(), model_dir / "model.joblib")

    response = post(client)

    assert response.status_code == 404
    assert response.get_json()["error"] == "Preprocessing artifacts not found"


def test_metadata_not_found(client, tmp_path):
    write_artifacts(tmp_path, Regressor())
    (tmp_path / "artifacts" / "preprocessing" / "s1" / "metadata.json").unlink()

    response = post(client)

    assert response.status_code == 404
    assert response.get_json()["error"] == "Metadata not found"


def test_counterfactual_found_by_perturbation(client, tmp_path):
    write_artifacts(tmp_path, FlipClassifier(), first_value=1.0)

    body = post(client).get_json()

    assert body["instance"]["prediction"] == 0
    assert body["instance"]["probabilities"] == [0.8, 0.2]
    assert body["instance"]["actual_class"] == 0
    assert len(body["counterfactuals"]) == 1
    cf = body["counterfactuals"][0]
    assert cf["prediction"] == 1
    assert cf["changed_features"] == ["f0"]
    assert cf["feature_values"]["f0"] == pytest.approx(1.2)


def test_synthetic_counterfactual_when_prediction_never_flips(client, tmp_path):
    write_artifacts(tmp_path, ConstantClassifier())

    body = post(client).get_json()

    cf = body["counterfactuals"][0]
    assert cf["prediction"] == 1
    assert cf["changed_features"] == ["f0", "f1", "f2"]
    assert cf["feature_values"]["f0"] == pytest.approx(1.5)


def test_regressor_has_no_probabilities(client, tmp_path):
    write_artifacts(tmp_path, Regressor())

    body = post(client).get_json()

    assert body["instance"]["probabilities"] is None
    assert body["instance"]["prediction"] == pytest.approx(2.0)
    assert len(body["counterfactuals"]) == 1


def test_out_of_range_instance_index_falls_back_to_zero(client, tmp_path):
    write_artifacts(tmp_path, Regressor())

    body = post(client, instance_index=99).get_json()

    assert body["instance"]["actual_class"] == 0


def test_unreadable_artifacts_return_500(client, tmp_path):
    write_artifacts(tmp_path, Regressor())
    (tmp_path / "artifacts" / "preprocessing" / "s1" / "X_test.npy").write_text("not npy")

    response = post(client)

    assert response.status_code == 500
    assert "error" in response.get_json()
