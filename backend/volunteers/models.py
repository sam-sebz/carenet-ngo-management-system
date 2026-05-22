import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class VolunteerOpportunity(Base):
    __tablename__ = "volunteer_opportunities"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    ngo_id = Column(String, ForeignKey("ngos.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    location = Column(String, nullable=False)
    date_time = Column(DateTime, nullable=False)
    hours_required = Column(Integer, default=0)
    slots_available = Column(Integer, default=10)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    ngo = relationship("NGO", foreign_keys=[ngo_id])
    registrations = relationship("VolunteerRegistration", back_populates="opportunity", cascade="all, delete-orphan")

class VolunteerRegistration(Base):
    __tablename__ = "volunteer_registrations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    opportunity_id = Column(String, ForeignKey("volunteer_opportunities.id"), nullable=False)
    status = Column(String, default="registered")  # registered, attended, cancelled
    hours_logged = Column(Integer, default=0)
    feedback = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", foreign_keys=[user_id])
    opportunity = relationship("VolunteerOpportunity", back_populates="registrations")
