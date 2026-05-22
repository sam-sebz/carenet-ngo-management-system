# API Reference & Database Documentation - CareNet

This document outlines the API endpoints, request/response models, database schemas, and relationships implemented in the **CareNet NGO Donation & Management System**.

---

## Authentication & Authorization

All endpoints except `POST /api/auth/register`, `POST /api/auth/login`, and public listings require JWT authorization.
- **Header Format**: `Authorization: Bearer <JWT_TOKEN>`

---

## API Endpoints Catalog

### 1. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **POST** | `/api/auth/register` | Public | Register a new user | `{ email, password, full_name, role, phone }` |
| **POST** | `/api/auth/login` | Public | Authenticate user & get JWT | `{ email, password }` |
| **GET** | `/api/auth/me` | JWT | Get current user profile | None (Returns User Schema) |

### 2. NGO Management (`/api/admin`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **POST** | `/api/admin/ngos` | Staff/Admin | Create/Register an NGO | `{ name, description, address, contact_email, contact_phone, website, registration_number, logo_url }` |
| **GET** | `/api/admin/ngos` | Public | List verified NGOs | Query: `status` (default="verified") |
| **GET** | `/api/admin/ngos/all` | Admin | List all NGOs (pending/approved) | None (Admin only) |
| **PUT** | `/api/admin/ngos/{id}/status` | Admin | Verify or Reject NGO | `{ status }` ("verified", "rejected") |

### 3. Donations (`/api/donations`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **POST** | `/api/donations` | JWT (Donor) | Submit a simulated card donation | `{ ngo_id, amount, currency, payment_method, category, is_recurring, recurrence_interval }` |
| **GET** | `/api/donations/history` | JWT (Donor) | Fetch personal donation history | None |
| **GET** | `/api/donations/ngo/{ngo_id}` | JWT (Staff) | Fetch list of donations to NGO | None |

### 4. Transparency Audit Tracker (`/api/reports`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **GET** | `/api/reports/tracker/{ngo_id}` | Public | View fund allocations for NGO | None |
| **POST** | `/api/reports/tracker` | JWT (Staff) | Log transparency audit tracking details | `{ donation_id, allocated_to, amount, description }` |
| **PUT** | `/api/reports/tracker/{tracker_id}` | JWT (Staff) | Update spent status of allocations | `{ status, description, receipt_url }` |

### 5. Volunteer Scheduler (`/api/volunteers`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **POST** | `/api/volunteers/opportunities` | JWT (Staff) | Create a volunteering opportunity | `{ ngo_id, title, description, location, date_time, hours_required, slots_available }` |
| **GET** | `/api/volunteers/opportunities` | Public | List all opportunities | None |
| **POST** | `/api/volunteers/register/{opportunity_id}`| JWT (Vol.) | Apply for an opportunity | None |
| **PUT** | `/api/volunteers/registrations/{reg_id}`| JWT (Staff) | Log volunteer hours / mark attendance | `{ status, hours_logged, feedback }` |

### 6. Inventory Tracking (`/api/inventory`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **GET** | `/api/inventory/{ngo_id}` | JWT (Staff) | View inventory items | None |
| **POST** | `/api/inventory` | JWT (Staff) | Add supply inventory record | `{ ngo_id, item_name, category, quantity, unit, reorder_level }` |
| **PUT** | `/api/inventory/{item_id}` | JWT (Staff) | Update inventory level/reorder | `{ quantity, reorder_level }` |

### 7. Event Scheduler (`/api/events`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **POST** | `/api/events` | JWT (Staff) | Create community outreach event | `{ ngo_id, title, description, location, start_time, end_time, banner_url }` |
| **GET** | `/api/events` | Public | List upcoming events | None |
| **POST** | `/api/events/register/{event_id}` | JWT | Register a user to attend event | None |

