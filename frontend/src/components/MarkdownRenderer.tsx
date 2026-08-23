import Markdown from 'react-markdown'

interface MarkdownRendererProps {
  content: string
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose-sm prose-invert max-w-none">
      <Markdown
      components={{
        p: ({ children }) => (
          <p className="mb-3 last:mb-0 text-sm text-text leading-relaxed">{children}</p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-text">{children}</strong>
        ),
        em: ({ children }) => (
          <em className="text-text-secondary">{children}</em>
        ),
        code: ({ children, className }) => {
          const isBlock = className?.includes('language-')
          if (isBlock) {
            return (
              <code className="block rounded-md bg-base border border-border p-3 text-xs font-mono text-text overflow-x-auto">
                {children}
              </code>
            )
          }
          return (
            <code className="rounded bg-elevated px-1.5 py-0.5 text-xs font-mono text-accent">
              {children}
            </code>
          )
        },
        pre: ({ children }) => (
          <pre className="mb-3 last:mb-0">{children}</pre>
        ),
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            {children}
          </a>
        ),
        ul: ({ children }) => (
          <ul className="mb-3 list-disc pl-4 text-sm text-text">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-3 list-decimal pl-4 text-sm text-text">{children}</ol>
        ),
        li: ({ children }) => (
          <li className="mb-1 leading-relaxed">{children}</li>
        ),
        h1: ({ children }) => (
          <h1 className="mb-3 text-base font-semibold text-text">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="mb-2 text-sm font-semibold text-text">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="mb-2 text-sm font-medium text-text">{children}</h3>
        ),
        blockquote: ({ children }) => (
          <blockquote className="mb-3 border-l-2 border-accent/40 pl-3 text-sm text-text-secondary">
            {children}
          </blockquote>
        ),
      }}
      >
        {content}
      </Markdown>
    </div>
  )
}
