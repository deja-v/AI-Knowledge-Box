import time


def test_query_no_data(client):
    response = client.post("/api/v1/query", json={
        "question": "What is FastAPI?"
    })
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "citations" in data
    assert data["citations"] == []
    assert "No knowledge base" in data["answer"]


def test_query_with_data(client, monkeypatch):
    monkeypatch.setattr("app.core.config.settings.gemini_api_key", "")

    client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "FastAPI is a modern Python web framework for building APIs.",
        "title": "FastAPI"
    })

    time.sleep(0.5)

    response = client.post("/api/v1/query", json={
        "question": "What is FastAPI?",
        "top_k": 3
    })
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "citations" in data
    assert len(data["citations"]) >= 1
    assert "no LLM provider" in data["answer"]


def test_query_missing_question(client):
    response = client.post("/api/v1/query", json={})
    assert response.status_code == 422


def test_query_blank_question_rejected(client):
    response = client.post("/api/v1/query", json={
        "question": "   "
    })
    assert response.status_code == 422


def test_query_zero_top_k_rejected(client):
    response = client.post("/api/v1/query", json={
        "question": "What is FastAPI?",
        "top_k": 0
    })
    assert response.status_code == 422


def test_query_negative_top_k_rejected(client):
    response = client.post("/api/v1/query", json={
        "question": "What is FastAPI?",
        "top_k": -1
    })
    assert response.status_code == 422


def test_query_after_ingest(client, monkeypatch):
    monkeypatch.setattr("app.core.config.settings.gemini_api_key", "")

    client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "Python is a programming language used for web development.",
        "title": "Python"
    })

    time.sleep(0.5)

    response = client.post("/api/v1/query", json={
        "question": "What is Python?",
        "top_k": 5
    })
    assert response.status_code == 200
    data = response.json()
    assert len(data["citations"]) >= 1
    assert data["citations"][0]["similarity"] >= 0
    assert data["citations"][0]["item_title"] == "Python"
    assert data["citations"][0]["chunk_text"] == "Python is a programming language used for web development."
