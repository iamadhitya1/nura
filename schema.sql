-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Companions
create table if not exists companions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  gender text not null check (gender in ('girl', 'boy')),
  role text not null check (role in ('friend', 'partner', 'therapist', 'mentor', 'sibling', 'study_buddy')),
  created_at timestamptz default now()
);

-- Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  companion_id uuid references companions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  mood text default 'happy',
  created_at timestamptz default now()
);

-- Memories (auto-extracted + manual)
create table if not exists memories (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  companion_id uuid references companions(id) on delete cascade,
  content text not null,
  source text default 'auto' check (source in ('auto', 'manual')),
  created_at timestamptz default now()
);

-- Streaks
create table if not exists streaks (
  id uuid primary key default gen_random_uuid(),
  user_id text not null unique,
  companion_id uuid references companions(id),
  count integer default 1,
  last_active date default current_date,
  total_messages integer default 0,
  created_at timestamptz default now()
);

-- Daily usage (free tier limiting — 20 messages/day)
create table if not exists daily_usage (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  date date default current_date,
  count integer default 0,
  unique(user_id, date)
);

-- Subscriptions (Razorpay)
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null unique,
  razorpay_subscription_id text,
  plan text check (plan in ('monthly', 'yearly')),
  status text default 'active' check (status in ('active', 'cancelled', 'expired')),
  created_at timestamptz default now(),
  expires_at timestamptz
);

-- Indexes
create index if not exists messages_user_companion on messages(user_id, companion_id);
create index if not exists messages_created on messages(created_at desc);
create index if not exists memories_companion on memories(companion_id);
create index if not exists daily_usage_user_date on daily_usage(user_id, date);

-- RLS (Row Level Security)
-- We use Clerk user IDs as text in user_id columns.
-- API routes use service role key (bypasses RLS) for all writes.
-- If you want client-direct access, configure Clerk JWT template for Supabase.
alter table companions enable row level security;
alter table messages enable row level security;
alter table memories enable row level security;
alter table streaks enable row level security;
alter table daily_usage enable row level security;
alter table subscriptions enable row level security;
