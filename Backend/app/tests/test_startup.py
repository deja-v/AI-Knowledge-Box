from app.main import app


def test_health_check(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_app_has_required_routes(client):
    routes = [r.path for r in app.routes]
    assert "/api/v1/health" in routes
    assert "/api/v1/ingest" in routes
    assert "/api/v1/items" in routes
    assert "/api/v1/query" in routes
