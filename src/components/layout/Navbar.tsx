'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, X, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'

const nav = [
  { href: '/dashboard', label: 'Dashboard', emoji: '🏠' },
  { href: '/schedule',  label: 'Schedule',  emoji: '⏰' },
  { href: '/history',   label: 'History',   emoji: '📖' },
  { href: '/chat',      label: 'AI Chat',   emoji: '✨' },
  { href: '/settings',  label: 'Settings',  emoji: '⚙️' },
]

interface NavbarProps { profile: Profile | null }

export function Navbar({ profile }: NavbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <>
      {/* Mobile bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 px-4 bg-white border-b border-stone-100 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-yellow-400 flex items-center justify-center">
            <span className="text-sm leading-none">🌻</span>
          </div>
          <span className="font-extrabold text-stone-900">NutriMind</span>
        </Link>
        <button onClick={() => setOpen(true)} className="h-9 w-9 flex items-center justify-center rounded-xl hover:bg-stone-100 transition-colors" aria-label="Open menu">
          <Menu className="h-5 w-5 text-stone-600" />
        </button>
      </header>

      {/* Desktop avatar */}
      <div className="hidden lg:block fixed top-3 right-4 z-40">
        <Avatar src={profile?.avatar} name={profile?.full_name} size="sm" />
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop fades in */}
          <div
            className="absolute inset-0 bg-black/25 backdrop-blur-sm animate-fade-in"
            onClick={() => setOpen(false)}
          />
          {/* Drawer slides in from right */}
          <nav className="absolute right-0 top-0 bottom-0 w-72 bg-white flex flex-col shadow-2xl animate-drawer-in">
            <div className="h-14 px-4 border-b border-stone-100 flex items-center justify-between">
              <span className="font-extrabold text-stone-900">Menu</span>
              <button onClick={() => setOpen(false)} className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-stone-100" aria-label="Close">
                <X className="h-4 w-4 text-stone-600" />
              </button>
            </div>
            <div className="px-4 py-3 border-b border-stone-100 flex items-center gap-3">
              <Avatar src={profile?.avatar} name={profile?.full_name} size="md" />
              <span className="font-bold text-stone-800 text-sm truncate">{profile?.full_name ?? 'User'}</span>
            </div>
            <div className="flex-1 p-3 space-y-0.5">
              {nav.map(({ href, label, emoji }) => {
                const active = pathname === href || pathname.startsWith(href + '/')
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
                      active ? 'bg-yellow-400 text-stone-900' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-800'
                    )}
                  >
                    <span className="text-base w-5 text-center">{emoji}</span>
                    {label}
                  </Link>
                )
              })}
            </div>
            <div className="p-3 border-t border-stone-100">
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors">
                <LogOut className="h-4 w-4" />Sign Out
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
