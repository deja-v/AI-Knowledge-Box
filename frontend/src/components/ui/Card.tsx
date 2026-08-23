import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib'

interface CardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Card({ children, className, style }: CardProps) {
  return (
    <div style={style} className={cn('rounded-lg border border-border bg-surface p-6', className)}>
      {children}
    </div>
  )
}
