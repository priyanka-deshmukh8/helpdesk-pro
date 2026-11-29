# HelpDesk Pro Frontend

React + TypeScript + Vite + Tailwind CSS v4 + React Router + TanStack Query + Lucide React.

## Requirements
- Node.js 20.19+ or 22.12+
- The HelpDesk Pro FastAPI backend running on `http://localhost:8000`

## Start the frontend
```bash
npm install
```
Copy `.env.example` to `.env` (the default API URL is already shown there), then:
```bash
npm run dev
```
Open http://localhost:5173.

## Backend setup
1. Start the API using the backend project's Docker Compose setup.
2. Enable CORS in `app/main.py` before `app.include_router(...)`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

3. The backend starter's `RegisterRequest` uses `EmailStr`; make sure `email-validator` is installed:
```bash
pip install email-validator
```
Add `email-validator>=2.0,<3.0` to the backend `requirements.txt` so the environment is reproducible.

## Login and registration
- Register mode creates a tenant and its first admin through `POST /api/v1/auth/register`, then logs in.
- Login sends `tenant_name`, `email`, and `password` to `POST /api/v1/auth/login`.
- JWT is stored in browser `localStorage` for this portfolio starter. For a production app, consider secure, HttpOnly cookies and a CSRF strategy.
- The current starter backend has no `/auth/me` endpoint. The frontend keeps basic display information locally; API authorization is still enforced by the backend token and database.

## Implemented screens
- Login / tenant registration
- Overview dashboard with live ticket metrics
- Ticket list with search and status filtering
- Create ticket
- Ticket detail page
- Status updates
- Public replies and internal notes
- Responsive sidebar and layout

## Current API limitations
The starter backend does not yet provide a team/user listing endpoint, assignment selector, notifications endpoint, or server-side full-text search. The UI reflects these limits rather than pretending those operations are live. Assignment can be added when an authenticated team endpoint is implemented.
