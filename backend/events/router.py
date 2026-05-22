from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.models import User
from auth.utils import get_current_user, require_role
from admin.models import NGO
from events.models import Event, EventRegistration
from events.schemas import (
    EventCreate,
    EventUpdate,
    EventResponse,
    EventRegistrationCreate,
    EventRegistrationResponse
)

router = APIRouter(prefix="/events", tags=["Event Management"])

@router.post("/", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    event_in: EventCreate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    ngo = db.query(NGO).filter(NGO.id == event_in.ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")

    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to create events for this NGO"
        )

    db_event = Event(
        ngo_id=event_in.ngo_id,
        title=event_in.title,
        description=event_in.description,
        location=event_in.location,
        start_time=event_in.start_time,
        end_time=event_in.end_time,
        banner_url=event_in.banner_url
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

@router.get("/", response_model=List[EventResponse])
def get_all_events(db: Session = Depends(get_db)):
    return db.query(Event).all()

@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: str, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@router.post("/register", response_model=EventRegistrationResponse, status_code=status.HTTP_201_CREATED)
def register_for_event(
    reg_in: EventRegistrationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    event = db.query(Event).filter(Event.id == reg_in.event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Check duplicate
    existing = db.query(EventRegistration).filter(
        EventRegistration.user_id == current_user.id,
        EventRegistration.event_id == reg_in.event_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="You are already registered for this event")

    db_reg = EventRegistration(
        user_id=current_user.id,
        event_id=reg_in.event_id,
        attended=False
    )
    db.add(db_reg)
    db.commit()
    db.refresh(db_reg)
    return db_reg

@router.get("/my-registrations", response_model=List[EventRegistrationResponse])
def get_my_registrations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(EventRegistration).filter(
        EventRegistration.user_id == current_user.id
    ).all()

@router.get("/ngo-registrations/{ngo_id}", response_model=List[EventRegistrationResponse])
def get_ngo_registrations(
    ngo_id: str,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    ngo = db.query(NGO).filter(NGO.id == ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")

    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to view registrations for this NGO"
        )

    return db.query(EventRegistration).join(Event).filter(
        Event.ngo_id == ngo_id
    ).all()

@router.put("/registrations/{registration_id}/attendance", response_model=EventRegistrationResponse)
def toggle_attendance(
    registration_id: str,
    attended: bool,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    reg = db.query(EventRegistration).filter(EventRegistration.id == registration_id).first()
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")

    event = db.query(Event).filter(Event.id == reg.event_id).first()
    ngo = db.query(NGO).filter(NGO.id == event.ngo_id).first()

    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to mark attendance for this event"
        )

    reg.attended = attended
    db.commit()
    db.refresh(reg)
    return reg
