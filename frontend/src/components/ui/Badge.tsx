import { cn } from '@/lib'
import type { ItemStatus } from '@/api/types'

interface BadgeProps {
  status: ItemStatus
  className?: string
}

const statusStyles: Record<ItemStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  processing: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  ready: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  failed: 'bg-red-500/15 text-red-400 border-red-500/30',
}

const statusLabels: Record<ItemStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  ready: 'Ready',
  failed: 'Failed',
}

export function Badge({ status, className }: BadgeProps) {
  return (
    <span
      key={status}
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium animate-fade-in',
        statusStyles[status],
        className,
      )}
    >
      {statusLabels[status]}
    </span>
  )
}
