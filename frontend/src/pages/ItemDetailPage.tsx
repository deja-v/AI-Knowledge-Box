import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { Card, Badge, Skeleton } from '@/components/ui'
import { formatRelativeTime } from '@/lib'
import type { ItemStatus } from '@/api/types'

function DetailSkeleton() {
  return (
    <>
      <div className="mb-6 space-y-3">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="flex flex-col gap-2">
        {[1, 2].map((i) => (
          <Card key={i}>
            <Skeleton className="mb-2 h-3 w-20" />
            <Skeleton className="h-4 w-full" />
          </Card>
        ))}
      </div>
    </>
  )
}

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: item, isLoading, error } = useQuery({
    queryKey: ['items'],
    queryFn: api.getItems,
    select: (data) => data.items.find((i) => i.id === Number(id)),
  })

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/inbox"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text"
      >
        <ArrowLeft size={14} />
        Back to Inbox
      </Link>

      {isLoading && <DetailSkeleton />}

      {error && (
        <Card className="border-red-500/30 bg-red-500/5">
          <p className="text-sm text-red-400">Failed to load item: {error.message}</p>
        </Card>
      )}

      {!isLoading && !error && !item && (
        <Card>
          <p className="text-sm text-text-secondary">Item not found</p>
        </Card>
      )}

      {!isLoading && !error && item && (
        <>
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold text-text">
                {item.title || `Item #${item.id}`}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                {item.source_type} · created {formatRelativeTime(item.created_at)}
              </p>
              {item.source_url && (
                <a
                  href={item.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block truncate text-xs text-accent hover:underline"
                >
                  {item.source_url}
                </a>
              )}
            </div>
            <Badge status={item.status as ItemStatus} />
          </div>

          {item.error_message && (
            <Card className="mb-6 border-red-500/30 bg-red-500/5">
              <p className="text-sm text-red-400">{item.error_message}</p>
            </Card>
          )}

          {item.chunks.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-medium text-text-secondary">
                Chunks ({item.chunks.length})
              </h3>
              <div className="flex flex-col gap-2">
                {item.chunks.map((chunk, index) => (
                  <Card key={chunk.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-text-secondary">
                          #{chunk.chunk_index} · {chunk.char_count} chars
                        </p>
                        <p className="mt-1.5 text-sm text-text line-clamp-2">
                          {chunk.chunk_text}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {item.chunks.length === 0 && item.status === 'ready' && (
            <Card>
              <p className="text-sm text-text-secondary">No chunks generated</p>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
