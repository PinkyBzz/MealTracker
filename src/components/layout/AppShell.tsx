import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import type { Profile } from '@/types'

interface AppShellProps {
  children: React.ReactNode
  profile: Profile | null
}

export function AppShell({ children, profile }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[#fafaf8]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar profile={profile} />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
