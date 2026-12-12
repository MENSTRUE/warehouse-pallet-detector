from fastapi import APIRouter

from app.schemas.pallet import HealthResponse
from app.services.pallet_service import pallet_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> dict:
    return pallet_service.get_health()
