from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, StrictInt


class BookTicketsRequest(BaseModel):
    tickets: StrictInt


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: str

    model_config = ConfigDict(from_attributes=True)
