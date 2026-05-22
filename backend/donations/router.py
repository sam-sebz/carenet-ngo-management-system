import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status
from sqlalchemy.orm import Session

from database import get_db
from auth.models import User
from auth.utils import get_current_user, require_role
from admin.models import NGO
from donations.models import Donation
from donations.schemas import DonationCreate, DonationResponse
from receipts.pdf_generator import generate_pdf_receipt

router = APIRouter(prefix="/donations", tags=["Donations"])

@router.post("/", response_model=DonationResponse, status_code=status.HTTP_201_CREATED)
def make_donation(
    donation_in: DonationCreate,
    background_tasks: BackgroundTasks,
    current_user: Optional[User] = Depends(get_current_user), # Allow anonymous donations (if auth token is missing, current_user can be None but we can make it optional)
    db: Session = Depends(get_db)
):
    # Check if NGO exists and is verified
    ngo = db.query(NGO).filter(NGO.id == donation_in.ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")
    if ngo.status != "verified":
        raise HTTPException(
            status_code=400,
            detail="Donations can only be made to verified NGOs"
        )

    # Validate category
    allowed_categories = ["food", "education", "transport", "medicine", "general"]
    if donation_in.category not in allowed_categories:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid category. Must be one of: {', '.join(allowed_categories)}"
        )

    # Generate mock transaction reference
    tx_ref = f"TXN-{str(uuid.uuid4())[:8].upper()}-{str(uuid.uuid4())[9:13].upper()}"

    db_donation = Donation(
        donor_id=current_user.id if current_user else None,
        ngo_id=donation_in.ngo_id,
        amount=donation_in.amount,
        currency=donation_in.currency,
        status="completed", # Mocking successful immediate transaction
        payment_method=donation_in.payment_method,
        transaction_reference=tx_ref,
        category=donation_in.category,
        is_recurring=donation_in.is_recurring,
        recurrence_interval=donation_in.recurrence_interval if donation_in.is_recurring else "none"
    )

    db.add(db_donation)
    db.commit()
    db.refresh(db_donation)

    # Trigger PDF Generation as background task
    background_tasks.add_task(generate_pdf_receipt, db_donation.id)

    return db_donation

@router.get("/my", response_model=List[DonationResponse])
def get_my_donations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Donation).filter(Donation.donor_id == current_user.id).all()

@router.get("/ngo/{ngo_id}", response_model=List[DonationResponse])
def get_ngo_donations(
    ngo_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify NGO ownership
    ngo = db.query(NGO).filter(NGO.id == ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")
    
    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view this NGO's donations"
        )
    
    return db.query(Donation).filter(Donation.ngo_id == ngo_id).all()

@router.get("/all", response_model=List[DonationResponse])
def get_all_donations(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    return db.query(Donation).all()

@router.get("/{donation_id}", response_model=DonationResponse)
def get_donation_detail(
    donation_id: str,
    db: Session = Depends(get_db)
):
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    return donation
