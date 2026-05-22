import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "NGO Donation & Management System"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-for-ngo-donation-management-system-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./ngo_donation.db")

    # Storage for receipts
    RECEIPTS_DIR: str = os.path.join(os.path.dirname(os.path.abspath(__file__)), "receipts_storage")

    # Mail Mock/Settings
    MAIL_SENDER: str = os.getenv("MAIL_SENDER", "noreply@ngomanagement.org")

settings = Settings()

# Ensure directories exist
os.makedirs(settings.RECEIPTS_DIR, exist_ok=True)
