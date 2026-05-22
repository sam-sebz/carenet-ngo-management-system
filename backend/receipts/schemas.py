from datetime import datetime
from pydantic import BaseModel

class ReceiptResponse(BaseModel):
    id: str
    donation_id: str
    receipt_number: str
    pdf_path: str
    sent_email: bool
    created_at: datetime

    class Config:
        from_attributes = True
