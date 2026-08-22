export interface IngestNoteRequest {
  type: 'note'
  text: string
  title?: string | null
}

export interface IngestUrlRequest {
  type: 'url'
  url: string
  title?: string | null
}

export type IngestRequest = IngestNoteRequest | IngestUrlRequest

export interface IngestResponse {
  id: number
  source_type: string
  status: string
  title: string | null
  source_url: string | null
  created_at: string
  updated_at: string
}

export interface ChunkResponse {
  id: number
  chunk_index: number
  chunk_text: string
  char_count: number
}

export interface ItemResponse {
  id: number
  source_type: string
  title: string | null
  source_url: string | null
  status: string
  error_message: string | null
  created_at: string
  updated_at: string
  chunks: ChunkResponse[]
}

export interface ItemListResponse {
  items: ItemResponse[]
}

export interface QueryRequest {
  question: string
  top_k?: number
}

export interface Citation {
  chunk_text: string
  item_id: number
  item_title: string | null
  source_url: string | null
  similarity: number
}

export interface QueryResponse {
  answer: string
  citations: Citation[]
}

export type ItemStatus = 'pending' | 'processing' | 'ready' | 'failed'
