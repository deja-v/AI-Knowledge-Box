# AI Knowledge Box — Backend

A modular RAG (Retrieval-Augmented Generation) backend built with FastAPI. Ingest notes and URLs, chunk content, generate embeddings, store in a local vector database, and answer questions with grounded citations.

## Architecture

The backend follows a clean layered architecture:

```
Request → Router → Service → Provider/Utility
```

- **Routers** (`app/routers/`) — Thin HTTP handlers. Parse requests, call services, return responses. No business logic.
- **Services** (`app/services/`) — Orchestration layer. Ingestion pipeline, retrieval, query answering.
- **Providers** (`app/providers/`) — Abstract interfaces for embedding and chat. Swap implementations without touching service code.
- **Utils** (`app/utils/`) — Stateless functions: chunking, cosine similarity, HTML extraction.
- **Models** (`app/models/`) — SQLAlchemy ORM definitions (Item, Chunk).
- **Schemas** (`app/schemas/`) — Pydantic request/response contracts with input validation.
- **Core** (`app/core/`) — Database engine, session management, settings.

## Ingestion Workflow

```
POST /api/v1/ingest
  │
  ├─ Validate request (Pydantic schema)
  │   ├─ Note: reject blank/whitespace-only text
  │   └─ URL: require url field
  │
  ├─ Create Item in DB (status: pending)
  │
  └─ Background task (process_item):
       │
       ├─ Set status → processing
       │
       ├─ If URL: fetch HTML → parse with BeautifulSoup → extract text
       │
       ├─ Chunk text into ~500 char segments
       │   ├─ Split on double-newlines (paragraphs)
       │   ├─ Merge small paragraphs
       │   └─ Split long paragraphs at word boundaries
       │
       ├─ Generate embeddings (Gemini or stub provider)
       │
       ├─ Store Chunks with embeddings in DB
       │
       └─ Set status → ready (or → failed on error)
```

Status transitions: `pending → processing → ready | failed`

## Retrieval & Citations

1. User question is embedded using the same provider used during ingestion
2. All chunks with embeddings are loaded from the database
3. Cosine similarity is computed between the query embedding and every chunk embedding
4. Top-k most similar chunks are returned with metadata:
   - `chunk_text` — the raw text segment
   - `item_id` / `item_title` — source item reference
   - `source_url` — original URL (if ingested from URL)
   - `similarity` — cosine similarity score (0.0 to 1.0)

## Query Pipeline

```
POST /api/v1/query
  │
  ├─ Embed the question
  │
  ├─ Retrieve top-k similar chunks
  │
  ├─ If no chunks found → return "No knowledge base items found"
  │
  ├─ If no Gemini API key:
  │   └─ Return citations with "no LLM provider configured" message
  │
  └─ If Gemini configured:
      ├─ Build RAG prompt with context + question
      ├─ Call Gemini chat model
      └─ Return answer + citations
```

## SQLite / Local Vector Storage

SQLite was chosen for v1 because:
- Zero configuration — no external services to install
- Single-file database — easy to inspect, back up, and version control
- Sufficient for single-server prototype scale
- SQLAlchemy ORM provides clean model layer with relationship support

Embeddings are stored as JSON text in a `Text` column. Similarity search is brute-force (loads all chunks into memory, computes cosine similarity in Python). This is fine for datasets up to ~10k chunks. For larger scale, a dedicated vector database (Pinecone, Weaviate, ChromaDB) would replace this layer.

## URL Ingestion

**v1 scope: public static HTML pages only.**

| Supported | Not supported (v1) |
|---|---|
| Publicly accessible HTML pages | JavaScript-rendered / SPA pages |
| Pages with standard `<title>` tags | Login-protected / private pages |
| Pages that follow HTTP redirects | Pages requiring cookies or sessions |

How it works:
- Fetches the URL with `httpx` (30s timeout, follows redirects)
- Parses raw HTML with BeautifulSoup (`lxml` preferred, falls back to `html.parser`)
- Strips non-content tags: `<script>`, `<style>`, `<nav>`, `<footer>`, `<header>`, `<aside>`
- Extracts page title from `<title>` tag (falls back to URL)
- Returns cleaned text content for chunking

> **Note:** URLs that return HTML rendered by client-side JavaScript (React, Vue, Angular SPAs, etc.) will return empty or partial content because the fetcher only sees the initial HTML payload, not the JS-executed DOM. Support for headless browser rendering is planned for v2.

## Provider Fallback Behavior

When `GEMINI_API_KEY` is empty or not set:
- **Ingestion**: Uses `StubEmbeddingProvider` (deterministic hash-based 384-dim vectors)
- **Query**: Uses `StubEmbeddingProvider` for retrieval, but no LLM answer is generated
- **Response**: Returns retrieved citations with a message explaining the LLM is unavailable

When `GEMINI_API_KEY` is set:
- **Ingestion**: Uses `GeminiEmbeddingProvider` (`gemini-embedding-001`, 3072-dim)
- **Query**: Uses `GeminiEmbeddingProvider` for retrieval + `GeminiChatProvider` (`gemini-3.6-flash`) for answer generation

