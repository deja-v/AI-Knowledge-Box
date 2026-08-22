# AI Knowledge Box — Frontend

React dashboard for the AI Knowledge Box backend.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api` requests to the backend at `http://localhost:8000`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run linter |

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router v7
- TanStack Query v5

## Conventions

- Path alias: `@/` → `./src/`
- API logic lives in `src/api/`, never in components
- UI primitives go in `src/components/ui/`
- Layout components go in `src/components/layout/`
- Static assets go in `src/assets/`
- Theme colors are defined as CSS custom properties in `src/styles/globals.css`
