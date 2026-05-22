import os
import uuid
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

from database import SessionLocal
from config import settings
from donations.models import Donation
from receipts.models import Receipt
from auth.models import User
from admin.models import NGO

def generate_pdf_receipt(donation_id: str):
    db = SessionLocal()
    try:
        donation = db.query(Donation).filter(Donation.id == donation_id).first()
        if not donation:
            return None
        
        # Fetch associated details
        donor_name = "Anonymous Donor"
        if donation.donor_id:
            donor = db.query(User).filter(User.id == donation.donor_id).first()
            if donor:
                donor_name = donor.full_name
        
        ngo = db.query(NGO).filter(NGO.id == donation.ngo_id).first()
        ngo_name = ngo.name if ngo else "Registered NGO"

        # Unique receipt number
        date_str = datetime.now().strftime("%Y%m%d")
        rand_suffix = str(uuid.uuid4())[:6].upper()
        receipt_no = f"REC-{date_str}-{rand_suffix}"

        # PDF file details
        filename = f"receipt_{donation.id}.pdf"
        filepath = os.path.join(settings.RECEIPTS_DIR, filename)

        # Build PDF Document
        doc = SimpleDocTemplate(
            filepath,
            pagesize=letter,
            rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40
        )
        
        styles = getSampleStyleSheet()
        
        # Custom Styles for Premium Look
        title_style = ParagraphStyle(
            'ReceiptTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#0F172A'), # Charcoal / Slate
            spaceAfter=15
        )
        body_style = ParagraphStyle(
            'ReceiptBody',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#334155'), # Cool Grey
            leading=14
        )
        header_right_style = ParagraphStyle(
            'ReceiptHeaderRight',
            parent=styles['Normal'],
            alignment=2, # Right aligned
            fontSize=9,
            textColor=colors.HexColor('#64748B')
        )

        elements = []

        # Header Section
        header_data = [
            [Paragraph(f"<b>{settings.PROJECT_NAME}</b>", body_style), 
             Paragraph(f"Receipt No: <b>{receipt_no}</b><br/>Date: {donation.created_at.strftime('%Y-%m-%d %H:%M:%S')}", header_right_style)]
        ]
        header_table = Table(header_data, colWidths=[260, 260])
        header_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ]))
        elements.append(header_table)
        elements.append(Spacer(1, 15))

        # Title
        elements.append(Paragraph("DONATION RECEIPT", title_style))
        elements.append(Spacer(1, 10))

        # Thank you note
        thank_you_text = (
            f"Dear {donor_name},<br/><br/>"
            f"Thank you for your generous contribution to <b>{ngo_name}</b>. Your support helps us "
            f"drive critical community initiatives and empower target programs in <b>{donation.category.upper()}</b>. "
            f"Below are the verified details of your donation."
        )
        elements.append(Paragraph(thank_you_text, body_style))
        elements.append(Spacer(1, 20))

        # Donation Details Table
        details_data = [
            [Paragraph("<b>Item Description</b>", body_style), Paragraph("<b>Details</b>", body_style)],
            [Paragraph("Transaction ID", body_style), Paragraph(donation.transaction_reference, body_style)],
            [Paragraph("NGO Supported", body_style), Paragraph(ngo_name, body_style)],
            [Paragraph("Category / Cause", body_style), Paragraph(donation.category.capitalize(), body_style)],
            [Paragraph("Payment Method", body_style), Paragraph(donation.payment_method.upper(), body_style)],
            [Paragraph("Recurring Status", body_style), Paragraph(f"Recurring ({donation.recurrence_interval})" if donation.is_recurring else "One-Time", body_style)],
            [Paragraph("<b>Total Amount Paid</b>", body_style), Paragraph(f"<b>{donation.currency} {donation.amount:.2f}</b>", body_style)],
        ]
        
        details_table = Table(details_data, colWidths=[200, 320])
        details_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F8FAFC')),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 8),
            ('TOPPADDING', (0,0), (-1,-1), 8),
            ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
            ('LINEBELOW', (0,0), (-1,0), 1.5, colors.HexColor('#CBD5E1')),
        ]))
        elements.append(details_table)
        elements.append(Spacer(1, 40))

        # Signature / Footer
        footer_style = ParagraphStyle(
            'ReceiptFooter',
            parent=styles['Normal'],
            alignment=1, # Center
            fontSize=9,
            textColor=colors.HexColor('#94A3B8')
        )
        elements.append(Paragraph("This is a system-generated electronic receipt. No physical signature is required.", footer_style))
        elements.append(Paragraph("For inquiries, contact support at billing@ngomanagement.org", footer_style))

        # Build PDF
        doc.build(elements)

        # Check if receipt already exists in DB
        receipt = db.query(Receipt).filter(Receipt.donation_id == donation.id).first()
        if not receipt:
            receipt = Receipt(
                donation_id=donation.id,
                receipt_number=receipt_no,
                pdf_path=filename,
                sent_email=True # Set to true to mock email sent
            )
            db.add(receipt)
            db.commit()
            db.refresh(receipt)
        
        return filepath
    except Exception as e:
        print(f"Error generating PDF receipt: {e}")
        db.rollback()
        return None
    finally:
        db.close()
