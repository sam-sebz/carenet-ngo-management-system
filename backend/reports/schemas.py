from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class TransparencyTrackerCreate(BaseModel):
    donation_id: str
    allocated_to: str = Field(..., description="food, education, transport, medicine, general")
    amount: float = Field(..., gt=0)
    status: Optional[str] = "allocated"  # allocated, spent
    description: str
    receipt_url: Optional[str] = None

class TransparencyTrackerUpdate(BaseModel):
    status: Optional[str] = None  # allocated, spent
    description: Optional[str] = None
    receipt_url: Optional[str] = None

class TransparencyTrackerResponse(BaseModel):
    id: str
    donation_id: str
    allocated_to: str
    amount: float
    status: str
    description: str
    receipt_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class NGOTransparencySummary(BaseModel):
    ngo_id: str
    ngo_name: str
    total_received: float
    total_spent: float
    spent_by_category: dict
