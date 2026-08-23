import { useState } from 'react'
import { Search } from 'lucide-react'
import { Button, Textarea, Card } from '@/components/ui'
import { AnswerPanel } from '@/components/AnswerPanel'
import { useQueryStream, useItems } from '@/api/queries'

export function QueryPage() {
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')

  const { data: itemsData } = useItems()
  const hasItems = (itemsData?.items.length ?? 0) > 0

  const { mutate, answer, citations, isPending, error: streamError } = useQueryStream()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!question.trim()) {
      setError('Question must not be blank')
      return
    }

    mutate({ question: question.trim() })
  }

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

          {(error || streamError) && (
            <p className="text-sm text-red-400">{error || streamError}</p>
          )}

          <Button
            type="submit"
            loading={isPending}
            disabled={!hasItems || isPending}
          >
            Ask
          </Button>
        </form>
      </Card>

      {(answer || isPending) && (
        <AnswerPanel
          answer={answer}
          citations={citations}
          isStreaming={isPending}
        />
      )}
    </div>
  )
}
