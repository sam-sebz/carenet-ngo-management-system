import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Receipt(Base):
    __tablename__ = "receipts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    donation_id = Column(String, ForeignKey("donations.id"), unique=True, nullable=False)
    receipt_number = Column(String, unique=True, index=True, nullable=False)
    pdf_path = Column(String, nullable=False)
    sent_email = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    donation = relationship("Donation", foreign_keys=[donation_id])
