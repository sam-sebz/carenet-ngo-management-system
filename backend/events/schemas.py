from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from auth.schemas import UserResponse

class EventCreate(BaseModel):
    ngo_id: str
    title: str
    description: str
    location: str
    start_time: datetime
    end_time: datetime
    banner_url: Optional[str] = None

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    banner_url: Optional[str] = None
    status: Optional[str] = None  # planned, active, completed, cancelled

class EventResponse(BaseModel):
    id: str
    ngo_id: str
    title: str
    description: str
    location: str
    start_time: datetime
    end_time: datetime
    banner_url: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class EventRegistrationCreate(BaseModel):
    event_id: str

class EventRegistrationResponse(BaseModel):
    id: str
    user_id: str
    event_id: str
    registered_at: datetime
    attended: bool
    event: Optional[EventResponse] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
