"""Prediction-related Pydantic schemas."""

from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    location: str = Field(..., min_length=1, max_length=120)
    area_sqft: float = Field(..., gt=100, le=20000, description="Carpet/built-up area in sq ft")
    bedrooms: int = Field(..., ge=1, le=10, description="Number of bedrooms (BHK)")
    bathrooms: int = Field(..., ge=1, le=10)


class PredictResponse(BaseModel):
    predicted_price: float
    price_low: float
    price_high: float
    price_per_sqft: float
    currency: str = "INR"
    location: str
    area_sqft: float
    bedrooms: int
    bathrooms: int


class PredictionHistoryItem(BaseModel):
    id: int
    location: str
    area_sqft: float
    bedrooms: int
    bathrooms: int
    predicted_price: float
    price_low: float
    price_high: float
    created_at: datetime

    class Config:
        from_attributes = True
