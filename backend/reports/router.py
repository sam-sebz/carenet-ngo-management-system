from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.models import User
from auth.utils import get_current_user, require_role
from admin.models import NGO
from donations.models import Donation
from reports.models import TransparencyTracker
from reports.schemas import TransparencyTrackerCreate, TransparencyTrackerResponse, NGOTransparencySummary

router = APIRouter(prefix="/reports", tags=["Transparency Tracker & Reports"])

@router.post("/tracker", response_model=TransparencyTrackerResponse, status_code=status.HTTP_201_CREATED)
def allocate_funds(
    tracker_in: TransparencyTrackerCreate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    # Fetch the donation
    donation = db.query(Donation).filter(Donation.id == tracker_in.donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    
    # Check if user owns the NGO
    ngo = db.query(NGO).filter(NGO.id == donation.ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")

    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to allocate funds for this NGO"
        )
    
    # Check if allocation exceeds remaining donation amount
    existing_allocations = db.query(TransparencyTracker).filter(
        TransparencyTracker.donation_id == donation.id
    ).all()
    allocated_sum = sum(a.amount for a in existing_allocations)

    if (allocated_sum + tracker_in.amount) > donation.amount:
        remaining = donation.amount - allocated_sum
        raise HTTPException(
            status_code=400,
            detail=f"Allocation amount (${tracker_in.amount}) exceeds remaining unallocated donation amount (${remaining:.2f})"
        )

    # Create Tracker Log
    db_tracker = TransparencyTracker(
        donation_id=tracker_in.donation_id,
        allocated_to=tracker_in.allocated_to,
        amount=tracker_in.amount,
        status=tracker_in.status or "allocated",
        description=tracker_in.description,
        receipt_url=tracker_in.receipt_url
    )
    db.add(db_tracker)
    db.commit()
    db.refresh(db_tracker)
    return db_tracker

@router.get("/tracker/donation/{donation_id}", response_model=List[TransparencyTrackerResponse])
def get_donation_tracking(
    donation_id: str,
    db: Session = Depends(get_db)
):
    """
    Publicly accessible: tracks where the money from a specific donation goes.
    """
    return db.query(TransparencyTracker).filter(
        TransparencyTracker.donation_id == donation_id
    ).all()

@router.get("/tracker/ngo/{ngo_id}", response_model=List[TransparencyTrackerResponse])
def get_ngo_tracking(
    ngo_id: str,
    db: Session = Depends(get_db)
):
    """
    Get all tracking logs for a specific NGO.
    """
    return db.query(TransparencyTracker).join(Donation).filter(
        Donation.ngo_id == ngo_id
    ).all()

@router.get("/summary/ngo/{ngo_id}", response_model=NGOTransparencySummary)
def get_ngo_transparency_summary(
    ngo_id: str,
    db: Session = Depends(get_db)
):
    ngo = db.query(NGO).filter(NGO.id == ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")

    # Sum total completed donations
    donations = db.query(Donation).filter(
        Donation.ngo_id == ngo_id,
        Donation.status == "completed"
    ).all()
    total_received = sum(d.amount for d in donations)

    # Fetch all tracker logs
    trackers = db.query(TransparencyTracker).join(Donation).filter(
        Donation.ngo_id == ngo_id
    ).all()
    
    total_spent = sum(t.amount for t in trackers if t.status == "spent")
    
    spent_by_category = {
        "food": 0.0,
        "education": 0.0,
        "transport": 0.0,
        "medicine": 0.0,
        "general": 0.0
    }
    for tracker in trackers:
        cat = tracker.allocated_to
        if cat in spent_by_category:
            spent_by_category[cat] += tracker.amount
        else:
            spent_by_category[cat] = tracker.amount

    return NGOTransparencySummary(
        ngo_id=ngo_id,
        ngo_name=ngo.name,
        total_received=total_received,
        total_spent=total_spent,
        spent_by_category=spent_by_category
    )
