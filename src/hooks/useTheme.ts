'use client'

// Theme is locked to light — sunflower design is light-only.
// This hook is kept for API compatibility with SettingsClient.
export function useTheme() {
  const setTheme = (_t: 'light' | 'dark') => {}
  const toggle = () => {}
  return { theme: 'light' as const, setTheme, toggle }
}
