from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class DonationCreate(BaseModel):
    ngo_id: str
    amount: float = Field(..., gt=0)
    currency: Optional[str] = "USD"
    payment_method: str = Field(..., description="card, paypal, bank_transfer")
    category: Optional[str] = "general"  # food, education, transport, medicine, general
    is_recurring: Optional[bool] = False
    recurrence_interval: Optional[str] = "none"  # monthly, yearly, none

class DonationResponse(BaseModel):
    id: str
    donor_id: Optional[str]
    ngo_id: str
    amount: float
    currency: str
    status: str
    payment_method: str
    transaction_reference: str
    category: str
    is_recurring: bool
    recurrence_interval: str
    created_at: datetime

    class Config:
        from_attributes = True
