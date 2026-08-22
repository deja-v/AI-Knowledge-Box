import time


def test_ingest_note(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "FastAPI is great for building APIs.",
        "title": "FastAPI"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["source_type"] == "note"
    assert data["status"] == "pending"
    assert data["title"] == "FastAPI"
    assert data["id"] is not None


def test_ingest_note_no_title(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "A quick note."
    })
    assert response.status_code == 200
    data = response.json()
    assert data["title"] is None


def test_ingest_url(client):
    response = client.post("/api/v1/ingest", json={
        "type": "url",
        "url": "https://example.com"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["source_type"] == "url"
    assert data["status"] == "pending"
    assert data["source_url"] == "https://example.com"


def test_ingest_invalid_type(client):
    response = client.post("/api/v1/ingest", json={
        "type": "invalid",
        "text": "bad"
    })
    assert response.status_code == 400


def test_ingest_missing_text(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note"
    })
    assert response.status_code == 422


def test_ingest_missing_url(client):
    response = client.post("/api/v1/ingest", json={
        "type": "url"
    })
    assert response.status_code == 422


def test_ingest_empty_body(client):
    response = client.post("/api/v1/ingest", json={})
    assert response.status_code == 422


def test_ingest_blank_note_text_rejected(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "   "
    })
    assert response.status_code == 422


def test_ingest_whitespace_only_text_rejected(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "\n\n\t  "
    })
    assert response.status_code == 422


def test_ingest_note_whitespace_trimmed(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "  FastAPI is great.  ",
        "title": "Trimmed"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "pending"
    assert data["title"] == "Trimmed"


def test_ingest_heavy_note(client):
    heavy_text = "This is a sentence with important information. " * 500
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": heavy_text,
        "title": "Heavy Note"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "pending"
    assert data["title"] == "Heavy Note"


def test_ingest_url_failure_path(client, monkeypatch):
    import httpx

    async def mock_get(self, url, **kwargs):
        raise httpx.ConnectError("Connection refused")

    monkeypatch.setattr(httpx.AsyncClient, "get", mock_get)

    response = client.post("/api/v1/ingest", json={
        "type": "url",
        "url": "https://nonexistent.invalid"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "pending"

    time.sleep(0.1)

    items_response = client.get(f"/api/v1/items")
    items = items_response.json()["items"]
    url_items = [i for i in items if i["source_url"] == "https://nonexistent.invalid"]
    assert len(url_items) == 1
    item = url_items[0]
    assert item["status"] == "failed"
    assert item["error_message"] is not None
