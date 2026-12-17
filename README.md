# PassDrive UK — Driving School Management System

**PassDrive UK** is an online driving school management platform built with **Python + Django + Django REST Framework** and a **React + Vite + Tailwind CSS** monorepo (`#0E4D47` British Racing Green & `#8C6A1F` Gold).

## Live Deployed Portals
- **Public Website**: https://kirtan061.github.io/passdrive/
- **Pupil Portal**: https://kirtan061.github.io/passdrive/pupil/
- **ADI & Staff Portal**: https://kirtan061.github.io/passdrive/staff/
- **Operations Admin Console**: https://kirtan061.github.io/passdrive/admin/

## Architecture Overview

### Backend (`backend/` — Python 3 + Django + DRF + SimpleJWT)
- **`authentication`**: Custom `User` model mapped to `core_users` table, student registration (`POST /api/v1/auth/register/`), JWT login (`POST /api/v1/auth/token/`), and user profile (`GET /api/v1/auth/me/`).
- **`pupils`**: `PupilProfile` and in-app `Notification` feed (`GET /api/v1/pupils/me/`, `GET /api/v1/notifications/`).
- **`instructors`**: `InstructorProfile` with DVSA ADI Grade A/B badges, transmission support, hourly rates, and postcode coverage (`GET/POST /api/v1/instructors/`).
- **`bookings`**: `LessonPackage`, UK `CoverageZone` postcode matcher, and public `AssessmentEnquiry` intake (`GET /api/v1/public/packages/`, `GET /api/v1/public/postcode-check/`, `POST /api/v1/public/enquiries/`).
- **`progress`**: `LessonBooking` schedules, DVSA `SkillEvaluation` (`1–5`), `MockTestRecord` (minors/serious/dangerous faults), and **AI Practical Test Readiness Prediction** (`GET /api/v1/progress/readiness/`).
- **`billing`**: `PaymentRecord` invoices & payment settlement (`GET/POST /api/v1/billing/payments/`, `POST /api/v1/billing/payments/<id>/pay/`, `GET /api/v1/admin/overview/`).
- **Database**: Configured for **SQLite** zero-config local development & testing (`db.sqlite3`) and **PostgreSQL 16** via environment variables (`DB_ENGINE=postgresql`, `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).

### Web Monorepo (`web/`)
- `web/shared-ui`: Shared Tailwind design preset (`#0E4D47` / `#8C6A1F`), `Header`, `Footer`, `Button`, and JWT `createApiClient`.
- `web/public-website` (`http://localhost:5173`): Hero canvas tuition reel, trust metrics (`92% Pass Rate`, `DVSA Grade A/B`), postcode quick-check, featured packages (`GET /api/v1/public/packages/`), and sticky WhatsApp + call dialer (`020 3371 7755`).
- `web/user-panel` (`http://localhost:5174`): Pupil portal for registration/login, AI practical test readiness gauge, lesson booking, DVSA skill progress, mock tests, payments, and notifications.
- `web/web-admin` (`http://localhost:5175`): Academy operations console with KPIs, ADI instructor onboarding, package toggles, and billing ledger.
- `web/staff-panel` (`http://localhost:5176`): ADI instructor portal for daily lesson diary, scoring pupil skills (`1–5`), recording 40-min mock driving tests, and triaging public enquiries.

## Quick Start

### 1. Backend
```bash
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_passdrive_demo
.\.venv\Scripts\python.exe manage.py test
.\.venv\Scripts\python.exe manage.py runserver 8000
```

Demo Accounts (password: `PassDrive2026!`):
- **Pupil**: `amelia_pupil`
- **DVSA Grade A Instructor**: `sarah_adi`
- **Operations Admin**: `admin_passdrive`

### 2. Frontend Workspaces
```bash
cd web
npm run dev:public   # http://localhost:5173
npm run dev:user     # http://localhost:5174
npm run dev:admin    # http://localhost:5175
npm run dev:staff    # http://localhost:5176
npm run build:all
```
