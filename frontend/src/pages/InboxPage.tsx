import { Link } from 'react-router-dom'
import { Inbox } from 'lucide-react'
import { useItems } from '@/api/queries'
import { Card, Badge, Skeleton } from '@/components/ui'
import { formatRelativeTime } from '@/lib'
import type { ItemStatus } from '@/api/types'

function InboxSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </Card>
      ))}
    </div>
  )
}

export function InboxPage() {
  const { data, isLoading, error } = useItems()
  const items = data?.items ?? []

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-lg font-semibold text-text">Inbox</h2>

      {isLoading && <InboxSkeleton />}

      {error && (
        <Card className="border-red-500/30 bg-red-500/5">
          <p className="text-sm text-red-400">Failed to load items: {error.message}</p>
        </Card>
      )}

      {!isLoading && !error && items.length === 0 && (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <Inbox size={32} className="text-text-secondary/40" />
          <p className="text-sm text-text-secondary">No items yet</p>
          <Link
            to="/ingest"
            className="text-sm text-accent hover:underline"
          >
            Ingest some content to get started
          </Link>
        </Card>
      )}

      {!isLoading && !error && items.length > 0 && (
        <div className="flex flex-col gap-2">
          {items.map((item, index) => (
            <Link key={item.id} to={`/items/${item.id}`}>
              <Card
                className="transition-colors hover:bg-elevated animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text">
                      {item.title || `Item #${item.id}`}
                    </p>
                    <p className="mt-1 text-xs text-text-secondary">
                      {item.source_type} · {formatRelativeTime(item.created_at)}
                    </p>
                  </div>
                  <Badge status={item.status as ItemStatus} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
