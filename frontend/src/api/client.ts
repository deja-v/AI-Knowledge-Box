import { API_BASE_URL } from '@/lib'
import type {
  IngestRequest,
  IngestResponse,
  ItemListResponse,
  QueryRequest,
  QueryResponse,
} from './types'

class ApiError extends Error {
  status: number
  detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const detail = body?.detail ?? `Request failed (${res.status})`
    throw new ApiError(res.status, Array.isArray(detail) ? detail[0]?.msg ?? detail : detail)
  }

  return res.json()
}

export const api = {
  health: () => request<{ status: string }>('/api/v1/health'),

  ingest: (data: IngestRequest) =>
    request<IngestResponse>('/api/v1/ingest', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getItems: () => request<ItemListResponse>('/api/v1/items'),

  query: (data: QueryRequest) =>
    request<QueryResponse>('/api/v1/query', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

export { ApiError }
