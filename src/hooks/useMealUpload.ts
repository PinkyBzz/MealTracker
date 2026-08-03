'use client'

import { useState, useCallback } from 'react'
import { uploadMealImage } from '@/services/storage'
import type { MealType } from '@/types'

interface UploadState {
  file: File | null
  preview: string | null
  uploading: boolean
  error: string | null
}

export function useMealUpload(userId: string) {
  const [state, setState] = useState<UploadState>({
    file: null,
    preview: null,
    uploading: false,
    error: null,
  })

  const selectFile = useCallback((file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setState((prev) => ({ ...prev, error: 'Please select an image file.' }))
      return
    }

    // Validate file size (max 10MB before compression)
    if (file.size > 10 * 1024 * 1024) {
      setState((prev) => ({ ...prev, error: 'File too large. Max 10MB.' }))
      return
    }

    const preview = URL.createObjectURL(file)
    setState({ file, preview, uploading: false, error: null })
  }, [])

  const clearFile = useCallback(() => {
    setState((prev) => {
      if (prev.preview) URL.revokeObjectURL(prev.preview)
      return { file: null, preview: null, uploading: false, error: null }
    })
  }, [])

  const upload = useCallback(
    async (mealType: MealType): Promise<{ url: string; path: string } | null> => {
      if (!state.file) {
        setState((prev) => ({ ...prev, error: 'No file selected.' }))
        return null
      }

      setState((prev) => ({ ...prev, uploading: true, error: null }))

      try {
        const result = await uploadMealImage(state.file, userId, mealType)
        setState((prev) => ({ ...prev, uploading: false }))
        return result
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Upload failed.'
        setState((prev) => ({ ...prev, uploading: false, error }))
        return null
      }
    },
    [state.file, userId]
  )

  return { ...state, selectFile, clearFile, upload }
}
