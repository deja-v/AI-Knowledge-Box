import { Routes, Route, Navigate } from 'react-router-dom'
import { Shell } from '@/components/layout'
import { IngestPage, InboxPage, ItemDetailPage, QueryPage } from '@/pages'

export function Router() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Navigate to="/ingest" replace />} />
        <Route path="/ingest" element={<IngestPage />} />
        <Route path="/inbox" element={<InboxPage />} />
        <Route path="/query" element={<QueryPage />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
      </Route>
    </Routes>
  )
}
