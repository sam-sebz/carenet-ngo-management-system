from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.models import User
from auth.utils import get_current_user, require_role
from admin.models import NGO
from volunteers.models import VolunteerOpportunity, VolunteerRegistration
from volunteers.schemas import (
    VolunteerOpportunityCreate,
    VolunteerOpportunityResponse,
    VolunteerRegistrationCreate,
    VolunteerRegistrationUpdate,
    VolunteerRegistrationResponse
)

router = APIRouter(prefix="/volunteers", tags=["Volunteer Management"])

@router.post("/opportunities", response_model=VolunteerOpportunityResponse, status_code=status.HTTP_201_CREATED)
def create_opportunity(
    opportunity_in: VolunteerOpportunityCreate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    ngo = db.query(NGO).filter(NGO.id == opportunity_in.ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")
    
    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to create opportunities for this NGO"
        )

    db_opp = VolunteerOpportunity(
        ngo_id=opportunity_in.ngo_id,
        title=opportunity_in.title,
        description=opportunity_in.description,
        location=opportunity_in.location,
        date_time=opportunity_in.date_time,
        hours_required=opportunity_in.hours_required,
        slots_available=opportunity_in.slots_available
    )
    db.add(db_opp)
    db.commit()
    db.refresh(db_opp)
    return db_opp

@router.get("/opportunities", response_model=List[VolunteerOpportunityResponse])
def get_all_opportunities(db: Session = Depends(get_db)):
    return db.query(VolunteerOpportunity).all()

@router.get("/opportunities/{opportunity_id}", response_model=VolunteerOpportunityResponse)
def get_opportunity(opportunity_id: str, db: Session = Depends(get_db)):
    opp = db.query(VolunteerOpportunity).filter(VolunteerOpportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Volunteer opportunity not found")
    return opp

@router.post("/register", response_model=VolunteerRegistrationResponse, status_code=status.HTTP_201_CREATED)
def register_for_opportunity(
    reg_in: VolunteerRegistrationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify opportunity exists and has slots
    opp = db.query(VolunteerOpportunity).filter(VolunteerOpportunity.id == reg_in.opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    
    if opp.slots_available <= 0:
        raise HTTPException(status_code=400, detail="No slots available for this opportunity")

    # Check for existing registration
    existing = db.query(VolunteerRegistration).filter(
        VolunteerRegistration.user_id == current_user.id,
        VolunteerRegistration.opportunity_id == reg_in.opportunity_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="You are already registered for this opportunity")

    # Register
    db_reg = VolunteerRegistration(
        user_id=current_user.id,
        opportunity_id=reg_in.opportunity_id,
        status="registered"
    )
    # Decrement slot count
    opp.slots_available -= 1

    db.add(db_reg)
    db.commit()
    db.refresh(db_reg)
    return db_reg

@router.get("/my-registrations", response_model=List[VolunteerRegistrationResponse])
def get_my_registrations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(VolunteerRegistration).filter(
        VolunteerRegistration.user_id == current_user.id
    ).all()

@router.get("/ngo-registrations/{ngo_id}", response_model=List[VolunteerRegistrationResponse])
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
    
    return db.query(VolunteerRegistration).join(VolunteerOpportunity).filter(
        VolunteerOpportunity.ngo_id == ngo_id
    ).all()

@router.put("/registrations/{registration_id}", response_model=VolunteerRegistrationResponse)
def update_registration(
    registration_id: str,
    update_in: VolunteerRegistrationUpdate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    reg = db.query(VolunteerRegistration).filter(VolunteerRegistration.id == registration_id).first()
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")

    opp = db.query(VolunteerOpportunity).filter(VolunteerOpportunity.id == reg.opportunity_id).first()
    ngo = db.query(NGO).filter(NGO.id == opp.ngo_id).first()

    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to edit this registration"
        )

    # If status is changing from registered to cancelled, return slot
    if reg.status == "registered" and update_in.status == "cancelled":
        opp.slots_available += 1
    # If status is changing from cancelled to registered, deduct slot
    elif reg.status == "cancelled" and update_in.status == "registered":
        if opp.slots_available <= 0:
            raise HTTPException(status_code=400, detail="No slots available to register this user")
        opp.slots_available -= 1

    reg.status = update_in.status
    reg.hours_logged = update_in.hours_logged
    if update_in.feedback:
        reg.feedback = update_in.feedback

    db.commit()
    db.refresh(reg)
    return reg
