from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr

class NGOCreate(BaseModel):
    name: str
    description: str
    address: str
    contact_email: EmailStr
    contact_phone: str
    website: Optional[str] = None
    registration_number: str
    logo_url: Optional[str] = None

class NGOUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = None
    website: Optional[str] = None
    logo_url: Optional[str] = None

class NGOResponse(BaseModel):
    id: str
    name: str
    description: str
    address: str
    contact_email: EmailStr
    contact_phone: str
    website: Optional[str]
    registration_number: str
    logo_url: Optional[str]
    status: str
    created_by_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class NGOVerifyRequest(BaseModel):
    status: str  # verified, rejected
