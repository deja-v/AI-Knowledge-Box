import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilePlus, Globe } from 'lucide-react'
import { Button, Input, Textarea, Card } from '@/components/ui'
import { useIngest } from '@/api/queries'
import { cn } from '@/lib'

type Tab = 'note' | 'url'

export function IngestPage() {
  const [tab, setTab] = useState<Tab>('note')
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState('')

  const navigate = useNavigate()
  const ingest = useIngest()

  function reset() {
    setTitle('')
    setText('')
    setUrl('')
    setErrors({})
  }

  function validate(): boolean {
    const next: Record<string, string> = {}
    if (tab === 'note' && !text.trim()) {
      next.text = 'Text must not be blank'
    }
    if (tab === 'url' && !url.trim()) {
      next.url = 'URL is required'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSuccess('')

    if (!validate()) return

    const payload = tab === 'note'
      ? { type: 'note' as const, text: text.trim(), title: title.trim() || null }
      : { type: 'url' as const, url: url.trim(), title: title.trim() || null }

    ingest.mutate(payload, {
      onSuccess: () => {
        setSuccess(tab === 'note' ? 'Note ingested successfully' : 'URL ingested successfully')
        reset()
        setTimeout(() => navigate('/inbox'), 1000)
      },
      onError: (err) => setErrors({ _global: err.message }),
    })
  }

  function clearFieldError(field: string) {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof FilePlus }[] = [
    { id: 'note', label: 'Note', icon: FilePlus },
    { id: 'url', label: 'URL', icon: Globe },
  ]

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="mb-6 text-lg font-semibold text-text">Ingest</h2>

      <div className="mb-6 flex gap-1 rounded-lg bg-surface p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); reset() }}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-all duration-200',
              tab === id
                ? 'bg-elevated text-text'
                : 'text-text-secondary hover:text-text',
            )}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === 'note' ? (
            <>
              <Input
                label="Title"
                placeholder="Optional title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Textarea
                label="Text"
                placeholder="Paste or type your note content..."
                value={text}
                onChange={(e) => { setText(e.target.value); clearFieldError('text') }}
                rows={8}
                error={errors.text}
              />
            </>
          ) : (
            <>
              <Input
                label="URL"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => { setUrl(e.target.value); clearFieldError('url') }}
                error={errors.url}
              />
              <Input
                label="Title"
                placeholder="Optional title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </>
          )}

          {errors._global && <p className="animate-error-shake text-sm text-red-400">{errors._global}</p>}
          {success && <p className="animate-success-flash rounded-md text-sm text-emerald-400">{success}</p>}

          <Button
            type="submit"
            loading={ingest.isPending}
            className="mt-2"
          >
            Ingest
          </Button>
        </form>
      </Card>
    </div>
  )
}
