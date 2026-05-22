from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from database import get_db
from auth.models import User
from auth.utils import require_role
from admin.models import NGO
from donations.models import Donation
from volunteers.models import VolunteerOpportunity, VolunteerRegistration
from inventory.models import Inventory
from events.models import Event, EventRegistration

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/global")
def get_global_analytics(db: Session = Depends(get_db)):
    """
    Public dashboard analytics: Total metrics across the platform.
    """
    total_donations = db.query(Donation).filter(Donation.status == "completed").all()
    total_amount = sum(d.amount for d in total_donations)
    total_count = len(total_donations)

    active_ngos = db.query(NGO).filter(NGO.status == "verified").count()
    total_volunteers = db.query(User).filter(User.role == "volunteer").count()
    total_events = db.query(Event).filter(Event.status != "cancelled").count()

    # Category breakdown
    categories = ["food", "education", "transport", "medicine", "general"]
    category_breakdown = {cat: 0.0 for cat in categories}
    for d in total_donations:
        cat = d.category
        if cat in category_breakdown:
            category_breakdown[cat] += d.amount
        else:
            category_breakdown[cat] = d.amount

    # Donation trends (last 7 days)
    today = datetime.utcnow().date()
    trends = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())
        
        day_sum = db.query(Donation).filter(
            Donation.status == "completed",
            Donation.created_at >= day_start,
            Donation.created_at <= day_end
        ).all()
        
        trends.append({
            "date": day.strftime("%b %d"),
            "amount": sum(d.amount for d in day_sum)
        })

    return {
        "total_amount_raised": total_amount,
        "total_donations_count": total_count,
        "active_ngos": active_ngos,
        "total_volunteers": total_volunteers,
        "total_events": total_events,
        "category_breakdown": category_breakdown,
        "donation_trends_7_days": trends
    }

@router.get("/ngo/{ngo_id}")
def get_ngo_analytics(
    ngo_id: str,
    current_user: User = Depends(require_role(["ngo_staff", "admin"])),
    db: Session = Depends(get_db)
):
    """
    NGO staff dashboard analytics for a specific NGO.
    """
    ngo = db.query(NGO).filter(NGO.id == ngo_id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")

    if current_user.role != "admin" and ngo.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to view analytics for this NGO"
        )

    # Donations
    donations = db.query(Donation).filter(
        Donation.ngo_id == ngo_id,
        Donation.status == "completed"
    ).all()
    total_amount = sum(d.amount for d in donations)

    # Volunteers
    total_opps = db.query(VolunteerOpportunity).filter(VolunteerOpportunity.ngo_id == ngo_id).all()
    opp_ids = [opp.id for opp in total_opps]
    
    total_vol_regs = db.query(VolunteerRegistration).filter(
        VolunteerRegistration.opportunity_id.in_(opp_ids)
    ).count() if opp_ids else 0

    total_hours_logged = db.query(VolunteerRegistration).filter(
        VolunteerRegistration.opportunity_id.in_(opp_ids),
        VolunteerRegistration.status == "attended"
    ).all()
    total_hours = sum(r.hours_logged for r in total_hours_logged) if total_hours_logged else 0

    # Events
    events_count = db.query(Event).filter(Event.ngo_id == ngo_id).count()

    # Inventory Alerts: Stock level below reorder level
    low_stock = db.query(Inventory).filter(
        Inventory.ngo_id == ngo_id,
        Inventory.quantity <= Inventory.reorder_level
    ).all()
    
    inventory_alerts = [
        {
            "id": item.id,
            "item_name": item.item_name,
            "category": item.category,
            "quantity": item.quantity,
            "unit": item.unit,
            "reorder_level": item.reorder_level
        }
        for item in low_stock
    ]

    # Category breakdown for this NGO
    categories = ["food", "education", "transport", "medicine", "general"]
    category_breakdown = {cat: 0.0 for cat in categories}
    for d in donations:
        cat = d.category
        if cat in category_breakdown:
            category_breakdown[cat] += d.amount

    return {
        "ngo_name": ngo.name,
        "total_funds_received": total_amount,
        "total_volunteer_registrations": total_vol_regs,
        "total_volunteer_hours": total_hours,
        "total_events_hosted": events_count,
        "inventory_alerts": inventory_alerts,
        "category_breakdown": category_breakdown
    }
