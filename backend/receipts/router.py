import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database import get_db
from config import settings
from auth.models import User
from auth.utils import get_current_user
from donations.models import Donation
from receipts.models import Receipt
from receipts.schemas import ReceiptResponse

router = APIRouter(prefix="/receipts", tags=["Receipt System"])

@router.get("/donation/{donation_id}", response_model=ReceiptResponse)
def get_donation_receipt(
    donation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Fetch donation to check access
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    
    if current_user.role != "admin" and donation.donor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to view the receipt for this donation"
        )
    
    receipt = db.query(Receipt).filter(Receipt.donation_id == donation_id).first()
    if not receipt:
        raise HTTPException(
            status_code=404, 
            detail="Receipt not generated yet or failed. Please retry in a few seconds."
        )
    
    return receipt

@router.get("/download/{receipt_id}")
def download_receipt_pdf(
    receipt_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    receipt = db.query(Receipt).filter(Receipt.id == receipt_id).first()
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt record not found")

    donation = db.query(Donation).filter(Donation.id == receipt.donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Associated donation not found")

    # Authorize: donor, admin, or the NGO owner who received the donation
    if current_user.role != "admin" and donation.donor_id != current_user.id:
        # Check NGO owner
        from admin.models import NGO
        ngo = db.query(NGO).filter(NGO.id == donation.ngo_id).first()
        if not ngo or ngo.created_by_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You are not authorized to download this receipt"
            )

    pdf_filepath = os.path.join(settings.RECEIPTS_DIR, receipt.pdf_path)
    
    if not os.path.exists(pdf_filepath):
        # Regenerate on the fly if file went missing
        from receipts.pdf_generator import generate_pdf_receipt
        generate_pdf_receipt(donation.id)
        if not os.path.exists(pdf_filepath):
            raise HTTPException(status_code=404, detail="PDF receipt file could not be found or generated")

    return FileResponse(
        path=pdf_filepath,
        filename=f"{receipt.receipt_number}.pdf",
        media_type="application/pdf"
    )
