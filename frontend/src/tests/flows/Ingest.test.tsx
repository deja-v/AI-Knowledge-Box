import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { IngestPage } from '@/pages/IngestPage'

const mockMutate = vi.fn()

vi.mock('@/api/queries', () => ({
  useIngest: () => ({ mutate: mockMutate, isPending: false }),
  useItems: () => ({ data: { items: [] }, isLoading: false, error: null }),
  useQueryStream: () => ({
    mutate: vi.fn(),
    answer: '',
    citations: [],
    isPending: false,
    error: null,
  }),
}))

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/ingest']}>
        <IngestPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Ingest flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows note tab by default', () => {
    renderPage()
    expect(screen.getByText('Text')).toBeInTheDocument()
  })

  it('validates blank note text', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Ingest' }))
    expect(screen.getByText('Text must not be blank')).toBeInTheDocument()
    expect(mockMutate).not.toHaveBeenCalled()
  })

  it('submits note with valid text', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.type(screen.getByPlaceholderText('Paste or type your note content...'), 'My note content')
    await user.click(screen.getByRole('button', { name: 'Ingest' }))
    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'note', text: 'My note content' }),
      expect.anything(),
    )
  })
})
