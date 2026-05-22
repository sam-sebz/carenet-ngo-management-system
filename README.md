# CareNet: NGO Donation & Management System

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Vercel Deployment](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)]()
[![Render Deployment](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)]()

CareNet is a production-ready, full-stack web application designed to empower Non-Governmental Organizations (NGOs) by digitalizing donations, volunteer tracking, receipt invoicing, event scheduling, and transparency reports. 

---

## 📖 Table of Contents
1. [Project Overview](#-project-overview)
2. [Problem Solved & Importance](#-problem-solved--importance)
3. [Key Features](#-key-features)
4. [System Architecture](#-system-architecture)
5. [Folder Structure](#-folder-structure)
6. [Database Schema](#-database-schema)
7. [API Documentation](#-api-documentation)
8. [Setup & Installation](#-setup--installation)
9. [Environment Variables](#-environment-variables)
10. [Deployment Strategy](#-deployment-strategy)
11. [Screenshots & Demo](#-screenshots--demo)
12. [Future Scope](#-future-scope)
13. [Resume Points for Software Engineers](#-resume-points-for-software-engineers)
14. [GitHub Push Commands](#-github-push-commands)

---

## 🌟 Project Overview
Charitable foundations face significant barriers: donor skepticism, manual record-keeping, volunteering churn, and poor stock visibility. CareNet addresses these challenges with a unified role-based interface where donors, volunteers, NGO staff, and system administrators can interact transparently and securely.

### Tech Stack:
- **Frontend**: React (Vite), Tailwind CSS v4, Axios
- **Backend**: FastAPI (Python), SQLAlchemy ORM, JWT Bearer Token Security
- **Database**: PostgreSQL (Production ready, SQLite for local development)
- **Document Rendering**: ReportLab PDF Invoicing Engine
- **Deployment Blueprints**: Render & Vercel configurations included

---

## 🎯 Problem Solved & Importance
- **The Transparency Deficit**: Many donors stop contributing because they are unsure how their money is utilized. CareNet features a **Transparency Tracker** that enforces auditing: NGO staff allocate received funds to specific operations (e.g. food, medicine) and mark them as `spent` only after submitting explanations and receipts.
- **Volunteer Tracking Overhead**: Coordinating schedules and logging hours manually is error-prone. CareNet digitalizes volunteer sign-ups and enables NGO staff to track and approve hours, automating calculations.
- **Tax Deductions & Receipts**: Automating receipt creation reduces administrative costs. CareNet generates secure tax-compliant PDF invoices on-the-fly when a transaction is completed.

---

## 🛠️ Key Features
- **Multi-Role RBAC**: Segmented client screens for Donors, Volunteers, NGO Staff, and Administrators.
- **Secure Authentication**: Modern direct Bcrypt password hashing with expiration-based JWT authorization tokens.
- **Interactive Donations**: One-click donation cards, recurring payment intervals, and anonymous support toggles.
- **Transparency Ledger**: Public audit trails showing allocation states (`allocated` vs. `spent`).
- **PDF Receipt System**: Automatic PDF tax invoice rendering with secure file caching.
- **Outreach Event Coordinator**: Staff create outreach operations; volunteers register and check slot availability in real time.
- **Supply Inventory Tracker**: Tracks material resources (e.g., medical kits, food packages) with custom reorder levels to prevent stockouts.
- **Admin Verification**: Built-in verification queue to approve or reject new NGOs.

---

## 🏗️ System Architecture
The application follows a decoupled client-server pattern. The client communicates with the server via REST APIs with JWT headers.

See the complete architectural description and data-flow diagrams in [architecture.md](architecture.md).

---

## 📂 Folder Structure
The repository is organized into distinct directories for clean separation of backend logic and frontend interactive pages:

```
carenet-ngo-management/
├── backend/
│   ├── admin/                # NGO verification and admin controls
│   ├── analytics/            # Donor & NGO metric computations
│   ├── auth/                 # JWT security, router, schemas, & models
│   ├── donations/            # Fund processing and recurring donations
│   ├── events/               # Event setup and registration logic
│   ├── inventory/            # NGO supplies tracking
│   ├── receipts/             # PDF ReportLab compilation engine
│   ├── receipts_storage/     # Local storage for compiled tax receipts
│   ├── reports/              # Transparency ledger / audit logs
│   ├── volunteers/           # Opportunity logs and volunteer scoring
│   ├── config.py             # App configurations
│   ├── database.py           # DB connection engine and session pool
│   ├── main.py               # FastAPI entry point & API Router inclusion
│   ├── requirements.txt      # Python package list
│   └── test_api.py           # Full integration API testing suite
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared UI components
│   │   ├── Pages/            # Home, Auth, DonorDashboard, VolunteerDashboard, etc.
│   │   ├── App.jsx           # Main routing configuration
│   │   └── index.css         # Custom CSS & Tailwind themes
│   ├── vercel.json           # Vercel configuration for SPA fallback routing
│   ├── package.json          # Node dependency definitions
│   └── vite.config.js        # Vite bundling directives
├── .env.example              # Environment variables template
├── .gitignore                # Global ignore rules (ignores node_modules, venv, databases)
├── CONTRIBUTING.md           # Contribution guidelines
├── LICENSE                   # Open-source MIT License
├── README.md                 # Project README
└── render.yaml               # Render infrastructure blueprint
```

---

## 🗄️ Database Schema
The database uses a relational schema designed to enforce data integrity via foreign keys:
- **`users`**: Manages credentials and roles.
- **`ngos`**: Registers NGO details and verification states.
- **`donations`**: Stores transaction parameters and references.
- **`receipts`**: Unique receipts linked to donations.
- **`transparency_tracker`**: Maps donations to allocation category and spent description.
- **`volunteer_opportunities` & `volunteer_registrations`**: Schedules volunteer slots.
- **`events` & `event_registrations`**: Tracks attendance.
- **`inventory`**: Manages supply levels.

For database field types, references, and endpoints parameters, refer to [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

---

## 📡 API Documentation
CareNet exposes modular API endpoints. A partial list of core endpoints includes:
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **NGO**: `POST /api/admin/ngos`, `GET /api/admin/ngos`, `PUT /api/admin/ngos/{id}/status`
- **Donation & Receipts**: `POST /api/donations`, `GET /api/donations/history`, `GET /api/receipts/download/{receipt_id}`
- **Transparency Tracker**: `GET /api/reports/tracker/{ngo_id}`, `PUT /api/reports/tracker/{tracker_id}`

For the full catalog of request payloads and response structures, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

---

## 🚀 Setup & Installation

### Prerequisites:
- Python 3.10+
- Node.js 18+
- SQLite (Local development default) or PostgreSQL (Production)

### 1. Setup Backend:
```bash
# Navigate to the backend folder
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt

# Run backend API server (creates SQLite tables automatically)
uvicorn main:app --reload
```
The API documentation will be available at `http://127.0.0.1:8000/docs`.

### 2. Setup Frontend:
```bash
# Navigate to the frontend folder
cd ../frontend

# Install dependencies
npm install

# Run the React Vite server
npm run dev
```
The application will launch at `http://localhost:5173`.

---

## 🔑 Environment Variables
CareNet uses `.env` files to configure secrets and configurations.
Rename the root [.env.example](.env.example) to `.env` and fill in the values:
```bash
cp .env.example .env
```
Refer to the [.env.example](.env.example) file for detailed configurations.

---

## 🌐 Deployment Strategy

### Backend (Render):
1. Connect your repository to Render.
2. Create a new **Web Service** with environment `Python`.
3. Set the build command to `pip install -r backend/requirements.txt`.
4. Set the start command to `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`.
5. Set environment variables using the `render.yaml` configuration.

### Frontend (Vercel):
1. Connect your repository to Vercel.
2. Select the `frontend` folder as the root directory.
3. Keep the default Vite build commands.
4. Vercel will automatically read [vercel.json](frontend/vercel.json) to configure SPA client-side routing.

---

## 📸 Screenshots & Demo

Below are representations of key application pages:

#### 1. Donor Dashboard
*Placeholder: Visual overview of donation history, tax receipts download links, and transparency logs.*
![Donor Dashboard](https://raw.githubusercontent.com/username/repo-name/main/screenshots/donor_dashboard.png)

#### 2. NGO Management Portal
*Placeholder: Supply inventory tracking status (reorder alerts) and volunteer hours logs.*
![NGO Portal](https://raw.githubusercontent.com/username/repo-name/main/screenshots/ngo_portal.png)

---

## 🔮 Future Scope
- **Payment Gateway Integration**: Replace the simulated payment system with Stripe or Razorpay.
- **Email Receipts**: Configure automated SMTP emails with PDF receipts attached using SendGrid or AWS SES.
- **Geographic Search**: Find volunteering opportunities within a specified radius using GeoJSON queries.
- **Excel Report Exports**: Support exporting donation ledgers to Excel for NGO bookkeeping.

---

## 💼 Resume Points for Software Engineers

Here is how you can describe your work on this project in your resume:

- **Full-Stack Project Development**: Designed and implemented a role-based NGO management system utilizing **FastAPI** (Python), **React**, and **SQLAlchemy ORM** to handle volunteer logs, inventory supplies, and audit tracking.
- **API Performance & Document Compilation**: Engineered an on-the-fly PDF invoicing system using the Python **ReportLab** library, enabling immediate processing of tax-exemption receipts and caching documents securely in the local file system.
- **Role-Based Access Control (RBAC) & Security**: Enforced role-based access boundaries across 4 distinct user profiles using expiration-based **JWT bearer tokens** and modern direct **Bcrypt** password encryption.
- **Transparency Logging**: Created a self-auditing transparency ledger that ties user donations to specific NGO expenditures, improving system trust and accountability.

---

## 💻 GitHub Push Commands

To initialize Git and push this repository to your GitHub account:

```bash
# Initialize local git repository
git init

# Add all files to staging
git add .

# Create the first initial commit
git commit -m "feat: initial commit of carenet full-stack codebase"

# Create a main branch
git branch -M main

# Add your GitHub remote origin
# (Replace with your actual GitHub repository URL)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push your code to GitHub
git push -u origin main
```
