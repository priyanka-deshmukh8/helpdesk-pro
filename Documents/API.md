# API Reference

API base URL: `http://localhost:8000/api/v1`

The health endpoint is outside the versioned API prefix: `http://localhost:8000/health`.

Protected endpoints require:

```http
Authorization: Bearer <access_token>
```

## Operations

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Returns `{"status":"ok"}`. |
| `POST` | `/auth/register` | No | Creates a tenant and its first admin user. |
| `POST` | `/auth/login` | No | Returns a JWT access token. |
| `POST` | `/tickets` | Yes | Creates a ticket for the current tenant. |
| `GET` | `/tickets` | Yes | Lists tickets for the current tenant. |
| `GET` | `/tickets/{ticket_id}` | Yes | Returns one tenant-scoped ticket. |
| `PATCH` | `/tickets/{ticket_id}/status` | Yes | Changes ticket status and writes an audit event. |
| `PATCH` | `/tickets/{ticket_id}/assignee` | Admin/agent | Assigns or unassigns a same-tenant user. |
| `POST` | `/tickets/{ticket_id}/comments` | Yes | Adds a public reply or internal note. |
| `GET` | `/tickets/{ticket_id}/comments` | Yes | Lists comments visible to the current user. |

## Registration

```json
{
  "tenant_name": "Acme Support",
  "full_name": "Admin User",
  "email": "admin@example.com",
  "password": "very-secure-password"
}
```

The first user receives the `admin` role.

## Login

```json
{
  "tenant_name": "Acme Support",
  "email": "admin@example.com",
  "password": "very-secure-password"
}
```

Successful responses contain `access_token` and `token_type`.

## Create a ticket

```json
{
  "title": "Cannot sign in",
  "description": "The customer receives an error after submitting the login form.",
  "priority": "high"
}
```

Allowed priorities: `low`, `normal`, `high`, `urgent`.

Allowed statuses: `open`, `in_progress`, `resolved`, `closed`.

## List tickets

```text
GET /tickets?status=open&limit=20&offset=0
```

The `status` filter is optional. Results are limited to the authenticated user's tenant and ordered newest first.

## Comments

```json
{
  "body": "We are investigating this request.",
  "visibility": "public"
}
```

Allowed visibility values are `public` and `internal`. Only admins and agents can create internal notes; non-staff users only receive public comments.

## Error behavior

- `401` — missing, invalid, or expired token.
- `403` — authenticated user lacks the required role.
- `404` — resource does not exist in the current tenant.
- `409` — duplicate tenant or registration conflict.
- `422` — invalid request data or query parameter.
