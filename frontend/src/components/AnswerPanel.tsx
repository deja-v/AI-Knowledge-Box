import { Card } from '@/components/ui'
import { MarkdownRenderer } from '@/components/MarkdownRenderer'
import type { Citation } from '@/api/types'

interface AnswerPanelProps {
  answer: string
  citations: Citation[]
  isStreaming: boolean
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-2">
      <span
        className="h-1.5 w-1.5 rounded-full bg-accent animate-typing-dot"
        style={{ animationDelay: '0ms' }}
      />
      <span
        className="h-1.5 w-1.5 rounded-full bg-accent animate-typing-dot"
        style={{ animationDelay: '200ms' }}
      />
      <span
        className="h-1.5 w-1.5 rounded-full bg-accent animate-typing-dot"
        style={{ animationDelay: '400ms' }}
      />
      <span className="ml-2 text-sm text-text-secondary">Generating answer...</span>
    </div>
  )
}

export function AnswerPanel({ answer, citations, isStreaming }: AnswerPanelProps) {
  return (
    <div className="mt-6 animate-slide-up">
      <Card>
        <h3 className="mb-3 text-sm font-medium text-text-secondary">Answer</h3>
        {isStreaming && !answer && <TypingIndicator />}
        {answer && (
          <div className="animate-fade-in">
            <MarkdownRenderer content={answer} />
          </div>
        )}
        {isStreaming && answer && (
          <span className="inline-block h-4 w-1.5 animate-pulse-accent bg-accent ml-0.5" />
        )}
      </Card>

      {citations.length > 0 && (
        <div className="mt-4">
          <h3 className="mb-3 text-sm font-medium text-text-secondary">
            Sources ({citations.length})
          </h3>
          <div className="flex flex-col gap-2">
            {citations.map((citation, i) => (
              <Card
                key={i}
                className="border-l-2 border-l-accent animate-slide-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-text-secondary">
                      {citation.item_title || `Item #${citation.item_id}`}
                      {' · '}
                      {Math.round(citation.similarity * 100)}% match
                    </p>
                    <p className="mt-1.5 text-sm text-text line-clamp-2">
                      {citation.chunk_text}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
