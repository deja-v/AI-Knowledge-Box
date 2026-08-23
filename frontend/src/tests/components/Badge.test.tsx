import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Badge } from '@/components/ui/Badge'
import type { ItemStatus } from '@/api/types'

describe('Badge', () => {
  const statuses: ItemStatus[] = ['pending', 'processing', 'ready', 'failed']

  statuses.forEach((status) => {
    it(`renders ${status} label`, () => {
      render(<Badge status={status} />)
      expect(screen.getByText(status.charAt(0).toUpperCase() + status.slice(1))).toBeInTheDocument()
    })
  })
})
