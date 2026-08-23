import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi } from 'vitest'
import { QueryPage } from '@/pages/QueryPage'

const mockMutate = vi.fn()

vi.mock('@/api/queries', () => ({
  useItems: vi.fn(() => ({ data: { items: [{ id: 1 }] }, isLoading: false, error: null })),
  useIngest: () => ({ mutate: vi.fn(), isPending: false }),
  useQueryStream: () => ({
    mutate: mockMutate,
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
      <MemoryRouter initialEntries={['/query']}>
        <QueryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Query flow', () => {
  it('validates blank question', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(screen.getByText('Question must not be blank')).toBeInTheDocument()
    expect(mockMutate).not.toHaveBeenCalled()
  })

  it('submits valid question', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.type(screen.getByPlaceholderText(/Ask a question/), 'What is Python?')
    await user.click(screen.getByRole('button', { name: 'Ask' }))
    expect(mockMutate).toHaveBeenCalledWith({ question: 'What is Python?' })
  })

  it('shows empty state when no items', async () => {
    const { useItems } = await import('@/api/queries')
    vi.mocked(useItems).mockReturnValueOnce({
      data: { items: [] },
      isLoading: false,
      error: null,
      isError: false,
      isPending: false,
      isLoadingError: false,
      isRefetchError: false,
      isPlaceholderData: false,
      isStale: false,
      isSuccess: true,
      isFetched: true,
      isFetchedAfterMount: true,
      isFetching: false,
      isFetchingNextPage: false,
      isFetchingPreviousPage: false,
      isInitialLoading: false,
      ispaused: false,
      isRefetching: false,
      isSuspense: false,
      status: 'success',
      fetchStatus: 'idle',
      dataUpdatedAt: 0,
      errorUpdatedAt: 0,
      failureCount: 0,
      failureReason: null,
      errorUpdateCount: 0,
      isInvalidated: false,
    } as unknown as ReturnType<typeof useItems>)

    renderPage()
    expect(screen.getByText('No items in the knowledge base yet')).toBeInTheDocument()
  })
})
