def register(client, tenant="Acme Support", email="admin@example.com"):
    return client.post("/api/v1/auth/register", json={
        "tenant_name": tenant, "full_name": "Admin User",
        "email": email, "password": "very-secure-password"
    })

def token(client, tenant="Acme Support", email="admin@example.com"):
    response = client.post("/api/v1/auth/login", json={
        "tenant_name": tenant, "email": email, "password": "very-secure-password"
    })
    assert response.status_code == 200
    return response.json()["access_token"]

def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}

def test_register_login_and_create_ticket(client):
    assert register(client).status_code == 201
    access_token = token(client)
    response = client.post("/api/v1/tickets", headers={"Authorization": f"Bearer {access_token}"}, json={
        "title": "Cannot sign in", "description": "Login returns an error", "priority": "high"
    })
    assert response.status_code == 201
    assert response.json()["status"] == "open"
    assert client.get("/api/v1/tickets", headers={"Authorization": f"Bearer {access_token}"}).status_code == 200

def test_tenant_isolation(client):
    register(client, "Tenant One", "one@example.com")
    one_token = token(client, "Tenant One", "one@example.com")
    ticket = client.post("/api/v1/tickets", headers={"Authorization": f"Bearer {one_token}"}, json={
        "title": "Private ticket", "description": "Only tenant one can see this"
    }).json()
    register(client, "Tenant Two", "two@example.com")
    two_token = token(client, "Tenant Two", "two@example.com")
    response = client.get(f"/api/v1/tickets/{ticket['id']}", headers={"Authorization": f"Bearer {two_token}"})
    assert response.status_code == 404
