# Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **FastAPI**, **SQLAlchemy**, **PostgreSQL / file-based SQLite**, and **React + Tailwind CSS**, developed using strict **Test-Driven Development (Red -> Green -> Refactor)**.

## Live Deployment

- **Frontend (Vercel)**: https://event-ticket-booking-kata-plum.vercel.app
- **Backend API (Render)**: https://event-ticket-booking-kata-tju9.onrender.com
- **Swagger API Docs**: https://event-ticket-booking-kata-tju9.onrender.com/docs
- **Health Check**: https://event-ticket-booking-kata-tju9.onrender.com/api/health

---

## Architecture

### Backend (`backend/`)
- **Framework**: FastAPI with Pydantic v2 validation and OpenAPI docs.
- **Persistence**: SQLAlchemy 2.0 ORM (`User`, `Event`, `Booking`) backed by PostgreSQL (via `docker-compose.yml`) or file-based SQLite. In-memory databases (`:memory:`) are explicitly rejected in `app/core/config.py`.
- **Security**: `bcrypt` password hashing and `PyJWT` Bearer token authentication (`get_current_user`, `require_admin`).
- **Layered Structure**:
  - `app/core/`: configuration, database session management, UTC datetime helpers, JWT/password security.
  - `app/models/`: SQLAlchemy ORM models (`User`, `Event`, `Booking`).
  - `app/schemas/`: Pydantic request/response schemas.
  - `app/services/`: domain and application logic (`AuthService`, `EventService`, `BookingService`).
  - `app/routers/`: thin HTTP routers (`auth.py`, `events.py`, `bookings.py`).

### Frontend (`frontend/`)
- **Stack**: React 18, Vite, Tailwind CSS, and `lucide-react`.
- **Structure**:
  - `src/api.js`: centralized `fetch` client and JWT role decoder.
  - `src/hooks/useBookingApp.js`: application state and API action orchestration.
  - `src/components/`: `AuthView`, `Navbar`, `AlertBanner`, `EventFilters`, `EventCard`, `AdminEventPanel`, `MyBookingsView`.
  - `src/constants.js` & `src/utils/format.js`: shared event categories and date formatting.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `POST` | `/api/events` | Admin | Create a new event (unique `event_code`) |
| `GET` | `/api/events` | Authenticated | List all upcoming events |
| `GET` | `/api/events/search` | Authenticated | Search upcoming events by `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price` |
| `PUT` | `/api/events/{event_id}` | Admin | Update event details (unique `event_code`) |
| `DELETE` | `/api/events/{event_id}` | Admin | Delete an event |
| `POST` | `/api/events/{event_id}/book` | Authenticated | Book tickets (`{ "tickets": N }`) |
| `POST` | `/api/events/{event_id}/add-seats` | Admin | Add seats (`{ "seats": N }`) |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| `POST` | `/api/bookings/{booking_id}/cancel` | Owner | Cancel booking before event start and restore seats |

---

## Business Rules

- **Unique Event Code**: No two events may share an `event_code` on creation or update (`409 Conflict`).
- **Ticket Count Validation**: Requested tickets must be a whole integer `>= 1` (booleans, floats, zero, and negative numbers are rejected) and cannot exceed `seats_available`.
- **No Past Event Bookings**: Events whose UTC start time has already passed or started cannot be booked.
- **Booking Record**: Stores `user_id`, `event_id`, `tickets`, `total_price = ticket_price * tickets`, `booked_at` (UTC), and `status` (`confirmed` or `cancelled`).
- **Cancellation Rules**: Only the booking owner can cancel, and only before the event starts. Cancellation marks the booking `cancelled`, restores `tickets` to `seats_available`, and rejects duplicate cancellations (`409 Conflict`).

---

## Local Setup & Run Instructions

### 1. Database (Optional PostgreSQL via Docker)
```bash
docker compose up -d
```
`docker-compose.yml` exposes the Docker PostgreSQL 16 container (`ticket_booking_db`) on host port `5433` (`5433:5432`) so it does not conflict with any local PostgreSQL installation on port `5432`.

Copy `backend/.env.example` to `backend/.env` to connect to Docker PostgreSQL (`postgresql+psycopg://postgres:postgres@localhost:5433/ticket_booking`), or adjust `DATABASE_URL` in `backend/.env` for a local PostgreSQL instance or file-based SQLite (`sqlite:///./ticket_booking.db`).

### 2. Backend (`backend/`)
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
# Optional: seed demo events (upcoming, sold-out, past) and startup admin
python -m app.core.seed
uvicorn app.main:app --reload --port 8000
```
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` (see `backend/.env.example`) to automatically create/promote an admin account on backend startup idempotently.

