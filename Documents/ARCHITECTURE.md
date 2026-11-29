# Architecture

## High-level view

```text
React + Vite browser app
          |
          | JSON over HTTP + Bearer JWT
          v
FastAPI application
          |
          +--> SQLAlchemy --> PostgreSQL (Docker) or SQLite (tests/local fallback)
          |
          +--> Redis configuration (available for future caching/queues)
```

## Backend layers

- [`app/main.py`](../backend/app/main.py) creates the FastAPI application, enables CORS, creates local tables, and mounts routers.
- [`app/config.py`](../backend/app/config.py) loads settings from environment variables and `.env`.
- [`app/database.py`](../backend/app/database.py) creates the SQLAlchemy engine, session factory, and dependency used by routes.
- [`app/models.py`](../backend/app/models.py) defines tenants, users, tickets, comments, and audit events.
- [`app/schemas.py`](../backend/app/schemas.py) validates request bodies and serializes API responses.
- [`app/security.py`](../backend/app/security.py) hashes passwords and creates/decodes JWTs.
- [`app/dependencies.py`](../backend/app/dependencies.py) resolves the authenticated user and checks roles.
- [`app/routers/auth.py`](../backend/app/routers/auth.py) implements registration and login.
- [`app/routers/tickets.py`](../backend/app/routers/tickets.py) implements ticket and comment operations.

## Frontend layers

- [`src/main.tsx`](../frontend/src/main.tsx) creates the React root and TanStack Query client.
- [`src/App.tsx`](../frontend/src/App.tsx) provides the authenticated shell and routes.
- [`src/lib/api.ts`](../frontend/src/lib/api.ts) centralizes HTTP requests, token handling, and session storage.
- [`src/pages/`](../frontend/src/pages/) contains login, dashboard, ticket-list, and ticket-detail screens.
- [`src/components/`](../frontend/src/components/) contains reusable navigation, tables, badges, and modal UI.
- [`src/types.ts`](../frontend/src/types.ts) defines the frontend representations of users, tickets, comments, and statuses.

## Request flow

1. The user submits a login or registration form.
2. The frontend calls `/auth/register` when needed, then `/auth/login`.
3. The backend returns a JWT containing the user ID, tenant ID, role, and expiry.
4. The frontend stores the token in `localStorage` and sends it as a Bearer token.
5. The backend resolves the user and applies `tenant_id` filters to ticket and comment queries.
6. TanStack Query refreshes affected lists after mutations.

## Roles

- `admin` — first user in a newly registered workspace; can perform admin-level operations.
- `agent` — can work with tickets and create internal notes.
- Other authenticated users — can access tenant tickets and public conversations according to the route rules.
