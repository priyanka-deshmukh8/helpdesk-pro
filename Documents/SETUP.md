# Setup and Local Development

## Prerequisites

- Windows PowerShell or Git Bash.
- Docker Desktop for the backend's PostgreSQL and Redis services.
- Python 3.12 or a compatible supported Python version.
- Node.js 20.19+ or 22.12+ for the frontend.

## Backend with Docker

From the repository root:

```powershell
cd backend
Copy-Item .env.example .env
docker compose up --build
```

Services:

| Service | Address | Purpose |
| --- | --- | --- |
| FastAPI | `http://localhost:8000` | Application API |
| OpenAPI docs | `http://localhost:8000/docs` | Interactive API documentation |
| PostgreSQL | `localhost:5432` | Application database |
| Redis | `localhost:6379` | Configured cache/service dependency |

The API creates SQLAlchemy tables during application startup for local development. This is convenient locally, but production environments should use managed migrations.

## Backend without Docker

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest
```

The default settings use SQLite when no `.env` is present. The Docker configuration overrides this with PostgreSQL.

## Frontend

In a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend expects `VITE_API_BASE_URL=http://localhost:8000/api/v1` by default.

Useful commands:

```powershell
npm run build
npm run preview
```

## First manual test

1. Open `http://localhost:5173`.
2. Select **Create an account**.
3. Register a workspace, name, email, and password of at least 10 characters.
4. Create a ticket from the dashboard.
5. Open the ticket, change its status, and add a public reply or internal note.

## Environment variables

Backend variables are documented in [`backend/.env.example`](../backend/.env.example):

- `DATABASE_URL`
- `JWT_SECRET_KEY`
- `JWT_ALGORITHM`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `REDIS_URL`

Frontend variables are documented in [`frontend/.env.example`](../frontend/.env.example):

- `VITE_API_BASE_URL`
