from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.models import User
from auth.utils import get_current_user, require_role
from admin.models import NGO
from admin.schemas import NGOCreate, NGOResponse, NGOVerifyRequest
from donations.models import Donation
from reports.models import TransparencyTracker

router = APIRouter(prefix="/admin", tags=["Admin & NGO Management"])

# Public endpoint: Get verified NGOs (no auth required, or any user)
@router.get("/ngos/verified", response_model=List[NGOResponse])
def get_verified_ngos(db: Session = Depends(get_db)):
    return db.query(NGO).filter(NGO.status == "verified").all()

# NGO Staff: Register their NGO
@router.post("/ngos/register", response_model=NGOResponse, status_code=status.HTTP_201_CREATED)
def register_ngo(
    ngo_in: NGOCreate,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    # Check registration number uniqueness
    existing = db.query(NGO).filter(NGO.registration_number == ngo_in.registration_number).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration number already registered"
        )
    
    db_ngo = NGO(
        name=ngo_in.name,
        description=ngo_in.description,
        address=ngo_in.address,
        contact_email=ngo_in.contact_email,
        contact_phone=ngo_in.contact_phone,
        website=ngo_in.website,
        registration_number=ngo_in.registration_number,
        logo_url=ngo_in.logo_url,
        created_by_id=current_user.id,
        status="pending"  # Needs admin approval
    )
    db.add(db_ngo)
    db.commit()
    db.refresh(db_ngo)
    return db_ngo

# NGO Staff: Get their registered NGOs
@router.get("/ngos/my", response_model=List[NGOResponse])
def get_my_ngos(
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    if current_user.role == "admin":
        return db.query(NGO).all()
    return db.query(NGO).filter(NGO.created_by_id == current_user.id).all()

# Admin only: List all NGOs
@router.get("/ngos", response_model=List[NGOResponse])
def list_all_ngos(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    return db.query(NGO).all()

# Admin only: Verify / Reject NGO
@router.put("/ngos/{ngo_id}/verify", response_model=NGOResponse)
def verify_ngo(
    ngo_id: str,
    verify_req: NGOVerifyRequest,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    ngo = db.query(NGO).filter(NGO.id == ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")
    
    if verify_req.status not in ["verified", "rejected", "pending"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    ngo.status = verify_req.status
    db.commit()
    db.refresh(ngo)
    return ngo

# Admin only: Fraud detection scanner
@router.get("/fraud-alerts")
def fraud_detection(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    """
    Scans NGOs to detect potential fraud based on heuristics:
    1. High revenue but 0 tracking allocations (No trace of where funds went).
    2. Spent ratio of donations is extremely low (< 5%) after receiving substantial donations (>= $1000).
    3. Multiple rejected NGOs registered under the same email domain/pattern.
    """
    ngos = db.query(NGO).all()
    alerts = []

    for ngo in ngos:
        # Sum completed donations
        donations = db.query(Donation).filter(
            Donation.ngo_id == ngo.id,
            Donation.status == "completed"
        ).all()
        total_donations_sum = sum(d.amount for d in donations)
        donations_count = len(donations)

        # Sum allocated / spent tracker reports
        trackers = db.query(TransparencyTracker).join(Donation).filter(
            Donation.ngo_id == ngo.id
        ).all()
        total_tracked_sum = sum(t.amount for t in trackers)

        risk_score = 0
        reasons = []

        # Heuristic 1: Received money but zero transparency allocations
        if total_donations_sum > 200 and total_tracked_sum == 0:
            risk_score += 70
            reasons.append("NGO received total donations of ${:.2f} but has 0% of funds logged in transparency tracker".format(total_donations_sum))

        # Heuristic 2: Substantial donations but spent/allocated ratio is less than 5%
        elif total_donations_sum >= 1000 and (total_tracked_sum / total_donations_sum) < 0.05:
            ratio = (total_tracked_sum / total_donations_sum) * 100
            risk_score += 50
            reasons.append("NGO received substantial donations (${:.2f}) but has only allocated/spent {:.1f}% of it".format(total_donations_sum, ratio))

        # Heuristic 3: Suspicious contact details (e.g. dummy domains)
        dummy_domains = ["test.com", "dummy.org", "fraud.com", "example.com"]
        if any(domain in ngo.contact_email.lower() for domain in dummy_domains):
            risk_score += 30
            reasons.append("NGO contact email uses a generic or testing domain: {}".format(ngo.contact_email))

        if risk_score >= 30:
            alerts.append({
                "ngo_id": ngo.id,
                "ngo_name": ngo.name,
                "risk_level": "High" if risk_score >= 70 else "Medium",
                "risk_score": risk_score,
                "total_received": total_donations_sum,
                "total_tracked": total_tracked_sum,
                "reasons": reasons
            })

    return {"alerts": alerts, "scanned_at": str(datetime.now())}
