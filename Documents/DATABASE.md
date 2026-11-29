# Database and Data Model

## Tables

### `tenants`

Represents an isolated customer workspace. Tenant names are unique.

### `users`

Stores users belonging to a tenant. The combination of `tenant_id` and `email` is unique. Users have a role such as `admin` or `agent`.

### `tickets`

Stores support requests. Each ticket belongs to one tenant and records its creator, optional assignee, title, description, status, priority, and timestamps.

### `comments`

Stores ticket replies and internal notes. Every comment has a tenant, ticket, author, body, visibility, and creation timestamp.

### `audit_events`

Stores an append-only activity record for important ticket actions, including creation, assignment, status changes, and comments.

## Tenant isolation

Tenant isolation is enforced in the application layer. Authenticated requests obtain both `user.id` and `user.tenant_id` from the JWT and database lookup. Ticket and comment queries then filter by the current tenant ID.

For example, a ticket lookup requires both the ticket ID and the authenticated tenant ID. A user from another tenant receives `404` rather than the ticket data.

## Local database behavior

- Docker uses PostgreSQL 16.
- Tests use SQLite and recreate tables for each test fixture.
- The application currently calls `Base.metadata.create_all()` during startup for local development.
- Alembic is included as a dependency, but migration files and a migration workflow still need to be added before production use.

## Recommended future migrations

1. Add an Alembic environment and initial migration.
2. Stop relying on `create_all()` outside local development.
3. Add indexes for common dashboard and search queries.
4. Add foreign-key delete/update policies explicitly.
5. Add a migration check to CI and deployment.
