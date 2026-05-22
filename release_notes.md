# Release Notes - CareNet v1.0.0 (Initial Production Release)

We are proud to announce the official **v1.0.0 release** of **CareNet**, a complete production-ready NGO Donation & Management platform. 

This release provides a fully functional, container-ready microservices model for charitable foundations, volunteering coordination, real-time allocations tracking, and donor relationship management.

---

## What's New in v1.0.0

### 1. Unified Authentication (RBAC Architecture)
- Full support for 4 core roles: **Donor**, **Volunteer**, **NGO Staff**, and **System Administrator**.
- Secure authentication via **JWT tokens** signed with secure HS256 algorithms.
- Enforced password hashing using standard direct **Bcrypt** configurations for modern compatibility and brute-force resistance.

### 2. Live simulated Donation & Category Allocations
- Direct card payments simulated with immediate confirmation states.
- Categorized donations under: **Food**, **Medicine**, **Education**, **Transport**, or **General Operations**.
- Option for auto-recurring payments (monthly/yearly) with a dedicated interval tracker.

### 3. Dynamic Receipt Generation (PDF Exemption Slips)
- Employs **ReportLab** layout templates to compile and cache tax invoice documents.
- Includes unique auto-incrementing serial numbers and digital transaction references.
- Auto-delivery flag indicates receipt delivery state to users.

### 4. Direct Volunteer Scheduler
- NGO staff can publish volunteering sessions, set dates, specify hours, and limit available slots.
- Volunteers can join events with a single click and review history logs.
- NGO staff can update registration states to `attended` and log hours to calculate volunteer contribution scores.

### 5. Transparency Tracker Audit Log
- Automatically allocates incoming donation streams as unspent items in the ledger.
- Enforces auditing: NGO staff must specify a narrative description and optionally append receipt URLs before marking allocations as `spent`.
- Exposes direct summaries to public visitors to guarantee accountability.

### 6. Inventory Logistics
- Allows tracking of books, food, clothing, and medical supplies.
- Automatically calculates safety stock and flags items falling below user-defined `reorder_level` thresholds.

---

## Infrastructure & Technical Features

- **FastAPI Core**: Highly responsive asynchronous HTTP router with standard exception interceptors and JSON response structures.
- **SQLAlchemy ORM**: Flexible schema management supporting seamless migrations.
- **Unified Env System**: `.env` configs decoupled from source files for easy deployment.
- **Vite & React Frontend**: Optimized production builds using ESLint configuration guidelines and Tailwind CSS v4 stylesheets.
- **Render & Vercel Blueprints**: Bundled with a verified `render.yaml` configuration and `vercel.json` routing rules for immediate deployment.

---

## Verification & Metrics
- **Backend Tests**: Coverage includes user registration/login, NGO authorization, and donation simulation. All tests verify successfully on SQLite and PostgreSQL.
- **Frontend Build**: Zero compilation warnings or bundle-time errors.
