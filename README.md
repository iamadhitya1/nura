# Nura — Your AI Companion

A personal AI companion app built with React, Groq, Clerk, and Supabase. Users can create a named companion, choose their relationship (friend, partner, therapist, mentor, sibling, or study buddy), and have natural conversations that get smarter over time through automatic memory extraction.

**Live:** [meetnura.vercel.app](https://meetnura.vercel.app)  
**Stack:** React + Vite + Tailwind v4 · Groq (llama-3.3-70b) · Clerk · Supabase · Razorpay · Vercel

---

## Features

- 🧠 **Memory system** — auto-extracts personal details from conversations + manual memories
- 💜 **6 relationship types** — friend (free), partner / therapist / mentor / sibling / study buddy (Pro)
- 🎭 **Mood-reactive avatar** — companion's expression changes based on response tone
- 🔥 **Daily streaks** — tracks engagement day by day
- 🌙 **Dark / light theme**
- 💬 **20 messages/day free** · **Unlimited on Pro**
- 💳 **Razorpay payment links** — ₹399/mo · ₹2,999/yr

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite 6, Tailwind CSS v4 |
| Auth | Clerk |
| Database | Supabase (Postgres) |
| AI | Groq API — `llama-3.3-70b-versatile` |
| Payments | Razorpay Payment Links |
| Deployment | Vercel (frontend + serverless API routes) |

---

## Project Structure

```
nura/
├── api/                    # Vercel serverless functions
│   ├── _auth.js            # Shared auth middleware (Clerk JWT verification)
│   ├── chat.js             # Groq chat endpoint (auth + rate limiting)
│   ├── companion.js        # Companion profile CRUD
│   ├── messages.js         # Message history read/write
│   ├── save-message.js     # Persist a single message to Supabase
│   ├── memories.js         # Memory management (list, add, delete)
│   ├── streak.js           # Daily streak tracking
│   ├── usage.js            # Daily message usage counter
│   ├── subscription.js     # Subscription status check
│   ├── verify-payment.js   # Razorpay signature verification
│   └── subscribe.js        # Manual subscription activation
├── src/
│   ├── components/
│   │   ├── chat/           # MessageList, MessageBubble, MessageInput, QuickActions, TypingIndicator
│   │   ├── settings/       # SettingsDrawer, MemoryModal
│   │   └── ui/             # Avatar, Toast, LoadingDots, ProBadge
│   ├── context/            # ThemeContext, ToastContext
│   ├── hooks/              # useCompanion, useMessages, useMemories, useStreak, usePro, useMessageLimit
│   ├── lib/                # supabase.js, moodEngine.js, memoryExtractor.js, systemPrompt.js
│   └── pages/              # LandingPage, OnboardingPage, ChatPage, PaymentSuccessPage
├── schema.sql              # Supabase table definitions
├── vercel.json
└── .env.example
```

---

## Local Setup

### 1. Clone & install

```bash
git clone https://github.com/iamadhitya1/nura.git
cd nura
npm install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
# Clerk
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Supabase
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Groq
GROQ_API_KEY=gsk_...

# Razorpay
RAZORPAY_KEY_SECRET=...
VITE_PAYMENT_LINK_MONTHLY=https://rzp.io/rzp/...
VITE_PAYMENT_LINK_YEARLY=https://rzp.io/rzp/...
```

### 3. Set up Supabase

Run `schema.sql` in your Supabase project's **SQL Editor**, then run these RLS policies:

```sql
create policy "allow_all_companions"    on companions    for all using (true) with check (true);
create policy "allow_all_messages"      on messages      for all using (true) with check (true);
create policy "allow_all_memories"      on memories      for all using (true) with check (true);
create policy "allow_all_streaks"       on streaks       for all using (true) with check (true);
create policy "allow_all_daily_usage"   on daily_usage   for all using (true) with check (true);
create policy "allow_all_subscriptions" on subscriptions for all using (true) with check (true);
```

### 4. Run locally

```bash
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. Note: API routes (`/api/*`) only work in Vercel's environment — use `vercel dev` to test them locally.

---

## Deployment (Vercel)

```bash
vercel --prod --name meetnura
```

Add all environment variables from `.env.local` to Vercel → Project Settings → Environment Variables, then redeploy:

```bash
vercel --prod
```

### Razorpay Payment Links setup

1. Create two payment links in Razorpay dashboard
2. Set **Callback URL** on each:
   - Monthly → `https://meetnura.vercel.app/payment-success?plan=monthly`
   - Yearly  → `https://meetnura.vercel.app/payment-success?plan=yearly`
3. Leave **Customer Details** blank (the app pre-fills name + email via URL params)

---

## Free vs Pro

| Feature | Free | Pro |
|---|---|---|
| Messages per day | 20 | Unlimited |
| Relationship types | Friend only | All 6 |
| Price | — | ₹399/mo · ₹2,999/yr |

---

## Part of Rewrite Labs

Built by **[M. Adhitya](https://iamadhitya.vercel.app)** — builder at [Rewrite Labs](https://rewritelabs.vercel.app) personal studio, final-year B.Tech Computer Engineering student.

🌐 [iamadhitya.vercel.app](https://iamadhitya.vercel.app) · [LinkedIn](https://www.linkedin.com/in/iamadhitya/) · [GitHub](https://github.com/iamadhitya1)

---

## Set up on a new laptop

Install [Git](https://git-scm.com) and [Node.js 22](https://nodejs.org). Then:

```powershell
git clone https://github.com/iamadhitya1/nura.git ai-companion
```

```powershell
cd ai-companion
```

```powershell
npm ci
```

### Keys

Create `.env.local` in the project folder. Never commit it. Add the same values in the Vercel
project under Settings, Environment Variables.

| Name | Where to get it |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk dashboard, API keys |
| `CLERK_SECRET_KEY` | Clerk dashboard, API keys (server only) |
| `DATABASE_URL` | Neon console, connection string |
| `GROQ_API_KEY` | console.groq.com, API keys |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard, API keys (server only) |
| `VITE_PAYMENT_LINK_MONTHLY` | Razorpay dashboard, Payment links |
| `VITE_PAYMENT_LINK_YEARLY` | Razorpay dashboard, Payment links |

### Database

Create a Postgres database at https://neon.tech and run `schema.sql` in its SQL editor. This creates
empty tables. It does not restore user data.

### Run, test and deploy

```powershell
npm run dev
```

```powershell
npm test
```

`npm run dev` serves the frontend only. The functions in `api/` run on Vercel (or with `npx vercel dev`).

Deploy. Link the folder to the Vercel project once, then publish:

```powershell
npx vercel link --project meetnura
```

```powershell
npx vercel --prod
```

## Licence

All rights reserved. See [LICENSE](LICENSE).
