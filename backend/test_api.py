import unittest
import os
from fastapi.testclient import TestClient

# Configure testing environment database to be a separate file
os.environ["DATABASE_URL"] = "sqlite:///./test_ngo_donation.db"

from main import app
from database import Base, engine

client = TestClient(app)

class TestNGOSystem(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Force database creation
        Base.metadata.create_all(bind=engine)

    @classmethod
    def tearDownClass(cls):
        # Clean up database file
        Base.metadata.drop_all(bind=engine)
        if os.path.exists("test_ngo_donation.db"):
            try:
                os.remove("test_ngo_donation.db")
            except OSError:
                pass

    def test_01_auth_flow(self):
        # 1. Register donor
        response = client.post("/api/auth/register", json={
            "email": "donor@example.com",
            "password": "securepassword",
            "full_name": "John Donor",
            "role": "donor",
            "phone": "+123456789"
        })
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["email"], "donor@example.com")
        self.assertEqual(response.json()["role"], "donor")

        # 2. Register NGO staff
        response = client.post("/api/auth/register", json={
            "email": "staff@ngo.org",
            "password": "staffpassword",
            "full_name": "Jane Staff",
            "role": "ngo_staff",
            "phone": "+987654321"
        })
        self.assertEqual(response.status_code, 201)

        # 3. Register Admin
        response = client.post("/api/auth/register", json={
            "email": "admin@ngo.org",
            "password": "adminpassword",
            "full_name": "Admin User",
            "role": "admin",
            "phone": "+000000000"
        })
        self.assertEqual(response.status_code, 201)

        # 4. Login donor
        response = client.post("/api/auth/login", json={
            "email": "donor@example.com",
            "password": "securepassword"
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn("access_token", response.json())
        self.donor_token = response.json()["access_token"]

    def test_02_ngo_registration_and_verification(self):
        # Register staff and get token
        login_res = client.post("/api/auth/login", json={
            "email": "staff@ngo.org",
            "password": "staffpassword"
        })
        staff_token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {staff_token}"}

        # 1. Register NGO (status pending)
        ngo_res = client.post("/api/admin/ngos/register", json={
            "name": "Green Earth Initiative",
            "description": "Saving the planet one tree at a time.",
            "address": "123 Green Way",
            "contact_email": "info@greenearth.org",
            "contact_phone": "+11223344",
            "website": "https://greenearth.org",
            "registration_number": "REG-9988-ABC"
        }, headers=headers)
        self.assertEqual(ngo_res.status_code, 201)
        ngo_id = ngo_res.json()["id"]
        self.assertEqual(ngo_res.json()["status"], "pending")

        # 2. Login admin to verify NGO
        admin_login = client.post("/api/auth/login", json={
            "email": "admin@ngo.org",
            "password": "adminpassword"
        })
        admin_token = admin_login.json()["access_token"]
        admin_headers = {"Authorization": f"Bearer {admin_token}"}

        # 3. Verify NGO
        verify_res = client.put(f"/api/admin/ngos/{ngo_id}/verify", json={
            "status": "verified"
        }, headers=admin_headers)
        self.assertEqual(verify_res.status_code, 200)
        self.assertEqual(verify_res.json()["status"], "verified")

        # 4. Check global verified NGOs list
        public_list = client.get("/api/admin/ngos/verified")
        self.assertEqual(public_list.status_code, 200)
        self.assertTrue(len(public_list.json()) >= 1)

    def test_03_donation_and_receipts(self):
        # Find verified NGO
        ngos_res = client.get("/api/admin/ngos/verified")
        ngo_id = ngos_res.json()[0]["id"]

        # Login donor
        login_res = client.post("/api/auth/login", json={
            "email": "donor@example.com",
            "password": "securepassword"
        })
        donor_token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {donor_token}"}

        # 1. Make donation
        donation_res = client.post("/api/donations/", json={
            "ngo_id": ngo_id,
            "amount": 250.0,
            "currency": "USD",
            "payment_method": "card",
            "category": "education"
        }, headers=headers)
        self.assertEqual(donation_res.status_code, 201)
        donation_id = donation_res.json()["id"]

        # 2. Get my donations
        my_res = client.get("/api/donations/my", headers=headers)
        self.assertEqual(my_res.status_code, 200)
        self.assertTrue(len(my_res.json()) >= 1)

        # 3. Query receipt (Wait, generation is background, but for SQLite synchronous is fine)
        receipt_res = client.get(f"/api/receipts/donation/{donation_id}", headers=headers)
        self.assertEqual(receipt_res.status_code, 200)
        self.assertIn("receipt_number", receipt_res.json())

if __name__ == "__main__":
    unittest.main()
