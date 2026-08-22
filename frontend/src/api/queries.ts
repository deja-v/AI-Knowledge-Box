import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type { IngestRequest, QueryRequest } from './types'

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

export function useQueryAnswer() {
  return useMutation({
    mutationFn: (data: QueryRequest) => api.query(data),
  })
}
