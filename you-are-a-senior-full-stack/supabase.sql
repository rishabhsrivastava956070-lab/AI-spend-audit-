create table if not exists public.audits (
  id text primary key,
  input jsonb not null,
  recommendations jsonb not null,
  total_monthly_spend numeric not null,
  total_monthly_savings numeric not null,
  total_annual_savings numeric not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  audit_id text not null references public.audits(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.audits enable row level security;
alter table public.leads enable row level security;

create policy "public can read anonymous audits"
on public.audits for select
using (true);
