# ModelMate Backend

This is the Flask backend for the ModelMate application. It provides APIs for dataset management, preprocessing, model training, evaluation, and AutoML functionality.

## Setup

1. Create a virtual environment:

## Tests

```bash
pip install -r requirements-dev.txt
pytest
```

`pytest` runs the unit suite with a coverage report (`--cov=routes --cov=services`).
Tests marked `integration` (e.g. the live Supabase connectivity check) are skipped
unless `RUN_SUPABASE_INTEGRATION_TESTS=1` is set.
