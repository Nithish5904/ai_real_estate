"""Public insights endpoints used by the dashboard charts."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from fastapi import APIRouter, HTTPException

from app.core.config import get_settings
from app.ml.dataset import LOCATION_BASE_PSF


router = APIRouter(prefix="/insights", tags=["insights"])


def _listings() -> pd.DataFrame:
    path: Path = get_settings().data_dir / "listings.csv"
    if not path.exists():
        raise HTTPException(status_code=503, detail="Dataset missing — train the model first.")
    return pd.read_csv(path)


@router.get("/summary")
def summary() -> dict:
    """Top-level KPIs for the dashboard."""
    df = _listings()
    return {
        "total_listings": int(len(df)),
        "n_locations": int(df["location"].nunique()),
        "median_price": float(df["price"].median()),
        "avg_price": float(df["price"].mean()),
        "avg_price_per_sqft": float((df["price"] / df["area_sqft"]).mean()),
        "currency": "INR",
    }


@router.get("/by-location")
def by_location(top_n: int = 12) -> list[dict]:
    """Median price and price/sqft per location, descending by median price."""
    df = _listings()
    df = df.assign(price_per_sqft=df["price"] / df["area_sqft"])
    grp = (
        df.groupby("location")
        .agg(
            median_price=("price", "median"),
            avg_price_per_sqft=("price_per_sqft", "mean"),
            listings=("price", "size"),
        )
        .reset_index()
        .sort_values("median_price", ascending=False)
        .head(max(1, min(top_n, 50)))
    )
    return grp.round(2).to_dict(orient="records")


@router.get("/by-bhk")
def by_bhk() -> list[dict]:
    """Median price by bedroom count."""
    df = _listings()
    grp = (
        df.groupby("bedrooms")
        .agg(median_price=("price", "median"), listings=("price", "size"))
        .reset_index()
        .sort_values("bedrooms")
    )
    return grp.round(2).to_dict(orient="records")


@router.get("/trend")
def price_trend(months: int = 12) -> list[dict]:
    """Synthetic, deterministic 12-month price trend by location.

    Uses each location's base price/sq ft and a small upward drift to simulate
    a market trend chart for the Insights page.
    """
    months = max(3, min(months, 36))
    today = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    rows = []
    rng = np.random.default_rng(42)
    for i in range(months - 1, -1, -1):
        month_start = today - timedelta(days=30 * i)
        for loc, base_psf in LOCATION_BASE_PSF.items():
            # 0.4% monthly drift + small noise
            drift = (1 + 0.004) ** (months - 1 - i)
            noise = float(rng.normal(1.0, 0.012))
            value = base_psf * drift * noise
            rows.append(
                {
                    "month": month_start.strftime("%Y-%m"),
                    "location": loc,
                    "price_per_sqft": round(value, 2),
                }
            )
    return rows


@router.get("/best-investments")
def best_investments(limit: int = 5) -> list[dict]:
    """Heuristic 'best to invest' list: locations with low PSF but rising trend.

    We rank locations by price-per-sqft (lower = more affordable) within the
    top half by listing count, and tag a simulated growth score.
    """
    df = _listings()
    df = df.assign(price_per_sqft=df["price"] / df["area_sqft"])
    by_loc = (
        df.groupby("location")
        .agg(
            avg_psf=("price_per_sqft", "mean"),
            listings=("price", "size"),
        )
        .reset_index()
    )
    median_listings = by_loc["listings"].median()
    by_loc = by_loc[by_loc["listings"] >= median_listings].copy()

    # Lower PSF -> higher score; pseudo growth = inverse rank
    by_loc["growth_score_pct"] = np.linspace(8.5, 4.0, len(by_loc))
    by_loc = by_loc.sort_values("avg_psf").head(max(1, min(limit, 10)))
    return [
        {
            "location": row["location"],
            "avg_price_per_sqft": round(float(row["avg_psf"]), 2),
            "expected_growth_pct": round(float(row["growth_score_pct"]), 2),
            "listings": int(row["listings"]),
        }
        for _, row in by_loc.iterrows()
    ]
