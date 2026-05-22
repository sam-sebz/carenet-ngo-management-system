import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Donation(Base):
    __tablename__ = "donations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    donor_id = Column(String, ForeignKey("users.id"), nullable=True)  # Nullable for anonymous donations
    ngo_id = Column(String, ForeignKey("ngos.id"), nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String, default="USD")
    status = Column(String, default="pending")  # pending, completed, failed
    payment_method = Column(String, nullable=False)  # card, paypal, bank_transfer
    transaction_reference = Column(String, unique=True, index=True, nullable=False)
    category = Column(String, default="general")  # food, education, transport, medicine, general
    is_recurring = Column(Boolean, default=False)
    recurrence_interval = Column(String, default="none")  # monthly, yearly, none
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    donor = relationship("User", foreign_keys=[donor_id])
    ngo = relationship("NGO", foreign_keys=[ngo_id])
