# AI Knowledge Box

A full-stack RAG (Retrieval-Augmented Generation) application that lets you ingest notes and URLs, then query them with AI-powered answers backed by cited source snippets.

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- A Google AI Studio API key ([get one here](https://aistudio.google.com/apikey))

### Backend

```bash
cd Backend
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
cp .env.example .env
# Edit .env and set GEMINI_API_KEY
.venv/Scripts/python -m uvicorn app.main:app --reload
```

The backend runs on `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to the backend.

### Running Tests

Backend:

```bash
cd Backend
.venv/Scripts/python -m pytest app/tests -v
```

Frontend:

```bash
cd frontend
npm test
```

## What It Does

- **Ingest plain text notes** — paste or type content, optionally add a title
- **Ingest URLs** — fetches and extracts text from web pages
- **Lists saved items** — shows all ingested items with real-time status (pending, processing, ready, failed)
- **Ask questions** — type a question and get an AI-generated answer with cited source snippets
- **Streaming answers** — responses stream in progressively as the LLM generates them
- **Background processing** — ingestion, chunking, and embedding happen asynchronously; the UI polls for status updates

## Architecture

```text
Request -> Router -> Service -> Provider / Utility
```

### Backend (`Backend/`)

| Layer | Purpose |
|-------|---------|
| `app/routers/` | Thin HTTP handlers |
| `app/services/` | Ingestion, retrieval, and query orchestration |
| `app/providers/` | Pluggable LLM and embedding providers (Gemini, stub) |
| `app/utils/` | Chunking, similarity, HTML text extraction |
| `app/models/` | SQLAlchemy tables (Item, Chunk) |
| `app/schemas/` | Request/response contracts |
| `app/core/` | Config, database, logging |
| `app/tests/` | 53 tests across 9 test files |

### Frontend (`frontend/`)

| Layer | Purpose |
|-------|---------|
| `src/api/` | API client, TypeScript types, TanStack Query hooks |
| `src/components/ui/` | Reusable primitives (Button, Input, Card, Badge, Skeleton) |
| `src/components/layout/` | App shell, sidebar, top bar |
| `src/pages/` | Ingest, Inbox, ItemDetail, Query pages |
| `src/styles/` | Theme tokens, keyframes, animation utilities |

## API Endpoints

All endpoints are prefixed with `/api/v1`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/ingest` | Ingest a note or URL |
| `GET` | `/items` | List all items |
| `POST` | `/query` | Ask a question (non-streaming) |
| `POST` | `/query/stream` | Ask a question (SSE streaming) |

## Design Decisions

- **Simple layered architecture** — routers stay thin, services own business logic, providers abstract external APIs. Easy to follow and test.
- **SQLite for storage** — zero-config database that's sufficient for the assignment scope. A dedicated vector DB would only be needed at scale.
- **Brute-force similarity** — cosine similarity over all embeddings is acceptable for the current data volume. FAISS or a vector DB would be the next step.
- **Pluggable providers** — the LLM and embedding providers implement abstract base classes, making it easy to swap Gemini for another provider.
- **CSS-first animation** — all frontend motion uses keyframes and Tailwind utility classes. No JS animation library. Respects `prefers-reduced-motion`.
- **TanStack Query for server state** — handles caching, polling for pending items, and cache invalidation after ingestion.
- **Streaming via SSE** — the backend streams answer chunks as Server-Sent Events; the frontend consumes them incrementally for a live typing feel.

## Tradeoffs

| Decision | Why | When to revisit |
|----------|-----|-----------------|
| SQLite instead of Postgres | Zero setup, fine for assignment scale | Production deployment |
| Brute-force similarity | Simple, no infra needed | >10k documents |
| No WebSocket for status | Polling every 2s is simpler | Real-time at scale |
| No auth | Out of scope for the assignment | Multi-user deployment |
| No Alembic migrations | Tables created via SQLAlchemy `create_all` | Schema changes in production |
| Fixed dark theme | Per design direction; no toggle needed | If light mode is requested |

## Tech Stack

**Backend:** Python, FastAPI, SQLAlchemy, SQLite, Google Gemini API, pytest

**Frontend:** React 19, TypeScript 6, Vite 8, Tailwind CSS 4, React Router 7, TanStack Query 5, lucide-react, react-markdown, Vitest

## Project Structure

```text
ai-knowledge-box/
├── Backend/           # FastAPI backend
│   ├── app/           # Application code
│   ├── tests/         # 53 tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/          # React dashboard
│   ├── src/           # Source code
│   ├── package.json
│   └── .env.example
├── README.md          # This file
├── Backend/README.md  # Backend details
└── frontend/README.md # Frontend details
```