### 3. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:8000`.

---

## Test Report

### Backend (`pytest -v --tb=short` inside `backend/`)
- **Result**: **39 passed** (0 failed)
- **Breakdown**:
  - `tests/test_booking_service.py`: 11 unit tests covering seat availability, whole-number validation, past-event rejection, pricing calculation, ownership checks, cancellation window, seat restoration, and duplicate cancellation prevention.
  - `tests/test_auth_api.py`: 7 integration tests covering registration, `EmailStr` validation, duplicate email rejection, JWT issuance, invalid login rejection, enforcing `role="user"` on public registration, and idempotent startup admin creation.
  - `tests/test_events_api.py`: 8 integration tests covering admin role enforcement, unique `event_code` on create/update, `409 Conflict` when deleting events with bookings, upcoming event listing (`include_past=true` for admins only), search filters, default past-event exclusion in search, and idempotent demo seeding.
  - `tests/test_bookings_api.py`: 11 integration & concurrency tests covering `StrictInt` ticket counts, atomic ticket booking (preventing concurrent overselling), `My Bookings`, admin-only seat addition + validation, ownership-enforced atomic cancellation (preventing double seat restoration), and late-cancellation rejection.
  - `tests/test_deployment.py`: 2 deployment-readiness tests verifying CORS preflight headers and `email-validator` dependency in `requirements.txt`.
- **Database Isolation**: Integration tests use per-test file-based SQLite databases (`tmp_path / "test_ticket_booking.db"`).

### Frontend (`npm test` & `npm run build` inside `frontend/`)
- **Vitest + React Testing Library (`npm test`)**: **9 passed** (`Test Files 2 passed (2)`, `Tests 9 passed (9)`) covering `buildApiUrl` (`VITE_API_URL`) & `buildEventsListPath` (`include_past`), registration/login, search/filter controls, ticket booking + floating confirmation popup toast with Dismiss, disabled states & UTC badges for sold-out/started events, second-free date formatting + local `datetime-local` conversion, `My Bookings` cancellation, and Admin event/seat controls.
- **Production Build (`npm run build`)**: `vite build` succeeded cleanly (`dist/index.html`, CSS, and JS bundles generated).

---

## CI/CD & Cloud Deployment

- **GitHub Actions CI**: [.github/workflows/ci.yml](.github/workflows/ci.yml) runs backend `pytest -v --tb=short` and frontend `npm test && npm run build` on every push and pull request to `main`.
- **Backend (Render)**: [render.yaml](render.yaml) configures the FastAPI web service (`rootDir: backend`, `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, health check `/api/health`) with `DATABASE_URL`, `JWT_SECRET_KEY`, `CORS_ORIGINS`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- **Frontend (Vercel / Netlify)**: [frontend/vercel.json](frontend/vercel.json) provides SPA fallback routing; set `VITE_API_URL` (see `frontend/.env.example`) to your deployed backend URL.

---

## Screenshots

### Login & Registration
![Auth Screen](docs/screenshots/auth.png)

### Upcoming Events & Search Filters
![Events Dashboard](docs/screenshots/events-dashboard.png)

### Ticket Booking Flow
![Book Tickets](docs/screenshots/book-tickets.png)

### My Bookings & Cancellation
![My Bookings](docs/screenshots/my-bookings.png)

### Admin Event Management
![Admin Panel](docs/screenshots/admin-panel.png)

---

## My AI Usage

### Tools Used
- **Antigravity** (agentic coding environment) powered by **Gemini**

### How AI Was Used
- **Strict TDD Cycles**: Used Antigravity and Gemini to write failing tests first (**Red**), implement only the minimal code required to pass them (**Green**), and then refactor into cohesive services, hooks, and components (**Refactor**).
- **Backend & Frontend Implementation**: Assisted with structuring FastAPI routers, SQLAlchemy models, Pydantic schemas, `BookingService` domain rules, React components, Tailwind styling, Vitest test suites, and Playwright screenshot verification.
- **Git Discipline**: Every AI-assisted commit includes a `Co-authored-by: Antigravity <antigravity@users.noreply.github.com>` trailer, and raw unedited session transcripts are preserved in `prompts/`.

### Reflection on Impact and Limitations
- **Impact**: Following Red-Green-Refactor with an AI assistant kept each commit small, verifiable, and focused, while speeding up test-case enumeration (such as `bool` vs `int` edge cases in Python, UTC naive/aware normalization for SQLite vs PostgreSQL, and React Testing Library queries).
- **Limitations & Oversight**: AI-generated tests and implementations still required active verification—such as ensuring search excluded past events by default, aligning IDE Python interpreter settings, and confirming every Red test failed for the right reason before writing production code.
