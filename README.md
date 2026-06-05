# Swift ATS — Applicant Tracking System

An internal Applicant Tracking System built for **Spritle Software**. Manages the full recruitment lifecycle — job requisitions, candidates, interview rounds, offers, and reporting.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI (Python 3.11+) |
| Database | MongoDB (Motor async driver) |
| Auth | JWT (HS256) + bcrypt |
| Frontend | Vanilla HTML/CSS/JS (single file, no build step) |
| Resume Parsing | PDF.js + Mammoth.js (client-side) + PyMuPDF (server-side) |

---

## Features

- **Role-Based Access Control** — Admin and Recruiter roles with enforced page-level and API-level restrictions
- **Job Requisitions** — Create, assign recruiters, track Open / Closed / Reopened lifecycle with full history
- **Candidate Pipeline** — New → Screening → Interview → Offer → Hired / Rejected with stage history and time-to-hire tracking
- **Resume Upload & Parse** — Upload PDF/DOCX/TXT; extracts name, email, phone, skills, experience, CTC, notice period
- **Interview Management** — Multi-round scheduling with interviewer feedback and 1–5 ratings
- **Kanban Pipeline Board** — Visual pipeline view by candidate stage
- **JD Matching** — Score candidates against a job description
- **Interview Q&A Generator** — Generate role-specific interview questions
- **Naukri Connect** — Import applicants from Naukri CSV export
- **Email Hub** — Send templated emails (interview invite, offer letter, rejection) via SMTP
- **Dashboard & Reports** — Funnel stats, avg time-to-hire, recruiter performance
- **User Management** — Admin creates/toggles/resets recruiter accounts

---

## Getting Started

### Prerequisites
- Python 3.11+
- MongoDB 6+ (local or Atlas)
- A modern browser (Chrome / Edge / Firefox)

### 1. Clone & set up the backend

```bash
git clone <your-repo-url>
cd swift-ats/backend

python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env — set MONGODB_URL, SECRET_KEY, and optionally SMTP credentials
```

### 2. Run the backend

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The first startup auto-creates a default admin account: `admin@swiftats.com` / `admin123`.  
**Change this password immediately after first login** via Settings → My Account.

API docs: http://localhost:8000/docs

### 3. Open the frontend

Open `frontend/index.html` in a browser, or use VS Code Live Server (serves on port 5500).

---

## Docker

```bash
# From the project root
docker-compose up --build
```

Backend available at `http://localhost:8000`. Open `frontend/index.html` in your browser.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGODB_URL` | `mongodb://localhost:27017` | MongoDB connection string |
| `DATABASE_NAME` | `swift_ats` | Database name |
| `SECRET_KEY` | `dev-secret-...` | JWT signing key — **change in production** |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `480` | Token TTL (8 hours) |
| `SMTP_HOST` | _(empty)_ | SMTP server — email is skipped if not set |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_USER` | _(empty)_ | SMTP login email |
| `SMTP_PASS` | _(empty)_ | SMTP password |
| `UPLOAD_DIR` | `uploads` | Directory for resume uploads |
| `FRONTEND_URL` | `http://localhost:5500` | CORS allowed origin |

---

## Project Structure

```
swift-ats/
├── README.md
├── .gitignore
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── main.py            # FastAPI entry point
│       ├── config.py          # Settings (pydantic-settings)
│       ├── database.py        # MongoDB Motor connection
│       ├── middleware/
│       │   └── rbac.py        # JWT + role enforcement
│       ├── models/            # Pydantic request/response models
│       ├── routers/           # Auth, Jobs, Candidates, Interviews, Dashboard, Naukri, Email
│       └── services/          # Auth, Resume parsing, Email sending
└── frontend/
    └── index.html             # Complete single-page app — no build step
```

---

## API Modules

| Module | Prefix | Description |
|--------|--------|-------------|
| Auth | `/api/auth` | Login, user CRUD, profile settings |
| Jobs | `/api/jobs` | Job requisition lifecycle |
| Candidates | `/api/candidates` | Candidate pipeline management |
| Interviews | `/api/interviews` | Round scheduling and feedback |
| Dashboard | `/api/dashboard` | Admin stats and analytics |
| Naukri | `/api/naukri` | Job posts and CSV import |
| Email | `/api/email` | Templated email sending |

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@swiftats.com | admin123 |

> Created automatically on first startup. Change via **Settings → My Account**.

---

Built by **Spritle Software**