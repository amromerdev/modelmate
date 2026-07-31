"""
Chart Builders
--------------
Shared builders for the Chart.js payloads returned by the training and
AutoML endpoints.
"""
import numpy as np

METRIC_COLORS = [
    "rgba(255, 99, 132, 0.6)",
    "rgba(54, 162, 235, 0.6)",
    "rgba(255, 206, 86, 0.6)",
    "rgba(75, 192, 192, 0.6)",
]

ROC_THRESHOLDS = np.arange(0, 1.1, 0.1)


def metrics_chart(metrics):
    """Bar chart of evaluation metrics."""
    items = list(metrics.items())
    return {
        "labels": [name for name, _ in items],
        "datasets": [
            {
                "label": "Metrics",
                "data": [value for _, value in items],
                "backgroundColor": METRIC_COLORS,
            }
        ],
    }


def loss_curve_chart(training_loss, validation_loss, label_prefix="Epoch"):
    """Line chart of training / validation loss per epoch."""
    return {
        "labels": [f"{label_prefix} {i + 1}" for i in range(len(training_loss))],
        "datasets": [
            {
                "label": "Training Loss",
                "data": training_loss,
                "borderColor": "rgb(75, 192, 192)",
                "tension": 0.1,
            },
            {
                "label": "Validation Loss",
                "data": validation_loss,
                "borderColor": "rgb(255, 99, 132)",
                "tension": 0.1,
            },
        ],
    }


def confusion_matrix_chart(confusion_matrix_data):
    """Stacked bar chart of a binary confusion matrix."""
    rows = confusion_matrix_data or []
    return {
        "labels": ["Predicted Negative", "Predicted Positive"],
        "datasets": [
            {
                "label": "Actual Negative",
                "data": rows[0] if len(rows) > 0 else [0, 0],
                "backgroundColor": "rgba(75, 192, 192, 0.6)",
            },
            {
                "label": "Actual Positive",
                "data": rows[1] if len(rows) > 1 else [0, 0],
                "backgroundColor": "rgba(255, 99, 132, 0.6)",
            },
        ],
    }


def multiclass_confusion_matrix_chart(confusion_matrix_data, n_classes):
    """Stacked bar chart of a multi-class confusion matrix."""
    return {
        "labels": [f"Class {i}" for i in range(n_classes)],
        "datasets": [
            {
                "label": f"Actual Class {i}",
                "data": row,
                "backgroundColor": f"rgba({50 + i * 30}, {150 + i * 20}, {200 - i * 20}, 0.6)",
            }
            for i, row in enumerate(confusion_matrix_data or [])
        ],
    }


def regression_performance_chart(r2_score_value):
    """Explained / unexplained variance chart used in place of a confusion matrix."""
    return {
        "labels": ["Model Performance"],
        "datasets": [
            {
                "label": "R² Score",
                "data": [r2_score_value, 1 - r2_score_value],
                "backgroundColor": ["rgba(75, 192, 192, 0.6)", "rgba(255, 99, 132, 0.6)"],
            }
        ],
    }


def feature_importance_chart(feature_importance_data):
    """Bar chart from a {"feature_names": [...], "importance_values": [...]} dict."""
    if not feature_importance_data:
        return None
    return {
        "labels": feature_importance_data["feature_names"],
        "datasets": [
            {
                "label": "Feature Importance",
                "data": feature_importance_data["importance_values"],
                "backgroundColor": "rgba(54, 162, 235, 0.6)",
            }
        ],
    }


def top_feature_importance(feature_names, importance_values, top_n=5):
    """Sort features by importance and keep the top ``top_n``."""
    pairs = sorted(zip(feature_names, importance_values), key=lambda pair: pair[1], reverse=True)
    top = pairs[:top_n]
    return {
        "feature_names": [name for name, _ in top],
        "importance_values": [float(value) for _, value in top],
    }


def roc_chart(fpr, tpr, model_label):
    """ROC curve sampled at fixed thresholds, plus the random-classifier baseline."""
    max_fpr = max(fpr)
    return {
        "labels": [f"{x:.1f}" for x in ROC_THRESHOLDS],
        "datasets": [
            {
                "label": model_label,
                "data": [
                    float(tpr[np.argmin(np.abs(fpr - x))]) if x < max_fpr else 1.0
                    for x in ROC_THRESHOLDS
                ],
                "borderColor": "rgb(75, 192, 192)",
                "backgroundColor": "rgba(75, 192, 192, 0.2)",
                "fill": True,
            },
            {
                "label": "Random Classifier",
                "data": list(ROC_THRESHOLDS),
                "borderColor": "rgb(200, 200, 200)",
                "borderDash": [5, 5],
                "fill": False,
            },
        ],
    }
