import { Menu } from 'lucide-react'

interface TopBarProps {
  onToggleSidebar: () => void
}

export function TopBar({ onToggleSidebar }: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center border-b border-border bg-surface px-4 md:px-6">
      {/* Hamburger — mobile only */}
      <button
        onClick={onToggleSidebar}
        className="mr-3 rounded-md p-1.5 text-text-secondary hover:bg-elevated hover:text-text md:hidden"
      >
        <Menu size={20} />
      </button>

      <h1 className="text-sm font-medium text-text-secondary">
        AI Knowledge Box
      </h1>
    </header>
  )
}
