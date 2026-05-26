"""Lazy-loaded prediction service backed by `models/model.pkl`."""

from __future__ import annotations

import json
import threading
from pathlib import Path

import joblib
import pandas as pd

from app.core.config import get_settings
from app.core.logging import get_logger


logger = get_logger(__name__)


class PredictorService:
    """Singleton service that owns the trained model and its metadata."""

    _instance: "PredictorService | None" = None
    _lock = threading.Lock()

    def __init__(self) -> None:
        self._model = None
        self._meta: dict | None = None
        self._mlock = threading.Lock()

    @classmethod
    def instance(cls) -> "PredictorService":
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = cls()
        return cls._instance

    @property
    def model_path(self) -> Path:
        return get_settings().models_dir / "model.pkl"

    @property
    def meta_path(self) -> Path:
        return get_settings().models_dir / "model_meta.json"

    def is_ready(self) -> bool:
        return self.model_path.exists() and self.meta_path.exists()

    def reload(self) -> None:
        with self._mlock:
            self._model = joblib.load(self.model_path)
            self._meta = json.loads(self.meta_path.read_text())
            logger.info(
                "Loaded model R2=%.4f from %s",
                self._meta.get("metrics", {}).get("R2", 0.0),
                self.model_path,
            )

    def get_meta(self) -> dict:
        if self._meta is None:
            self.reload()
        assert self._meta is not None
        return self._meta

    def predict(self, *, location: str, area_sqft: float, bedrooms: int, bathrooms: int) -> dict:
        """Predict price (INR) and an approximate confidence band based on test RMSE."""
        if self._model is None or self._meta is None:
            self.reload()
        assert self._model is not None and self._meta is not None

        X = pd.DataFrame(
            [
                {
                    "location": location,
                    "area_sqft": float(area_sqft),
                    "bedrooms": int(bedrooms),
                    "bathrooms": int(bathrooms),
                }
            ]
        )
        price = float(self._model.predict(X)[0])

        # Confidence band ≈ ±half the test RMSE (kept simple & visual).
        rmse = float(self._meta["metrics"]["RMSE"])
        band = rmse * 0.5
        low = max(0.0, price - band)
        high = price + band

        psf = price / max(float(area_sqft), 1.0)

        return {
            "predicted_price": round(price, 2),
            "price_low": round(low, 2),
            "price_high": round(high, 2),
            "price_per_sqft": round(psf, 2),
            "currency": self._meta.get("currency", "INR"),
            "location": location,
            "area_sqft": float(area_sqft),
            "bedrooms": int(bedrooms),
            "bathrooms": int(bathrooms),
        }
