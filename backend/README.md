# HelpDesk Pro

Multi-tenant support ticketing API built with Python, FastAPI, PostgreSQL, SQLAlchemy, Alembic, Redis, pytest, and Docker.

## Included in this starter
- FastAPI application with health endpoint and OpenAPI docs
- SQLAlchemy 2.x models for tenants, users, tickets, comments, and audit events
- JWT login and password hashing
- Tenant-scoped ticket access and basic role checks
- Ticket creation/listing/status updates and comments
- PostgreSQL + Redis via Docker Compose
- pytest starter tests

> This is an interview-ready foundation, not a fully hardened production deployment. Before production, add migrations, refresh-token strategy, email verification/password reset, stronger rate limiting, structured logging, secrets management, and security review.

## Run locally (Windows PowerShell)
1. Install Docker Desktop and start it.
2. Copy `.env.example` to `.env`.
3. Start dependencies and API:
   ```powershell
   docker compose up --build
   ```
4. Open API docs at http://localhost:8000/docs and health at http://localhost:8000/health.

## Run tests locally
```powershell
python -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
pytest
```

SQLite is used by the tests; the app defaults to PostgreSQL from `.env`.

## Initial API flow
1. `POST /api/v1/auth/register` creates a tenant and its first admin user.
2. `POST /api/v1/auth/login` returns a JWT.
3. Add `Authorization: Bearer <token>` in Swagger's Authorize control.
4. `POST /api/v1/tickets` creates a tenant-scoped ticket.
5. `GET /api/v1/tickets` lists tickets for the authenticated user's tenant.
6. `POST /api/v1/tickets/{ticket_id}/comments` adds a comment.
7. `PATCH /api/v1/tickets/{ticket_id}/status` updates status and writes an audit event.

Registration is intentionally self-service for a local portfolio demo. In a real SaaS, tenant onboarding/invites should be controlled and rate-limited.
