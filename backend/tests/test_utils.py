"""
Tests for the shared route utilities.
"""
import json
import os
import sys
import unittest
from unittest.mock import patch

import numpy as np
from flask import Flask

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils import artifacts
from utils.charts import (
    confusion_matrix_chart, feature_importance_chart, loss_curve_chart, metrics_chart,
    top_feature_importance
)
from utils.responses import ApiError, handle_route_errors, missing_fields_response


class TestResponses(unittest.TestCase):
    def setUp(self):
        self.app = Flask(__name__)
        self.ctx = self.app.test_request_context()
        self.ctx.push()

    def tearDown(self):
        self.ctx.pop()

    def test_missing_fields_response_returns_none_when_complete(self):
        self.assertIsNone(missing_fields_response({"a": 1, "b": 2}, ["a", "b"]))

    def test_missing_fields_response_names_single_field(self):
        response, status = missing_fields_response({}, ["session_id"])
        self.assertEqual(status, 400)
        self.assertEqual(response.get_json(), {"error": "session_id is required"})

    def test_missing_fields_response_lists_several_fields(self):
        response, status = missing_fields_response({"a": 1}, ["a", "b", "c"])
        self.assertEqual(status, 400)
        self.assertEqual(response.get_json(), {"error": "Missing required parameters (b, c)"})

    def test_handle_route_errors_uses_api_error_status(self):
        @handle_route_errors("testing")
        def view():
            raise ApiError("Model not found", 404)

        response, status = view()
        self.assertEqual(status, 404)
        self.assertEqual(response.get_json(), {"error": "Model not found"})

    def test_handle_route_errors_turns_unknown_errors_into_500(self):
        @handle_route_errors("testing")
        def view():
            raise ValueError("boom")

        response, status = view()
        self.assertEqual(status, 500)
        self.assertEqual(response.get_json(), {"error": "boom"})


class TestCharts(unittest.TestCase):
    def test_metrics_chart_keeps_metric_order(self):
        chart = metrics_chart({"accuracy": 0.9, "f1": 0.8})
        self.assertEqual(chart["labels"], ["accuracy", "f1"])
        self.assertEqual(chart["datasets"][0]["data"], [0.9, 0.8])

    def test_loss_curve_chart_labels_every_epoch(self):
        chart = loss_curve_chart([0.5, 0.4], [0.6, 0.5])
        self.assertEqual(chart["labels"], ["Epoch 1", "Epoch 2"])
        self.assertEqual([d["label"] for d in chart["datasets"]], ["Training Loss", "Validation Loss"])

    def test_confusion_matrix_chart_defaults_missing_rows(self):
        chart = confusion_matrix_chart([])
        self.assertEqual([d["data"] for d in chart["datasets"]], [[0, 0], [0, 0]])

    def test_feature_importance_chart_is_none_without_data(self):
        self.assertIsNone(feature_importance_chart(None))

    def test_top_feature_importance_sorts_and_truncates(self):
        result = top_feature_importance(["a", "b", "c"], [0.1, 0.5, 0.3], top_n=2)
        self.assertEqual(result["feature_names"], ["b", "c"])
        self.assertEqual(result["importance_values"], [0.5, 0.3])


class TestArtifacts(unittest.TestCase):
    def setUp(self):
        self.tmpdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_tmp_artifacts")
        patcher = patch.object(artifacts, "ARTIFACTS_ROOT", self.tmpdir)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.addCleanup(self._cleanup)

    def _cleanup(self):
        import shutil
        shutil.rmtree(self.tmpdir, ignore_errors=True)

    def test_load_model_raises_not_found(self):
        with self.assertRaises(ApiError) as ctx:
            artifacts.load_model("missing")
        self.assertEqual(ctx.exception.status, 404)

    def test_save_and_load_model_round_trip(self):
        artifacts.save_model({"weights": [1, 2]}, "pipeline-1")
        self.assertEqual(artifacts.load_model("pipeline-1"), {"weights": [1, 2]})

    def test_load_preprocessing_arrays(self):
        directory = artifacts.preprocessing_dir("session-1")
        os.makedirs(directory, exist_ok=True)
        np.save(f"{directory}/X_train.npy", np.array([[1.0, 2.0]]))

        arrays = artifacts.load_preprocessing_arrays("session-1", names=("X_train",))
        self.assertEqual(arrays["X_train"].tolist(), [[1.0, 2.0]])

        with self.assertRaises(ApiError):
            artifacts.load_preprocessing_arrays("session-1", names=("y_train",))

    def test_load_feature_names_falls_back_to_metadata(self):
        directory = artifacts.preprocessing_dir("session-2")
        artifacts.save_metadata(directory, {"feature_names": ["a", "b"]})
        self.assertEqual(artifacts.load_feature_names("session-2"), ["a", "b"])

        with open(f"{directory}/feature_names.json", "w") as f:
            json.dump(["c"], f)
        self.assertEqual(artifacts.load_feature_names("session-2"), ["c"])


if __name__ == '__main__':
    unittest.main()
