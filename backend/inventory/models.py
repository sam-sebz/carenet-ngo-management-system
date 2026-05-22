import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    ngo_id = Column(String, ForeignKey("ngos.id"), nullable=False)
    item_name = Column(String, nullable=False)
    category = Column(String, nullable=False)  # food, books, clothes, medical_supplies, other
    quantity = Column(Float, default=0.0)
    unit = Column(String, nullable=False)  # kg, pieces, boxes, liters
    reorder_level = Column(Float, default=10.0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    ngo = relationship("NGO", foreign_keys=[ngo_id])
