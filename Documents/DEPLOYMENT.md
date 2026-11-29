# Deployment Guide

This project is configured for local development. Before deploying it publicly, complete the production checklist below.

## Required production changes

- Use a strong, randomly generated `JWT_SECRET_KEY`.
- Use managed PostgreSQL with encrypted connections and backups.
- Add and run Alembic migrations.
- Restrict CORS to the deployed frontend origin.
- Put the API behind HTTPS and a reverse proxy.
- Store secrets in the platform's secret manager.
- Add structured logs, metrics, health checks, and alerting.
- Configure database connection pooling and timeouts.
- Add rate limiting for authentication and ticket creation.
- Use secure, HttpOnly cookies or another reviewed token strategy instead of browser `localStorage` where appropriate.

## Backend deployment shape

```text
Internet
   |
HTTPS reverse proxy
   |
FastAPI application replicas
   |
Managed PostgreSQL + Redis
```

The Dockerfile in [`backend/Dockerfile`](../backend/Dockerfile) provides a starting point for building the API image.

## Frontend deployment

Build the static frontend bundle:

```powershell
cd frontend
npm ci
npm run build
```

Deploy the generated `dist/` directory to a static hosting service. Set `VITE_API_BASE_URL` at build time to the public API base URL.

## Release checklist

- [ ] Production environment variables configured.
- [ ] Migrations applied successfully.
- [ ] CORS and HTTPS verified.
- [ ] Health endpoint monitored.
- [ ] Backend tests passing.
- [ ] Frontend production build passing.
- [ ] Backups and rollback plan documented.
- [ ] No `.env`, passwords, tokens, or local database files in the release.
