import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class TransparencyTracker(Base):
    __tablename__ = "transparency_tracker"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    donation_id = Column(String, ForeignKey("donations.id"), nullable=False)
    allocated_to = Column(String, nullable=False)  # food, education, transport, medicine, general
    amount = Column(Float, nullable=False)
    status = Column(String, default="allocated")  # allocated, spent
    description = Column(String, nullable=False)
    receipt_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    donation = relationship("Donation", foreign_keys=[donation_id])
