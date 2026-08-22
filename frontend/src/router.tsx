import { Routes, Route, Navigate } from 'react-router-dom'

export function Router() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/ingest" replace />} />
      <Route path="/ingest" element={<div className="p-8 text-text-secondary">Ingest — coming soon</div>} />
      <Route path="/inbox" element={<div className="p-8 text-text-secondary">Inbox — coming soon</div>} />
      <Route path="/query" element={<div className="p-8 text-text-secondary">Query — coming soon</div>} />
      <Route path="/items/:id" element={<div className="p-8 text-text-secondary">Item detail — coming soon</div>} />
    </Routes>
  )
}
