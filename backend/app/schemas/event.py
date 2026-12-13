from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class EventBase(BaseModel):
    event_code: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=80)
    date_time: datetime
    ticket_price: Decimal = Field(ge=0)
    seats_available: int = Field(ge=0)


class EventCreate(EventBase):
    pass


class EventUpdate(EventBase):
    pass


class EventResponse(EventBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class AddSeatsRequest(BaseModel):
    seats: int = Field(gt=0)
