-- =============================================================================
-- GrowthPilot AI — Initial Schema
-- Normalized PostgreSQL schema for Supabase (auth.users is Supabase-managed)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------
create type subscription_plan as enum ('free', 'pro');
create type subscription_status as enum ('active', 'expired', 'canceled', 'past_due');
create type payment_status as enum ('pending', 'confirmed', 'failed', 'expired');
create type upload_status as enum ('pending', 'processing', 'completed', 'failed');
create type report_status as enum ('pending', 'generating', 'completed', 'failed');
create type user_role as enum ('user', 'admin');

-- -----------------------------------------------------------------------------
-- PROFILES  (1:1 extension of auth.users)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  company_name text,
  role user_role not null default 'user',
  is_active boolean not null default true,
  lifetime_report_used boolean not null default false, -- enforces free plan's 1-report limit
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_role on public.profiles(role);
create index idx_profiles_is_active on public.profiles(is_active);

-- -----------------------------------------------------------------------------
-- SUBSCRIPTIONS
-- -----------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan subscription_plan not null default 'free',
  status subscription_status not null default 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_subscriptions_user_id on public.subscriptions(user_id);
create index idx_subscriptions_status on public.subscriptions(status);
-- one active subscription row per user at a time
create unique index idx_subscriptions_user_active
  on public.subscriptions(user_id)
  where status = 'active';

-- -----------------------------------------------------------------------------
-- PAYMENTS  (NOWPayments transaction history)
-- -----------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  nowpayments_invoice_id text not null unique,
  nowpayments_payment_id text unique,
  amount_usd numeric(10, 2) not null,
  pay_currency text,
  status payment_status not null default 'pending',
  is_sandbox boolean not null default false,
  webhook_verified boolean not null default false,
  raw_webhook_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_payments_user_id on public.payments(user_id);
create index idx_payments_status on public.payments(status);
create index idx_payments_invoice_id on public.payments(nowpayments_invoice_id);

-- -----------------------------------------------------------------------------
-- UPLOADS
-- -----------------------------------------------------------------------------
create table public.uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  file_size_bytes integer not null,
  row_count integer,
  status upload_status not null default 'pending',
  error_message text,
  created_at timestamptz not null default now()
);

create index idx_uploads_user_id on public.uploads(user_id);
create index idx_uploads_status on public.uploads(status);

-- -----------------------------------------------------------------------------
-- REPORTS
-- -----------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  upload_id uuid not null references public.uploads(id) on delete cascade,
  status report_status not null default 'pending',
  business_score integer check (business_score >= 0 and business_score <= 100),
  score_breakdown jsonb,          -- { sales, marketing, customers, growth, operations }
  executive_summary text,
  revenue_summary jsonb,
  customer_summary jsonb,
  trend_analysis jsonb,
  recommendations jsonb,          -- AI Growth Roadmap™: exactly 3 recommendation objects
  chart_data jsonb,
  pdf_storage_path text,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index idx_reports_user_id on public.reports(user_id);
create index idx_reports_upload_id on public.reports(upload_id);
create index idx_reports_status on public.reports(status);
create index idx_reports_created_at on public.reports(created_at desc);

-- -----------------------------------------------------------------------------
-- SETTINGS  (per-user preferences)
-- -----------------------------------------------------------------------------
create table public.settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'system',
  email_notifications boolean not null default true,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- ACTIVITY LOGS  (audit trail)
-- -----------------------------------------------------------------------------
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,           -- e.g. 'upload.created', 'payment.confirmed', 'auth.login'
  metadata jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create index idx_activity_logs_user_id on public.activity_logs(user_id);
create index idx_activity_logs_action on public.activity_logs(action);
create index idx_activity_logs_created_at on public.activity_logs(created_at desc);

-- -----------------------------------------------------------------------------
-- updated_at auto-touch trigger
-- -----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger trg_subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.touch_updated_at();
create trigger trg_payments_updated_at before update on public.payments
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.uploads enable row level security;
alter table public.reports enable row level security;
alter table public.settings enable row level security;
alter table public.activity_logs enable row level security;

-- Users can only read/write their own rows. Admins bypass via service role key
-- in server-only routes (src/lib/supabase/admin.ts) — never exposed client-side.

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);

create policy "payments_select_own" on public.payments
  for select using (auth.uid() = user_id);

create policy "uploads_all_own" on public.uploads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reports_select_own" on public.reports
  for select using (auth.uid() = user_id);

create policy "settings_all_own" on public.settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- activity_logs: no client-side access at all; server (service role) only.
