# Security Notes

## Current protections

- Passwords are hashed with `pwdlib`'s recommended password hashing configuration.
- Login returns signed JWTs with an expiration time.
- Protected routes resolve the user from the token and database.
- Ticket and comment access is scoped to the authenticated tenant.
- Internal notes are restricted to admins and agents.
- Local `.env` files are ignored by the repository-level ignore rules.

## Local safety

- Copy `.env.example` to `.env`; do not commit `.env`.
- Replace the development JWT secret before sharing or deploying the API.
- Do not put API keys, passwords, or customer data in documentation or tests.
- Check `git status` before pushing.

## Known follow-ups

- Add refresh-token rotation and revocation.
- Add password reset and email verification.
- Add rate limiting and login abuse protection.
- Add a `/auth/me` endpoint and avoid placeholder frontend user data.
- Review cookie/storage and CSRF strategy for production.
- Add security headers and stricter production CORS.
- Add dependency scanning and secret scanning to CI.
- Perform an authorization review for every new tenant-owned endpoint.
