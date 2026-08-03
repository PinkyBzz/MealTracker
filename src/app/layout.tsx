import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { PWARegister } from '@/components/PWARegister'
import './globals.css'

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
})

export const metadata: Metadata = {
  title: {
    default: 'NutriMind',
    template: '%s · NutriMind',
  },
  description: 'Your AI-powered meal reminder and nutrition companion.',
  applicationName: 'NutriMind',
  authors: [{ name: 'NutriMind' }],
  keywords: ['nutrition', 'meal tracker', 'AI', 'health', 'diet', 'food'],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'NutriMind',
  },
  openGraph: {
    type: 'website',
    title: 'NutriMind',
    description: 'Your AI-powered meal reminder and nutrition companion.',
    siteName: 'NutriMind',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.svg', sizes: '192x192', type: 'image/svg+xml' },
      { url: '/icons/icon-512x512.svg', sizes: '512x512', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.svg', sizes: '180x180' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#fafaf8',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} font-sans antialiased`}>
        <PWARegister />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#fff',
              color: '#1c1917',
              fontSize: '14px',
              fontWeight: '600',
              border: '1px solid #e7e5e4',
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              fontFamily: 'var(--font-nunito, sans-serif)',
            },
            success: { iconTheme: { primary: '#eab308', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  )
}