The provider is selected at runtime via `app/providers/__init__.py:get_embedding_provider()`.

## Setup

### 1. Create a virtual environment

```bash
cd Backend
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
.venv\Scripts\activate     # Windows
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```
GEMINI_API_KEY=your-google-ai-studio-key
DATABASE_URL=sqlite:///./turium.db
```

### 4. Run the server

```bash
uvicorn app.main:app --reload
```

API available at `http://localhost:8000`. Docs at `http://localhost:8000/docs`.

### 5. Run tests

```bash
python -m pytest app/tests/ -v
```

## API Endpoints

### `GET /api/v1/health`

Health check.

```json
{"status": "ok"}
```

### `POST /api/v1/ingest`

Ingest a note or URL. Returns immediately with `status: "pending"`. Background processing handles chunking and embedding.

**Note:**
```json
{
  "type": "note",
  "text": "FastAPI is a modern Python web framework.",
  "title": "FastAPI"
}
```

**URL:**
```json
{
  "type": "url",
  "url": "https://example.com",
  "title": "Optional title"
}
```

**Validation:**
- `text` (note): must not be blank or whitespace-only → 422
- `url` (url): required → 422
- `type`: must be `"note"` or `"url"` → 400

### `GET /api/v1/items`

List all ingested items with chunks. Ordered by creation date (newest first).

```json
{
  "items": [
    {
      "id": 1,
      "source_type": "note",
      "title": "FastAPI",
      "source_url": null,
      "status": "ready",
      "error_message": null,
      "created_at": "2026-01-01T00:00:00",
      "updated_at": "2026-01-01T00:00:00",
      "chunks": [
        {
          "id": 1,
          "chunk_index": 0,
          "chunk_text": "FastAPI is a modern Python web framework.",
          "char_count": 42
        }
      ]
    }
  ]
}
```

### `POST /api/v1/query`

Ask a question against the knowledge base.

```json
{
  "question": "What is FastAPI?",
  "top_k": 5
}
```

**Validation:**
- `question`: must not be blank → 422
- `top_k`: must be between 1 and 50 → 422

**Response:**
```json
{
  "answer": "FastAPI is a modern Python web framework for building APIs.",
  "citations": [
    {
      "chunk_text": "FastAPI is a modern Python web framework.",
      "item_id": 1,
      "item_title": "FastAPI",
      "source_url": null,
      "similarity": 0.8542
    }
  ]
}
```

## Testing

The test suite uses:
- **In-memory SQLite** with `StaticPool` for test isolation
- **Dependency overrides** to inject test database sessions
- **Monkeypatching** to override `SessionLocal` in background tasks
- **Stub provider** for deterministic, offline embedding tests

```
49 tests across 8 files:
  test_chunking.py      — 8 tests (text splitting logic)
  test_ingest.py        — 11 tests (POST /ingest + validation)
  test_items.py         — 4 tests (GET /items + status transitions)
  test_query.py         — 7 tests (POST /query + validation)
  test_retrieval.py     — 4 tests (similarity search)
  test_similarity.py    — 6 tests (cosine similarity math)
  test_startup.py       — 2 tests (health + route registration)
  test_stub_provider.py — 6 tests (deterministic embeddings)
```

## Project Structure

```
Backend/
├── app/
│   ├── core/
│   │   ├── config.py        # Settings (GEMINI_API_KEY, DATABASE_URL)
│   │   └── database.py      # Engine, SessionLocal, Base, get_db
│   ├── models/
│   │   ├── item.py          # Item ORM (status, source_type, timestamps)
│   │   └── chunk.py         # Chunk ORM (embedding, chunk_text, FK to Item)
│   ├── schemas/
│   │   ├── ingest.py        # IngestNoteRequest, IngestUrlRequest, IngestResponse
│   │   ├── items.py         # ItemResponse, ItemListResponse, ChunkResponse
│   │   └── query.py         # QueryRequest, QueryResponse, Citation
│   ├── routers/
│   │   ├── ingest.py        # POST /api/v1/ingest
│   │   ├── items.py         # GET /api/v1/items
│   │   └── query.py         # POST /api/v1/query
│   ├── services/
│   │   ├── ingestion.py     # ingest_item(), process_item()
│   │   ├── retrieval.py     # search_similar_chunks()
│   │   └── query.py         # answer_question(), _build_prompt()
│   ├── providers/
│   │   ├── __init__.py      # get_embedding_provider() factory
│   │   ├── base.py          # EmbeddingProvider, ChatProvider ABCs
│   │   ├── gemini.py        # Gemini embedding + chat
│   │   └── stub.py          # Deterministic hash-based stub
│   ├── utils/
│   │   ├── chunking.py      # chunk_text() — paragraph-first splitting
│   │   ├── similarity.py    # cosine_similarity() — pure Python
│   │   └── text_extraction.py  # fetch_url_content() — httpx + BeautifulSoup
│   └── tests/               # 49 tests
├── .env                     # Environment variables (git-ignored)
├── .env.example             # Template
├── requirements.txt
├── postman_collection.json
└── README.md
```

## License

Private project.
