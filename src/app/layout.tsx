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

  // ── iOS PWA ───────────────────────────────────────────────────────
  appleWebApp: {
    capable: true,
    title: 'NutriMind',
    statusBarStyle: 'black-translucent', // hides iOS status bar chrome
    startupImage: [
      // iPhone 14 Pro Max
      { url: '/icons/icon-512x512.svg', media: '(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)' },
      // iPhone 14 Pro
      { url: '/icons/icon-512x512.svg', media: '(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)' },
      // iPhone 14 / 13 / 12
      { url: '/icons/icon-512x512.svg', media: '(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)' },
      // iPhone SE
      { url: '/icons/icon-512x512.svg', media: '(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)' },
    ],
  },

  // ── Open Graph ───────────────────────────────────────────────────
  openGraph: {
    type: 'website',
    title: 'NutriMind',
    description: 'Your AI-powered meal reminder and nutrition companion.',
    siteName: 'NutriMind',
  },

  // ── Icons ────────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: '/icons/icon-192x192.svg', sizes: '192x192', type: 'image/svg+xml' },
      { url: '/icons/icon-512x512.svg', sizes: '512x512', type: 'image/svg+xml' },
    ],
    // iOS home screen icon
    apple: [
      { url: '/icons/apple-touch-icon.svg', sizes: '180x180', type: 'image/svg+xml' },
      { url: '/icons/icon-152x152.svg', sizes: '152x152', type: 'image/svg+xml' },
      { url: '/icons/icon-144x144.svg', sizes: '144x144', type: 'image/svg+xml' },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: '#fafaf8',
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  userScalable: true,
  // iOS: hides the Safari UI chrome when launched from home screen
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Android Chrome install banner color */}
        <meta name="mobile-web-app-capable" content="yes" />
        {/* Microsoft tiles */}
        <meta name="msapplication-TileColor" content="#eab308" />
        <meta name="msapplication-TileImage" content="/icons/icon-144x144.svg" />
        {/* Prevent phone number detection */}
        <meta name="format-detection" content="telephone=no" />
      </head>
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
