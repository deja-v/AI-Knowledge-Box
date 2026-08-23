import { useState, useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, queryStream } from './client'
import type { IngestRequest, QueryRequest, Citation } from './types'

export function useItems() {
  return useQuery({
    queryKey: ['items'],
    queryFn: api.getItems,
    refetchInterval: (query) => {
      const items = query.state.data?.items ?? []
      const hasPending = items.some((i) => i.status === 'pending' || i.status === 'processing')
      return hasPending ? 2_000 : false
    },
  })
}

export function useIngest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: IngestRequest) => api.ingest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] })
    },
  })
}

export function useQueryStream() {
  const [answer, setAnswer] = useState('')
  const [citations, setCitations] = useState<Citation[]>([])
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mutate = useCallback(async (data: QueryRequest) => {
    setAnswer('')
    setCitations([])
    setIsPending(true)
    setError(null)

    try {
      for await (const event of queryStream(data)) {
        if (event.type === 'chunk') {
          setAnswer((prev) => prev + event.content)
        } else if (event.type === 'done') {
          setCitations(event.citations)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stream failed')
    } finally {
      setIsPending(false)
    }
  }, [])

  return { mutate, answer, citations, isPending, error }
}
