from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class InventoryCreate(BaseModel):
    ngo_id: str
    item_name: str
    category: str = Field(..., description="food, books, clothes, medical_supplies, other")
    quantity: float = Field(default=0.0, ge=0)
    unit: str  # kg, pieces, boxes, liters
    reorder_level: Optional[float] = 10.0

class InventoryUpdate(BaseModel):
    item_name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    reorder_level: Optional[float] = None

class InventoryResponse(BaseModel):
    id: str
    ngo_id: str
    item_name: str
    category: str
    quantity: float
    unit: str
    reorder_level: float
    updated_at: datetime

    class Config:
        from_attributes = True
