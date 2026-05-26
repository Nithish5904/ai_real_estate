"""FastAPI application entry point for AI Real Estate."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import auth as auth_api
from app.api import insights as insights_api
from app.api import predict as predict_api
from app.core.config import get_settings
from app.core.database import init_db
from app.core.logging import configure_logging, get_logger
from app.ml.predictor import PredictorService


configure_logging()
logger = get_logger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting %s v%s", settings.app_name, settings.app_version)
    init_db()
    service = PredictorService.instance()
    if service.is_ready():
        try:
            service.reload()
        except Exception as exc:  # pragma: no cover
            logger.warning("Could not preload model: %s", exc)
    else:
        logger.warning(
            "Model not trained yet. Run `python -m app.ml.train` from the backend folder."
        )
    yield
    logger.info("Shutting down %s", settings.app_name)


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-powered real estate price prediction with authentication.",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error": str(exc)},
    )


# -------- Routers --------
app.include_router(auth_api.router, prefix=settings.api_prefix)
app.include_router(predict_api.router, prefix=settings.api_prefix)
app.include_router(insights_api.router, prefix=settings.api_prefix)


@app.get("/", tags=["health"])
def root() -> dict:
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "docs": "/api/docs",
        "api": settings.api_prefix,
    }


@app.get("/health", tags=["health"])
def health() -> dict:
    service = PredictorService.instance()
    return {
        "status": "ok",
        "version": settings.app_version,
        "model_ready": service.is_ready(),
    }
