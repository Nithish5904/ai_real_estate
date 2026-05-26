"""Prediction endpoints (protected)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.ml.predictor import PredictorService
from app.models.prediction import Prediction
from app.models.user import User
from app.schemas.prediction import (
    PredictionHistoryItem,
    PredictRequest,
    PredictResponse,
)


router = APIRouter(prefix="/predict", tags=["prediction"])


@router.post("", response_model=PredictResponse)
def predict(
    payload: PredictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PredictResponse:
    """Predict a property price and persist it to the user's history."""
    service = PredictorService.instance()
    if not service.is_ready():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model not trained yet. Run `python -m app.ml.train`.",
        )

    if payload.bathrooms > payload.bedrooms + 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Number of bathrooms looks unusually high for the bedroom count.",
        )

    meta = service.get_meta()
    if payload.location not in meta.get("locations", []):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown location '{payload.location}'. See /api/v1/predict/locations.",
        )

    result = service.predict(
        location=payload.location,
        area_sqft=payload.area_sqft,
        bedrooms=payload.bedrooms,
        bathrooms=payload.bathrooms,
    )

    # Persist to history
    record = Prediction(
        user_id=current_user.id,
        location=payload.location,
        area_sqft=payload.area_sqft,
        bedrooms=payload.bedrooms,
        bathrooms=payload.bathrooms,
        predicted_price=result["predicted_price"],
        price_low=result["price_low"],
        price_high=result["price_high"],
    )
    db.add(record)
    db.commit()

    return PredictResponse(**result)


@router.get("/locations", response_model=list[str])
def supported_locations() -> list[str]:
    """List the locations the model was trained on (used by the frontend dropdown)."""
    service = PredictorService.instance()
    if not service.is_ready():
        raise HTTPException(status_code=503, detail="Model not trained yet.")
    return service.get_meta().get("locations", [])


@router.get("/history", response_model=list[PredictionHistoryItem])
def my_history(
    limit: int = 25,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[PredictionHistoryItem]:
    rows = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(desc(Prediction.created_at))
        .limit(max(1, min(limit, 200)))
        .all()
    )
    return [PredictionHistoryItem.model_validate(r) for r in rows]
