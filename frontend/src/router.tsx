import { Routes, Route, Navigate } from 'react-router-dom'
import { Shell } from '@/components/layout'

export function Router() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Navigate to="/ingest" replace />} />
        <Route path="/ingest" element={<div className="text-text-secondary">Ingest — coming soon</div>} />
        <Route path="/inbox" element={<div className="text-text-secondary">Inbox — coming soon</div>} />
        <Route path="/query" element={<div className="text-text-secondary">Query — coming soon</div>} />
        <Route path="/items/:id" element={<div className="text-text-secondary">Item detail — coming soon</div>} />
      </Route>
    </Routes>
  )
}
