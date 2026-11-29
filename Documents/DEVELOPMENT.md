# Development and Testing

## Backend tests

Tests are in [`backend/tests`](../backend/tests/). The current suite covers:

- Health endpoint availability.
- Registration, login, and ticket creation.
- Tenant isolation between two workspaces.

Run them with:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest
```

The test fixture uses SQLite and recreates all tables for each test.

## Frontend validation

Install dependencies and run a production build:

```powershell
cd frontend
npm install
npm run build
```

The build runs TypeScript compilation before producing the Vite bundle.

## Recommended change workflow

1. Create a focused branch from `main`.
2. Update the backend schema, route, frontend API function, and UI together when adding a feature.
3. Add or update backend tests for authorization and tenant isolation.
4. Run `pytest` and `npm run build`.
5. Update the relevant documents in this folder.
6. Review `git diff` and confirm no `.env` or local database files are staged.
7. Commit with a short, descriptive message.

## Adding an endpoint

1. Define request and response models in [`backend/app/schemas.py`](../backend/app/schemas.py).
2. Add the route to the appropriate router.
3. Use `get_current_user` for protected routes.
4. Apply tenant filters to every tenant-owned query.
5. Add a frontend function in [`frontend/src/lib/api.ts`](../frontend/src/lib/api.ts).
6. Update TypeScript types and the relevant page/component.
7. Document the endpoint in [`API.md`](./API.md).

## Common debugging checks

- `Cannot reach the API`: confirm Docker Compose is running and `VITE_API_BASE_URL` is correct.
- `401`: log in again; the token may be expired or invalid.
- `404` for an existing-looking ticket: verify the ticket belongs to the current tenant.
- Empty dashboard: confirm the browser is using the same API and workspace that created the ticket.