### 8. Tax Invoices & Receipts (`/api/receipts`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **GET** | `/api/receipts/donation/{donation_id}`| JWT (Donor) | Fetch receipt details for donation | None |
| **GET** | `/api/receipts/download/{receipt_id}`| JWT (Donor) | Download tax exemption PDF receipt | None (Streams binary file) |

### 9. Analytics (`/api/analytics`)

| Method | Endpoint | Auth | Description | Request Body / Parameters |
|:---|:---|:---|:---|:---|
| **GET** | `/api/analytics/donor` | JWT (Donor) | Aggregates user's donor metrics | None |
| **GET** | `/api/analytics/ngo/{ngo_id}` | JWT (Staff) | Aggregates NGO management metrics | None |

---

## Database Schemas & Data Types

The system runs on SQLAlchemy ORM mapping to standard SQL databases (PostgreSQL/SQLite).

### Users Table (`users`)
- `id` (VARCHAR, PK): UUID format.
- `email` (VARCHAR, Unique, Indexed): User email.
- `hashed_password` (VARCHAR): Hashed using Bcrypt.
- `full_name` (VARCHAR): Full name.
- `role` (VARCHAR): `donor`, `volunteer`, `ngo_staff`, or `admin`.
- `phone` (VARCHAR, Nullable): Optional contact.
- `is_active` (BOOLEAN): Status toggle.
- `created_at` (TIMESTAMP): Date registered.

### NGOs Table (`ngos`)
- `id` (VARCHAR, PK): UUID.
- `name` (VARCHAR): NGO title.
- `description` (VARCHAR): About narrative.
- `address` (VARCHAR): Location.
- `contact_email` (VARCHAR): Contact address.
- `contact_phone` (VARCHAR): Contact phone.
- `website` (VARCHAR, Nullable): External links.
- `registration_number` (VARCHAR, Unique, Indexed): Legal entity ID.
- `status` (VARCHAR): `pending`, `verified`, or `rejected`.
- `created_by_id` (VARCHAR, FK): References `users(id)`.
- `created_at` (TIMESTAMP): Creation date.

### Donations Table (`donations`)
- `id` (VARCHAR, PK): UUID.
- `donor_id` (VARCHAR, FK, Nullable): References `users(id)`. Null for anonymous donations.
- `ngo_id` (VARCHAR, FK): References `ngos(id)`.
- `amount` (FLOAT): Donation amount.
- `currency` (VARCHAR): e.g., "USD", "INR".
- `status` (VARCHAR): `pending`, `completed`, `failed`.
- `payment_method` (VARCHAR): e.g., `card`, `bank_transfer`, `paypal`.
- `transaction_reference` (VARCHAR, Unique, Indexed): Mock payment transaction ID.
- `category` (VARCHAR): Fund destination: `food`, `education`, `transport`, `medicine`, or `general`.
- `is_recurring` (BOOLEAN): Auto-recurring toggle.
- `recurrence_interval` (VARCHAR): `monthly`, `yearly`, `none`.
- `created_at` (TIMESTAMP): Creation date.

### Receipts Table (`receipts`)
- `id` (VARCHAR, PK): UUID.
- `donation_id` (VARCHAR, FK, Unique): References `donations(id)`.
- `receipt_number` (VARCHAR, Unique, Indexed): e.g. `REC-YYYYMMDD-XXXX`.
- `pdf_path` (VARCHAR): Relative system path to the cached PDF.
- `sent_email` (BOOLEAN): Email confirmation state.
- `created_at` (TIMESTAMP): Receipt date.

### Transparency Tracker Table (`transparency_tracker`)
- `id` (VARCHAR, PK): UUID.
- `donation_id` (VARCHAR, FK): References `donations(id)`.
- `allocated_to` (VARCHAR): e.g., `food`, `medicine`, `education`, etc.
- `amount` (FLOAT): Target amount allocated.
- `status` (VARCHAR): `allocated` or `spent`.
- `description` (VARCHAR): Use notes.
- `receipt_url` (VARCHAR, Nullable): Physical spend receipt asset link.
- `created_at` (TIMESTAMP): Date logged.
