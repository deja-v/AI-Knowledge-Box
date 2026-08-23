# AI Knowledge Box — Backend

FastAPI backend for the AI Knowledge Box. It supports:
- note ingestion
- URL ingestion
- chunking
- embeddings generation
- vector storage in SQLite
- semantic search
- RAG-style answers with citations
- streaming query responses via SSE

## Architecture

The backend follows a simple layered shape:

```text
Request -> Router -> Service -> Provider / Utility
```

- `app/routers/` keeps HTTP handlers thin.
- `app/services/` owns ingestion, retrieval, and query orchestration.
- `app/providers/` abstracts embeddings and LLM/chat providers.
- `app/utils/` contains stateless helpers like chunking, similarity, and HTML extraction.
- `app/models/` contains SQLAlchemy tables.
- `app/schemas/` contains request and response contracts.
- `app/core/` contains config, database, logging, and shared errors.

## Current Flow

### Ingestion

- `POST /api/v1/ingest`
- Accepts plain text notes or URLs
- Stores an item as `pending`
- Processes content in the background
- Extracts HTML text for URLs
- Chunks content intentionally but simply
- Generates embeddings
- Stores chunks and marks the item `ready` or `failed`

### Query

- `POST /api/v1/query`
- Embeds the question
- Retrieves the top matching chunks
- Passes context plus question to the LLM
- Returns an answer with cited sources

### Query (Streaming)

- `POST /api/v1/query/stream`
- Same as query but returns an SSE stream
- Streams answer chunks as they are generated
- Returns citations in the final `done` event

### Items

- `GET /api/v1/items`
- Lists saved items with status and metadata
- Used by the frontend for the main dashboard list

## Tradeoffs

- SQLite and in-memory storage are fine for the assignment.
- A dedicated vector DB is optional and only needed when scale grows.
- Brute-force similarity is acceptable for the current scope.
- Headless browser rendering for JS-heavy pages is out of scope unless specifically needed.

## Setup

```bash
cd Backend
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
```

If you need environment values:

```bash
cp .env.example .env
```

Start the server:

```bash
.venv/Scripts/python -m uvicorn app.main:app --reload
```

## Tests

```bash
.venv/Scripts/python -m pytest app/tests -v
```

## API Endpoints

Prefix: `/api/v1`

- `GET /health`
- `POST /ingest`
- `GET /items`
- `POST /query`
- `POST /query/stream`

## Project Structure

```text
Backend/
├── app/
│   ├── core/
│   ├── models/
│   ├── providers/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── tests/
│   ├── utils/
├── requirements.txt
├── postman_collection.json
├── .env.example
└── README.md
```
