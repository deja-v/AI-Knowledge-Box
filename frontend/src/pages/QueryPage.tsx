import { useState } from 'react'
import { Search } from 'lucide-react'
import { Button, Textarea, Card, Loader } from '@/components/ui'
import { useQueryAnswer, useItems } from '@/api/queries'

export function QueryPage() {
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')

  const { data: itemsData } = useItems()
  const hasItems = (itemsData?.items.length ?? 0) > 0

  const queryAnswer = useQueryAnswer()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!question.trim()) {
      setError('Question must not be blank')
      return
    }

    queryAnswer.mutate(
      { question: question.trim() },
      {
        onError: (err) => setError(err.message),
      },
    )
  }

  const result = queryAnswer.data

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-lg font-semibold text-text">Query</h2>

      {!hasItems && (
        <Card className="mb-6 flex flex-col items-center gap-3 py-12 text-center">
          <Search size={32} className="text-text-secondary/40" />
          <p className="text-sm text-text-secondary">
            No items in the knowledge base yet
          </p>
          <a href="/ingest" className="text-sm text-accent hover:underline">
            Ingest some content first
          </a>
        </Card>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Textarea
            label="Question"
            placeholder="Ask a question about your ingested content..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
          />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <Button
            type="submit"
            loading={queryAnswer.isPending}
            disabled={!hasItems}
          >
            Ask
          </Button>
        </form>
      </Card>

      {queryAnswer.isPending && (
        <div className="mt-6 flex justify-center py-8">
          <Loader size={24} className="text-text-secondary" />
        </div>
      )}

      {result && !queryAnswer.isPending && (
        <div className="mt-6">
          <Card>
            <h3 className="mb-3 text-sm font-medium text-text-secondary">Answer</h3>
            <p className="whitespace-pre-wrap text-sm text-text">{result.answer}</p>
          </Card>

          {result.citations.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-3 text-sm font-medium text-text-secondary">
                Sources ({result.citations.length})
              </h3>
              <div className="flex flex-col gap-2">
                {result.citations.map((citation, i) => (
                  <Card key={i} className="border-l-2 border-l-accent">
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
      )}
    </div>
  )
}
