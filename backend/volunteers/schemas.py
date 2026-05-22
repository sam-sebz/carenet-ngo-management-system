from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from auth.schemas import UserResponse

class VolunteerOpportunityCreate(BaseModel):
    ngo_id: str
    title: str
    description: str
    location: str
    date_time: datetime
    hours_required: Optional[int] = 0
    slots_available: Optional[int] = 10

class VolunteerOpportunityResponse(BaseModel):
    id: str
    ngo_id: str
    title: str
    description: str
    location: str
    date_time: datetime
    hours_required: int
    slots_available: int
    created_at: datetime

    class Config:
        from_attributes = True

class VolunteerRegistrationCreate(BaseModel):
    opportunity_id: str

class VolunteerRegistrationUpdate(BaseModel):
    status: str  # registered, attended, cancelled
    hours_logged: Optional[int] = 0
    feedback: Optional[str] = None

class VolunteerRegistrationResponse(BaseModel):
    id: str
    user_id: str
    opportunity_id: str
    status: str
    hours_logged: int
    feedback: Optional[str]
    created_at: datetime
    opportunity: Optional[VolunteerOpportunityResponse] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
