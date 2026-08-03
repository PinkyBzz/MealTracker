# 🌿 NutriMind

> **Your AI-powered meal reminder and nutrition companion.**

NutriMind is a Progressive Web App (PWA) that helps you maintain healthy eating habits through AI-powered meal analysis, smart reminders, and a personalized nutrition assistant.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | Email/password with Supabase Auth, protected routes, session persistence |
| 📊 **Dashboard** | Today's meal progress, streak tracking, weekly activity charts |
| ⏰ **Meal Schedule** | Set breakfast, lunch, and dinner times with browser notifications |
| 📸 **Meal Upload** | Take or upload meal photos with automatic compression |
| 🤖 **AI Evaluation** | Cerebras AI scores your meal 0–100 with nutritional breakdown |
| 💬 **AI Chatbot** | Context-aware nutrition assistant with meal history access |
| 📅 **History** | Browse and filter all past meals with AI scores |
| ⚙️ **Settings** | Profile management, avatar upload, dark/light theme |
| 📱 **PWA** | Installable, offline-capable, mobile-first design |

---

## 🏗️ Architecture

```
Frontend:   Next.js 16 (App Router) · TypeScript · Tailwind CSS v4
Backend:    Next.js Route Handlers (API routes) + Server Actions
Database:   Supabase (PostgreSQL + RLS)
Storage:    Supabase Storage
Auth:       Supabase Auth
AI:         Cerebras API (OpenAI-compatible)
Hosting:    Vercel
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (app)/
│   │   ├── layout.tsx          # App shell with auth guard
│   │   ├── dashboard/
│   │   ├── schedule/
│   │   ├── history/
│   │   ├── chat/
│   │   └── settings/
│   ├── api/
│   │   ├── chat/               # AI chat + save + clear
│   │   ├── meal/               # evaluate + log + log/[id]
│   │   └── schedule/
│   ├── layout.tsx              # Root layout with PWA setup
│   └── page.tsx                # Landing page
├── components/
│   ├── ui/                     # Button, Card, Input, Badge, Avatar, Modal
│   ├── layout/                 # AppShell, Sidebar, Navbar
│   ├── dashboard/              # MealCard, ProgressRing, WeeklyChart, ReminderCard
│   ├── meal/                   # UploadModal
│   ├── chat/                   # ChatWindow
│   └── PWARegister.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useMealUpload.ts
│   ├── useReminders.ts
│   └── useTheme.ts
├── lib/
│   ├── supabase/               # client.ts, server.ts, middleware.ts
│   ├── prompts.ts              # Centralized AI prompt templates
│   └── utils.ts                # Helpers, formatting, calculations
├── services/
│   ├── cerebras.ts             # AI evaluation + chat
│   ├── chat.ts
│   ├── meal.ts
│   ├── notification.ts         # Reminders + Web Push stub
│   ├── profile.ts
│   ├── schedule.ts
│   └── storage.ts
├── actions/
│   └── auth.ts                 # Server Actions for register/login/logout
├── types/
│   └── index.ts                # All TypeScript types
└── proxy.ts                    # Next.js 16 Proxy (auth guard)
```

---

## 🚀 Quick Start

### 1. Clone & install

```bash
git clone <your-repo>
cd nutrimind
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://app.supabase.com)
2. Go to **SQL Editor** and run `supabase/schema.sql`
3. The schema creates all tables, RLS policies, storage buckets, and a trigger to auto-create profiles on signup

### 3. Get Cerebras API key

1. Sign up at [cloud.cerebras.ai](https://cloud.cerebras.ai)
2. Create an API key

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
CEREBRAS_API_KEY=your-cerebras-api-key
CEREBRAS_MODEL=llama-3.3-70b
```

### 5. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🗄️ Database Schema

### profiles
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK, references auth.users |
| full_name | TEXT | |
| avatar | TEXT | Public URL |
| created_at | TIMESTAMPTZ | |

### meal_schedule
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → auth.users, UNIQUE |
| breakfast_time | TIME | Default 08:00 |
| lunch_time | TIME | Default 12:30 |
| dinner_time | TIME | Default 19:00 |

### meal_logs
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → auth.users |
| meal_type | TEXT | breakfast/lunch/dinner |
| image_url | TEXT | Supabase Storage URL |
| ai_score | INTEGER | 0–100 |
| ai_feedback | TEXT | AI-generated text |
| ai_evaluation | JSONB | Full AI response |
| created_at | TIMESTAMPTZ | |

### chat_history
| Column | Type | Notes |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → auth.users |
| role | TEXT | user/assistant |
| message | TEXT | |
| created_at | TIMESTAMPTZ | |

---

## 🤖 AI Integration

### Meal Evaluation

When a meal image is uploaded:
1. Image is compressed and uploaded to Supabase Storage
2. The public URL is sent to `/api/meal/evaluate`
3. Cerebras AI analyzes the meal and returns JSON:

```json
{
  "score": 87,
  "healthy": true,
  "feedback": "Balanced meal with good protein content.",
  "suggestion": "Add more vegetables for extra fiber.",
  "breakdown": {
    "protein": 80,
    "vegetables": 60,
    "carbohydrates": 75,
    "balance": 85
  }
}
```

**Vision fallback:** If the Cerebras model doesn't support image input, the system falls back to a text-based analysis automatically — no code changes needed. To add a different vision provider, replace `evaluateMealImage()` in `services/cerebras.ts`.

### AI Chatbot

The chatbot receives personalized context including:
- User's meal schedule
- Recent meal history with AI scores
- Average nutrition score trend

Prompts are centralized in `lib/prompts.ts`.

---

## 📱 PWA Installation

### Mobile (iOS Safari)
1. Open the app in Safari
2. Tap Share → "Add to Home Screen"

### Mobile (Android Chrome)
1. Open the app in Chrome
2. Tap the banner or Menu → "Install app"

### Desktop (Chrome/Edge)
1. Click the install icon in the address bar

---

## 🔔 Notifications

Reminders use browser Notification API:
- Works while the app is open in a browser tab
- After enabling, reminders fire at scheduled meal times
- The service worker is ready for Web Push upgrades

**Future Web Push:** The `services/notification.ts` file contains `subscribeToPush()` and `unsubscribeFromPush()` stubs. To enable true push notifications when the app is closed:
1. Generate VAPID keys
2. Implement `subscribeToPush()` using the Web Push API
3. Save subscriptions to Supabase
4. Create a Supabase Edge Function to send scheduled pushes

---

## 🚢 Deploy to Vercel

### One-click deployment

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment variables on Vercel

In your Vercel project settings → Environment Variables, add:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
CEREBRAS_API_KEY
CEREBRAS_MODEL
```

### Supabase Auth redirect URLs

In Supabase Dashboard → Authentication → URL Configuration:
- **Site URL:** `https://your-app.vercel.app`
- **Redirect URLs:** `https://your-app.vercel.app/**`

---

## 🔒 Security

- All API keys are server-side only (never exposed to client)
- Row Level Security (RLS) on all Supabase tables
- Input validation on all API routes
- Auth guard via Next.js 16 Proxy
- Proper CORS and security headers
- Image upload size limits and type validation

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16 | Framework (App Router) |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Styling |
| Supabase | 2 | Database + Auth + Storage |
| Cerebras API | - | AI (OpenAI-compatible) |
| Recharts | 3 | Charts |
| Lucide React | - | Icons |
| React Hot Toast | 2 | Notifications |
| date-fns | 4 | Date formatting |

---

## 📄 License

MIT
