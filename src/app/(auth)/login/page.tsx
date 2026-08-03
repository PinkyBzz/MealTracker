'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setLoading(true)
    try {
      const sb = createClient()
      const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password })
      if (err) { setError(err.message); return }
      toast.success('Welcome back!'); router.push('/dashboard'); router.refresh()
    } catch { setError('Something went wrong.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-[#fafaf8] flex items-center justify-center p-4">
      {/* Decorative background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-yellow-200/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-amber-100/60 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm relative fade-up">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center gap-2 mb-5">
            <div className="h-12 w-12 rounded-2xl bg-yellow-400 flex items-center justify-center shadow-lg shadow-yellow-200 float">
              <span className="text-2xl">🌻</span>
            </div>
          </Link>
          <h1 className="text-2xl font-extrabold text-stone-900">Welcome back</h1>
          <p className="text-stone-400 text-sm mt-1">Sign in to NutriMind</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 shadow-xl shadow-stone-100/50 p-7">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required icon={<Mail className="h-4 w-4" />} />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pw" className="text-sm font-bold text-stone-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                <input id="pw" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" required
                  className="w-full h-11 rounded-xl border border-stone-200 bg-stone-50 pl-10 pr-10 text-sm text-stone-900 font-medium placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 focus:bg-white transition-all" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600" aria-label="Toggle password">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3 border border-red-100">{error}</p>}
            <Button type="submit" loading={loading} className="w-full" size="lg">Sign In</Button>
          </form>

          <p className="text-sm text-stone-400 text-center mt-5">
            No account?{' '}
            <Link href="/register" className="font-bold text-yellow-600 hover:text-yellow-700 transition-colors">Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
