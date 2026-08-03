'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { User, Mail, LogOut, Trash2, Upload } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import { uploadAvatar } from '@/services/storage'
import type { Profile } from '@/types'
import toast from 'react-hot-toast'

export function SettingsClient({ userId, email, profile: init }: { userId: string; email: string; profile: Profile | null }) {
  const router = useRouter()
  const [profile, setProfile] = useState(init)
  const [name, setName] = useState(init?.full_name ?? '')
  const [savingName, setSavingName] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const avatarRef = useRef<HTMLInputElement>(null)

  async function handleSaveName() {
    if (!name.trim()) { toast.error('Name cannot be empty.'); return }
    setSavingName(true)
    try {
      const sb = createClient()
      const { error } = await sb.from('profiles').update({ full_name: name.trim() }).eq('id', userId)
      if (error) throw error
      setProfile(p => p ? { ...p, full_name: name.trim() } : p)
      toast.success('Name updated!')
      router.refresh()
    } catch { toast.error('Failed.') }
    finally { setSavingName(false) }
  }

  async function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) { toast.error('Please pick an image.'); return }
    setUploadingAvatar(true)
    try {
      const result = await uploadAvatar(file, userId)
      const sb = createClient()
      await sb.from('profiles').update({ avatar: result.url }).eq('id', userId)
      setProfile(p => p ? { ...p, avatar: result.url } : p)
      toast.success('Avatar updated!')
      router.refresh()
    } catch { toast.error('Failed.') }
    finally { setUploadingAvatar(false) }
  }

  async function handleLogout() {
    const sb = createClient()
    await sb.auth.signOut()
    router.push('/login')
  }

  async function handleDelete() {
    if (!confirm('Delete your account? This is irreversible.')) return
    toast.error('Contact support to delete your account.')
  }

  return (
    <div className="max-w-lg space-y-5 pb-8 fade-up">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Settings</h1>
        <p className="text-stone-400 text-sm mt-0.5">Manage your profile and account</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar src={profile?.avatar} name={profile?.full_name} size="xl" />
              <button
                onClick={() => avatarRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center transition-colors shadow-md disabled:opacity-50"
                aria-label="Change avatar"
              >
                <Upload className="h-3.5 w-3.5 text-stone-900" />
              </button>
              <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
            </div>
            <div>
              <p className="font-extrabold text-stone-900">{profile?.full_name ?? 'User'}</p>
              <p className="text-sm text-stone-400">{email}</p>
              {uploadingAvatar && <p className="text-xs text-yellow-600 mt-1 font-semibold">Uploading…</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} icon={<User className="h-4 w-4" />} />
            <Button onClick={handleSaveName} loading={savingName} size="sm" variant="secondary">Save Name</Button>
          </div>
          <Input label="Email" value={email} readOnly disabled icon={<Mail className="h-4 w-4" />} />
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader><CardTitle>Account</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" onClick={handleLogout} className="w-full justify-start gap-2">
            <LogOut className="h-4 w-4" />Sign Out
          </Button>
          <Button variant="danger" onClick={handleDelete} className="w-full justify-start gap-2">
            <Trash2 className="h-4 w-4" />Delete Account
          </Button>
        </CardContent>
      </Card>

      <p className="text-xs text-stone-400 text-center">🌻 NutriMind · AI Nutrition Companion</p>
    </div>
  )
}
