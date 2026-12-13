from fastapi import FastAPI

from app.core.config import settings
from app.core.database import Base, engine
from app.models import Booking, Event, User  # noqa: F401
from app.routers.auth import router as auth_router
from app.routers.bookings import router as bookings_router
from app.routers.events import router as events_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)


@app.get("/api/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}
