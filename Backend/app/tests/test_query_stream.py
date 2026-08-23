import json
import time


def test_stream_no_data(client):
    response = client.post("/api/v1/query/stream", json={
        "question": "What is FastAPI?"
    })
    assert response.status_code == 200
    assert response.headers["content-type"] == "text/event-stream; charset=utf-8"

    lines = response.text.strip().split("\n")
    events = []
    for line in lines:
        if line.startswith("data: "):
            events.append(json.loads(line[6:]))

    assert len(events) == 1
    assert events[0]["type"] == "done"
    assert events[0]["citations"] == []
    assert "No knowledge base" in events[0]["answer"]


def test_stream_with_data(client, monkeypatch):
    monkeypatch.setattr("app.core.config.settings.gemini_api_key", "")

    client.post("/api/v1/ingest", json={
        "type": "note",
        "text": "FastAPI is a modern Python web framework for building APIs.",
        "title": "FastAPI"
    })

    time.sleep(0.5)

    response = client.post("/api/v1/query/stream", json={
        "question": "What is FastAPI?",
        "top_k": 3
    })
    assert response.status_code == 200
    assert response.headers["content-type"] == "text/event-stream; charset=utf-8"

    lines = response.text.strip().split("\n")
    events = []
    for line in lines:
        if line.startswith("data: "):
            events.append(json.loads(line[6:]))

    chunk_events = [e for e in events if e["type"] == "chunk"]
    done_events = [e for e in events if e["type"] == "done"]

    assert len(chunk_events) >= 1
    assert len(done_events) == 1
    assert "no LLM provider" in chunk_events[0]["content"]
    assert len(done_events[0]["citations"]) >= 1


def test_stream_missing_question(client):
    response = client.post("/api/v1/query/stream", json={})
    assert response.status_code == 422


def test_stream_blank_question_rejected(client):
    response = client.post("/api/v1/query/stream", json={
        "question": "   "
    })
    assert response.status_code == 422
