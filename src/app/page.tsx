import Link from 'next/link'
import { ChevronRight, Check } from 'lucide-react'

const features = [
  { emoji: '🔔', title: 'Meal Reminders',    desc: 'Get notified at breakfast, lunch, and dinner — never miss a meal.' },
  { emoji: '📸', title: 'AI Meal Analysis',  desc: 'Snap a photo and get instant nutritional feedback and a score.' },
  { emoji: '💬', title: 'Nutrition Chat',    desc: 'Ask for meal ideas, recipes, and personalized nutrition advice.' },
  { emoji: '📊', title: 'Progress Tracking', desc: 'Track your habits with clean charts and daily streak counters.' },
]

const perks = ['AI nutritional scoring', 'Meal reminders', 'Recipe suggestions', 'Progress charts', 'PWA support', 'All devices']

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fafaf8] flex flex-col">
      {/* Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] bg-yellow-100/70 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -left-40 w-[400px] h-[400px] bg-amber-100/50 rounded-full blur-3xl" />
      </div>

      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-yellow-400 flex items-center justify-center shadow-sm float">
              <span className="text-base">🌻</span>
            </div>
            <span className="text-lg font-extrabold text-stone-900">NutriMind</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-bold text-stone-500 hover:text-stone-800 transition-colors">Sign In</Link>
            <Link href="/register" className="flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-500 text-stone-900 text-sm font-bold px-4 py-2 rounded-xl transition-all shadow-sm shadow-yellow-200 active:scale-95">
              Get Started <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative max-w-5xl mx-auto px-5 pt-24 pb-20 text-center fade-up">
        <div className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 text-xs font-bold px-4 py-2 rounded-full mb-6 border border-yellow-200">
          <span>✨</span> Powered by Cerebras AI
        </div>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-stone-900 leading-[1.1] tracking-tight mb-6">
          Eat smarter,<br />
          <span className="bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent">feel brighter</span>
        </h1>
        <p className="text-xl text-stone-500 max-w-xl mx-auto mb-10 leading-relaxed">
          Track meals, get AI nutrition feedback, and build healthy habits — all in one sunny app.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/register" className="inline-flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-stone-900 font-extrabold px-8 py-4 rounded-2xl transition-all shadow-lg shadow-yellow-200 text-base active:scale-95">
            Start for Free <ChevronRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-50 text-stone-700 font-bold px-8 py-4 rounded-2xl border border-stone-200 text-base transition-all">
            Sign In
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2">
          {perks.map(p => (
            <span key={p} className="flex items-center gap-1.5 text-sm text-stone-500 font-medium">
              <Check className="h-3.5 w-3.5 text-yellow-500" />{p}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-y border-stone-100 py-20">
        <div className="max-w-5xl mx-auto px-5">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-stone-900 mb-3">Everything in one place</h2>
            <p className="text-stone-400 max-w-md mx-auto">A simple, powerful toolkit for building better eating habits.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map(({ emoji, title, desc }) => (
              <div key={title} className="bg-[#fafaf8] rounded-2xl p-5 border border-stone-100 hover:border-yellow-200 hover:shadow-md hover:-translate-y-1 transition-all duration-200 group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{emoji}</div>
                <h3 className="font-extrabold text-stone-900 mb-1.5 text-sm">{title}</h3>
                <p className="text-xs text-stone-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 max-w-5xl mx-auto px-5 text-center">
        <div className="bg-gradient-to-br from-yellow-400 to-amber-400 rounded-3xl p-12 shadow-xl shadow-yellow-100 relative overflow-hidden">
          <div className="absolute top-5 right-8 text-5xl opacity-20 float" aria-hidden="true">🌻</div>
          <div className="absolute bottom-5 left-8 text-5xl opacity-20 float" style={{ animationDelay: '1.5s' }} aria-hidden="true">🌻</div>
          <h2 className="text-3xl font-extrabold text-stone-900 mb-3 relative">Ready to start?</h2>
          <p className="text-stone-700 mb-7 relative">Join NutriMind today — it&apos;s completely free.</p>
          <Link href="/register" className="inline-flex items-center gap-2 bg-white text-stone-900 font-extrabold px-7 py-3.5 rounded-xl hover:bg-stone-50 transition-colors shadow-md active:scale-95">
            Get Started Free <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-100 py-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <div className="h-5 w-5 rounded-md bg-yellow-400 flex items-center justify-center">
            <span className="text-xs">🌻</span>
          </div>
          <span className="font-extrabold text-stone-700 text-sm">NutriMind</span>
        </div>
        <p className="text-xs text-stone-400">Your AI nutrition companion</p>
      </footer>
    </div>
  )
}
