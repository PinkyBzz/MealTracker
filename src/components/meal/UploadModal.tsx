'use client'

import { useCallback, useRef, useState } from 'react'
import Image from 'next/image'
import { Upload, Camera, X, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { ProgressRing } from '@/components/dashboard/ProgressRing'
import { Badge } from '@/components/ui/Badge'
import { useMealUpload } from '@/hooks/useMealUpload'
import { getMealLabel, getMealEmoji, cn } from '@/lib/utils'
import type { MealType, AIEvaluation } from '@/types'
import toast from 'react-hot-toast'

type Step = 'select' | 'preview' | 'evaluating' | 'result'

export function UploadModal({ open, onClose, mealType, userId, onSuccess }: {
  open: boolean; onClose: () => void; mealType: MealType; userId: string
  onSuccess: (mealType: MealType, imageUrl: string, evaluation: AIEvaluation | null) => void
}) {
  const [step, setStep] = useState<Step>('select')
  const [evaluation, setEval] = useState<AIEvaluation | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const camRef  = useRef<HTMLInputElement>(null)
  const { preview, uploading, error, selectFile, clearFile, upload } = useMealUpload(userId)

  const pick = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) { selectFile(f); setStep('preview') }
  }, [selectFile])

  const drop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { selectFile(f); setStep('preview') }
  }, [selectFile])

  async function submit() {
    setStep('evaluating')
    const result = await upload(mealType)
    if (!result) { toast.error('Upload failed.'); setStep('preview'); return }
    setUrl(result.url)
    try {
      const r = await fetch('/api/meal/evaluate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageUrl: result.url }) })
      const d = await r.json(); if (d.evaluation) setEval(d.evaluation)
    } catch {}
    setStep('result')
  }

  async function save() {
    if (!url) return
    try {
      const r = await fetch('/api/meal/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mealType, imageUrl: url, aiScore: evaluation?.score ?? null, aiFeedback: evaluation?.feedback ?? null, aiEvaluation: evaluation }) })
      if (!r.ok) throw new Error()
      onSuccess(mealType, url, evaluation); close(); toast.success(`${getMealLabel(mealType)} logged!`)
    } catch { toast.error('Failed to save.') }
  }

  function close() { clearFile(); setStep('select'); setEval(null); setUrl(null); onClose() }

  return (
    <Modal open={open} onClose={close} title={`Log ${getMealLabel(mealType)} ${getMealEmoji(mealType)}`} description="Upload a photo for AI analysis">
      {/* Select & Preview steps get padding; result step manages its own layout */}
      <div className={cn(step === 'result' ? 'flex flex-col flex-1 min-h-0' : 'px-5 pb-6')}>
        {step === 'select' && (
          <div className="space-y-3 pt-2">
            {/* Two equal options side by side */}
            <div className="grid grid-cols-2 gap-3">
              {/* Take Photo */}
              <button
                onClick={() => camRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2.5 bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 active:scale-95 rounded-2xl py-7 px-3 transition-all shadow-md shadow-yellow-200"
              >
                <Camera className="h-8 w-8 text-stone-900" strokeWidth={1.5} />
                <div className="text-center">
                  <p className="font-extrabold text-stone-900 text-sm">Camera</p>
                  <p className="text-[11px] text-stone-700 mt-0.5">Take a photo</p>
                </div>
              </button>

              {/* Choose from Gallery */}
              <button
                onClick={() => fileRef.current?.click()}
                onDrop={drop}
                onDragOver={e => e.preventDefault()}
                className="flex flex-col items-center justify-center gap-2.5 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 active:scale-95 rounded-2xl py-7 px-3 transition-all border-2 border-dashed border-stone-300 hover:border-stone-400"
              >
                <Upload className="h-8 w-8 text-stone-500" strokeWidth={1.5} />
                <div className="text-center">
                  <p className="font-extrabold text-stone-700 text-sm">Gallery</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Choose a photo</p>
                </div>
              </button>
            </div>

            <p className="text-center text-xs text-stone-400">JPG, PNG, WEBP · up to 10 MB</p>

            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} />
            <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl p-3 border border-red-100">
                <AlertCircle className="h-4 w-4 shrink-0" />{error}
              </div>
            )}
          </div>
        )}

        {step === 'preview' && preview && (
          <div className="space-y-3 pt-2">
            <div className="relative rounded-xl overflow-hidden aspect-video bg-stone-100">
              <Image src={preview} alt="Preview" fill className="object-cover" />
              <button onClick={() => { clearFile(); setStep('select') }} className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            {error && <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl p-3 border border-red-100"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { clearFile(); setStep('select') }} className="flex-1 h-12">Change Photo</Button>
              <Button onClick={submit} loading={uploading} className="flex-1 h-12">Analyze ✨</Button>
            </div>
          </div>
        )}

        {step === 'evaluating' && (
          <div className="flex flex-col items-center py-10 gap-3">
            <div className="h-16 w-16 rounded-2xl bg-yellow-400 flex items-center justify-center shadow-md float">
              <span className="text-3xl">🌻</span>
            </div>
            <p className="font-extrabold text-stone-900">Analyzing your meal…</p>
            <p className="text-sm text-stone-400">Our AI is reviewing your photo</p>
            <div className="flex gap-1.5 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-bounce [animation-delay:0ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-bounce [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}

        {step === 'result' && (
          <div className="flex flex-col h-full fade-up">
            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4 space-y-4">
              {url && (
                <div className="relative rounded-xl overflow-hidden h-40 bg-stone-100">
                  <Image src={url} alt="Meal" fill className="object-cover" />
                </div>
              )}
              {evaluation ? (
                <>
                  {/* Score + feedback */}
                  <div className="flex items-center gap-4 bg-stone-50 rounded-2xl p-4">
                    <ProgressRing
                      value={evaluation.score} size={80} strokeWidth={7}
                      label={`${evaluation.score}`} sublabel="Score"
                      color={evaluation.score >= 80 ? '#22c55e' : evaluation.score >= 60 ? '#eab308' : '#f87171'}
                    />
                    <div className="flex-1 min-w-0">
                      <Badge variant={evaluation.healthy ? 'success' : 'warning'} className="mb-2">
                        {evaluation.healthy ? '✓ Healthy' : '⚠ Needs improvement'}
                      </Badge>
                      <p className="text-sm text-stone-600 leading-relaxed">{evaluation.feedback}</p>
                    </div>
                  </div>

                  {/* Breakdown bars */}
                  {evaluation.breakdown && (
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(evaluation.breakdown).map(([k, v]) => (
                        <div key={k} className="bg-stone-50 rounded-xl p-3">
                          <div className="flex justify-between items-center mb-1.5">
                            <p className="text-xs font-bold text-stone-500 capitalize">{k}</p>
                            <span className="text-xs font-extrabold text-stone-700">{v}</span>
                          </div>
                          <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
                            <div
                              className={cn('h-full rounded-full transition-all duration-700', v >= 70 ? 'bg-emerald-400' : v >= 50 ? 'bg-yellow-400' : 'bg-red-400')}
                              style={{ width: `${v}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggestion */}
                  {evaluation.suggestion && (
                    <div className="flex gap-2 bg-yellow-50 rounded-xl p-3 border border-yellow-200">
                      <CheckCircle2 className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
                      <p className="text-sm text-stone-700">{evaluation.suggestion}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-stone-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-stone-500">AI analysis unavailable — meal will be saved without a score.</p>
                </div>
              )}
            </div>

            {/* Save button — always pinned at bottom */}
            <div className="px-5 pb-6 pt-3 border-t border-stone-100 bg-white">
              <Button onClick={save} className="w-full h-12 text-base">
                Save to History
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
