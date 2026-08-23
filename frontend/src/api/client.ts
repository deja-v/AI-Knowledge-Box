import { API_BASE_URL } from '@/lib'
import type {
  IngestRequest,
  IngestResponse,
  ItemListResponse,
  QueryRequest,
  QueryResponse,
  Citation,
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

export type StreamEvent =
  | { type: 'chunk'; content: string }
  | { type: 'done'; citations: Citation[]; answer?: string }

export async function* queryStream(data: QueryRequest): AsyncGenerator<StreamEvent> {
  const res = await fetch(`${API_BASE_URL}/api/v1/query/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const detail = body?.detail ?? `Request failed (${res.status})`
    throw new ApiError(res.status, Array.isArray(detail) ? detail[0]?.msg ?? detail : detail)
  }

  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const parts = buffer.split('\n\n')
    buffer = parts.pop()!

    for (const part of parts) {
      const line = part.trim()
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6))
        } catch {
          // skip malformed events
        }
      }
    }
  }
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
