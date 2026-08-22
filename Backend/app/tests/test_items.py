import time


def test_list_items_empty(client):
    response = client.get("/api/v1/items")
    assert response.status_code == 200
    data = response.json()
    assert data == {"items": []}


def test_list_items_shape(client):
    client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "Test content for shape check.",
        "title": "Shape Test"
    })

    response = client.get("/api/v1/items")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert len(data["items"]) >= 1

    item = data["items"][0]
    assert "id" in item
    assert "source_type" in item
    assert "title" in item
    assert "status" in item
    assert "created_at" in item
    assert "updated_at" in item
    assert "chunks" in item
    assert isinstance(item["chunks"], list)


def test_item_status_transitions(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "Status transition test content.",
        "title": "Status Test"
    })
    assert response.status_code == 200
    item_id = response.json()["id"]

    time.sleep(0.5)

    items_response = client.get("/api/v1/items")
    items = items_response.json()["items"]
    item = next(i for i in items if i["id"] == item_id)
    assert item["status"] == "ready"
    assert len(item["chunks"]) >= 1


def test_item_polling(client):
    response = client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "Polling test content here.",
        "title": "Poll Test"
    })
    item_id = response.json()["id"]

    time.sleep(0.5)

    items_response = client.get("/api/v1/items")
    items = items_response.json()["items"]
    item = next(i for i in items if i["id"] == item_id)
    assert item["status"] in ("ready", "failed")
