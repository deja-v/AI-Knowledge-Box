# AI Knowledge Box — Frontend

React dashboard for the AI Knowledge Box backend.

## Stack

- React 19 + TypeScript 6
- Vite 8
- Tailwind CSS 4 (with `@tailwindcss/vite`)
- React Router 7
- TanStack Query 5
- lucide-react (icons)
- react-markdown (answer rendering)
- oxlint (linting)
- Vitest + React Testing Library (testing)

## Features

- Note and URL ingestion with tab-switched form
- Saved items list with real-time status polling
- Item detail view with chunk inspection
- Streaming query with progressive answer rendering
- Cited source snippets with similarity scores
- Dark neo-noir UI with subtle motion and state feedback
- Responsive layout with mobile sidebar

## Structure

```text
frontend/
├── src/
│   ├── api/              # API client, types, and query hooks
│   ├── assets/           # Static files
│   ├── components/
│   │   ├── layout/       # Shell, Sidebar, TopBar
│   │   └── ui/           # Button, Input, Card, Badge, Skeleton, etc.
│   ├── pages/            # Ingest, Inbox, ItemDetail, Query
│   ├── styles/           # Global CSS, theme tokens, animations
│   ├── tests/            # Component, route, and flow tests
│   ├── App.tsx
│   ├── main.tsx
│   ├── router.tsx
│   ├── providers.tsx
│   └── lib.ts
├── public/
├── package.json
└── README.md
```

## Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api` requests to the backend on port 8000.

## Other Commands

```bash
npm run build    # TypeScript check + production build
npm run lint     # oxlint
npm test         # Vitest (single run)
npm run test:watch  # Vitest (watch mode)
```

## Design Decisions

- **Flat component structure** — no deep `features/` nesting; pages, components, and API logic stay at predictable paths.
- **TanStack Query for server state** — polling for pending items, cache invalidation on ingest, streaming via async generator for queries.
- **CSS-first animation** — all motion uses keyframes and Tailwind `@utility` classes; no JS animation library. Respects `prefers-reduced-motion`.
- **Streaming consumption** — the frontend consumes the backend's SSE stream directly via `fetch` + `ReadableStream`; answer content is appended incrementally to avoid re-rendering the full markdown on each chunk.
- **Tailwind v4 theme** — design tokens defined in `@theme` block in `globals.css`; no `tailwind.config.js`.

## Tradeoffs

- **No state management library** — local `useState` + TanStack Query is sufficient for this scope.
- **SQLite polling** — pending items are polled every 2s instead of using WebSockets, which is simpler and fine for the assignment scale.
- **No dark mode toggle** — the dark theme is fixed per the neo-noir design direction; a toggle would add complexity without benefit here.
- **Inline SVG icons via lucide-react** — avoids managing an icon asset pipeline.
