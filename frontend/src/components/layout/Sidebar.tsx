import { NavLink } from 'react-router-dom'
import { FilePlus, Inbox, Search } from 'lucide-react'
import { cn } from '@/lib'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const navItems = [
  { to: '/ingest', label: 'Ingest', icon: FilePlus },
  { to: '/inbox', label: 'Inbox', icon: Inbox },
  { to: '/query', label: 'Query', icon: Search },
]

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {/* Backdrop — mobile only */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 animate-fade-in md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-surface border-r border-border',
          'transition-transform duration-200 ease-in-out',
          'md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center border-b border-border px-5">
          <span className="text-sm font-semibold tracking-wide text-text">
            AI Knowledge Box
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 gap-1 p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'border-l-2 border-accent bg-accent/5 text-accent'
                    : 'border-l-2 border-transparent text-text-secondary hover:bg-elevated hover:text-text',
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-border px-5 py-3">
          <p className="text-xs text-text-secondary/60">v0.1.0</p>
        </div>
      </aside>
    </>
  )
}
