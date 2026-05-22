# System Architecture - CareNet

This document details the architectural design, component model, database interactions, and system data flows for the **CareNet NGO Donation & Management System**.

---

## Component Architecture

CareNet is built on a modern decoupled full-stack architecture:

```mermaid
graph TD
    %% Frontend Subsystem
    subgraph Frontend ["Client Tier (React & Tailwind CSS)"]
        A[Donor / Public Landing Page]
        B[Donor Dashboard]
        C[Volunteer Dashboard]
        D[NGO Staff Portal]
        E[Admin Dashboard]
    end

    %% Router/Auth Gateway
    subgraph BackendGateway ["API Gateway (FastAPI)"]
        F[FastAPI Server / CORS Handler]
        G[JWT Auth Middleware]
    end

    %% Backend Modular Services
    subgraph Services ["Application Tier (Modular Domain Services)"]
        H[Authentication Service]
        I[Donation & Transparency Engine]
        J[Volunteer & Event Service]
        K[Inventory Management]
        L[PDF Receipt Engine]
        M[Analytics & Audits]
    end

    %% Database Tier
    subgraph Database ["Data & Storage Tier"]
        N[(PostgreSQL / SQLite Database)]
        O[(Local / Cloud Storage: Receipts PDFs)]
    end

    %% User Interactions
    A & B & C & D & E -->|HTTP REST + JWT| F
    F --> G
    G --> H & I & J & K & L & M
    H & I & J & K & M -->|SQLAlchemy ORM| N
    L -->|Writes Documents| O
```

---

## Architectural Breakdown

### 1. Client Tier (Frontend)
- **Technology Stack**: React, Vite, Tailwind CSS v4, Axios.
- **Routing**: Single Page Application (SPA) structure using path-based states and protected routing conditions based on roles.
- **Roles Managed**:
  - **Donor**: Explores verified NGOs, commits card payments (simulated), views history, prints tax receipts, monitors transparency breakdown.
  - **Volunteer**: Browser registrations for events, logging participation hours.
  - **NGO Staff**: Updates inventories, handles event registrations, allocates donation funds to specific relief categories (food, medicine, etc.).
  - **System Admin**: Verifies or rejects registering NGOs, audits global stats.

### 2. API Gateway & Middleware (FastAPI Backend)
- **FastAPI**: Handles high-performance HTTP operations with auto-generated OpenAPI documentation.
- **Authentication**: JWT token validation in authorization headers. Checks token expiration, signs payloads, and enforces role-based access control (RBAC).

### 3. Application Tier (Modular Domain Services)
The backend is structured around specific feature modules (separation of concerns):
- **`auth`**: Handles login, password hashing (bcrypt), token distribution, and registrations.
- **`admin`**: Handles NGO registration review, status management, and admin oversight.
- **`donations`**: Manages funds intake, tracking categorization, and history logs.
- **`volunteers`**: Oversees volunteer applications, event registrations, and community hour logging.
- **`inventory`**: Manages NGO supplies (reorder thresholds, category tags, stock balance).
- **`reports`**: Tracks audit logs (transparency tracker), mapping intake dollars to outflows (food, transport, education, medicine).
- **`events`**: Controls event details, locations, slots, and banners.
- **`receipts`**: Employs Python ReportLab to draw standard tax invoice PDFs.
- **`analytics`**: Performs aggregations and computes dashboards for all roles.

### 4. Data & Storage Tier
- **Relational DBMS**: SQLite locally for development, configured to use PostgreSQL in staging and production environments.
- **File System Storage**: Generated PDF files are cached in local folders (`backend/receipts_storage/`) with secure hashes for fast retrieval.

---

## Core Data Flows

### A. Donation Intake & Receipting Workflow
```mermaid
sequenceDiagram
    autonumber
    actor Donor
    participant API as FastAPI Backend
    participant DB as SQLite/PostgreSQL
    participant PDF as PDF Generator
    
    Donor->>API: POST /api/donations (Amount, NGO_ID, Category, CardDetails)
    Note over API: Validates auth & simulates payment gateway verification
    API->>DB: INSERT into donations (Status=completed, TransRef)
    DB-->>API: Donation UUID
    API->>PDF: Generate Receipt PDF (Donation details, hash)
    PDF-->>API: Write PDF to receipts_storage/ & return filename
    API->>DB: INSERT into receipts (receipt_number, pdf_path)
    API->>DB: INSERT into transparency_tracker (allocated_to, amount, status)
    API-->>Donor: 201 Created (Donation ID, Receipt URL)
```

### B. Transparency Allocation Workflow
```mermaid
sequenceDiagram
    autonumber
    actor NGO Staff
    participant API as FastAPI Backend
    participant DB as SQLite/PostgreSQL
    
    NGO Staff->>API: GET /api/reports/tracker (Lists unspent allocations)
    API->>DB: Query transparency_tracker where status = allocated
    DB-->>API: List of allocations
    API-->>NGO Staff: JSON payload
    NGO Staff->>API: PUT /api/reports/tracker/{id} (Mark spent, description)
    API->>DB: Update transparency_tracker set status=spent, description=X
    DB-->>API: Confirm Update
    API-->>NGO Staff: 200 OK (Transparency report updated)
```
