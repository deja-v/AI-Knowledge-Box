import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi } from 'vitest'
import { Router } from '@/router'

vi.mock('@/api/queries', () => ({
  useItems: () => ({ data: { items: [] }, isLoading: false, error: null }),
  useIngest: () => ({ mutate: vi.fn(), isPending: false }),
  useQueryStream: () => ({
    mutate: vi.fn(),
    answer: '',
    citations: [],
    isPending: false,
    error: null,
  }),
}))

function renderWithProviders(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Router />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Route smoke tests', () => {
  it('renders ingest page at /ingest', () => {
    renderWithProviders('/ingest')
    expect(screen.getAllByText('Ingest').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('button', { name: /Ingest/ })).toBeInTheDocument()
  })

  it('renders inbox page at /inbox', () => {
    renderWithProviders('/inbox')
    expect(screen.getAllByText('Inbox').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('No items yet')).toBeInTheDocument()
  })

  it('renders query page at /query', () => {
    renderWithProviders('/query')
    expect(screen.getAllByText('Query').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('button', { name: /Ask/ })).toBeInTheDocument()
  })

  it('redirects / to /ingest', () => {
    renderWithProviders('/')
    expect(screen.getByRole('button', { name: /Ingest/ })).toBeInTheDocument()
  })
})
