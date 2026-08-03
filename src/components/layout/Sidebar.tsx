'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const nav = [
  { href: '/dashboard', label: 'Dashboard', emoji: '🏠' },
  { href: '/schedule',  label: 'Schedule',  emoji: '⏰' },
  { href: '/history',   label: 'History',   emoji: '📖' },
  { href: '/chat',      label: 'AI Chat',   emoji: '✨' },
  { href: '/settings',  label: 'Settings',  emoji: '⚙️' },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 h-screen bg-white sticky top-0 z-30 border-r border-stone-100">
      {/* Brand */}
      <div className="flex items-center gap-2.5 h-16 px-5 border-b border-stone-100">
        <div className="h-8 w-8 rounded-xl bg-yellow-400 flex items-center justify-center shadow-sm float">
          <span className="text-base leading-none">🌻</span>
        </div>
        <span className="text-lg font-extrabold text-stone-900 tracking-tight">NutriMind</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5" aria-label="Main navigation">
        {nav.map(({ href, label, emoji }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150',
                active
                  ? 'bg-yellow-400 text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:bg-stone-50 hover:text-stone-800'
              )}
            >
              <span className="text-base w-5 text-center leading-none">{emoji}</span>
              {label}
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-stone-900 pulse-dot" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-stone-100">
        <div className="flex items-center gap-2 px-2">
          <span className="text-sm">🌻</span>
          <span className="text-xs font-semibold text-stone-400">Your nutrition buddy</span>
        </div>
      </div>
    </aside>
  )
}
