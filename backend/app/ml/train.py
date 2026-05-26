"""Train and persist the property price prediction model.

Runs offline:

    PYTHONPATH=backend python -m app.ml.train

Outputs:
- models/model.pkl        : a fitted scikit-learn pipeline (preprocessor + RF)
- models/model_meta.json  : metadata (feature columns, locations, R2 / MAE)
- data/listings.csv       : the generated training dataset
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score, mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.core.config import get_settings
from app.core.logging import configure_logging, get_logger
from app.ml.dataset import LOCATIONS, generate_dataset


configure_logging()
logger = get_logger(__name__)


FEATURE_COLS = ["location", "area_sqft", "bedrooms", "bathrooms"]
TARGET = "price"


def _build_pipeline() -> Pipeline:
    """One-hot encode the location, scale numeric features, fit a Random Forest."""
    pre = ColumnTransformer(
        transformers=[
            ("loc", OneHotEncoder(handle_unknown="ignore"), ["location"]),
            ("num", StandardScaler(), ["area_sqft", "bedrooms", "bathrooms"]),
        ]
    )
    model = RandomForestRegressor(
        n_estimators=300,
        max_depth=18,
        min_samples_leaf=2,
        n_jobs=-1,
        random_state=42,
    )
    return Pipeline([("pre", pre), ("model", model)])


def train_and_save() -> dict:
    settings = get_settings()
    settings.ensure_dirs()

    logger.info("Generating synthetic dataset...")
    df = generate_dataset()
    csv_path = settings.data_dir / "listings.csv"
    df.to_csv(csv_path, index=False)
    logger.info("Saved dataset to %s with shape %s", csv_path, df.shape)

    X = df[FEATURE_COLS]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    logger.info("Training RandomForest pipeline...")
    pipe = _build_pipeline()
    pipe.fit(X_train, y_train)

    preds = pipe.predict(X_test)
    rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
    mae = float(mean_absolute_error(y_test, preds))
    r2 = float(r2_score(y_test, preds))
    logger.info("R2=%.4f  MAE=₹%s  RMSE=₹%s", r2, f"{mae:,.0f}", f"{rmse:,.0f}")

    model_path = settings.models_dir / "model.pkl"
    joblib.dump(pipe, model_path)
    logger.info("Saved model to %s", model_path)

    meta = {
        "feature_columns": FEATURE_COLS,
        "target": TARGET,
        "locations": LOCATIONS,
        "metrics": {"R2": r2, "MAE": mae, "RMSE": rmse},
        "n_train": int(len(X_train)),
        "n_test": int(len(X_test)),
        "currency": "INR",
    }
    meta_path = settings.models_dir / "model_meta.json"
    meta_path.write_text(json.dumps(meta, indent=2))
    logger.info("Saved metadata to %s", meta_path)

    return meta


if __name__ == "__main__":
    train_and_save()
