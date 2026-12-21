-- FAIR MUSIC advertiser campaign drafts
-- Run this once in Supabase SQL Editor. No payment or ad delivery is enabled.
create table if not exists public.advertiser_campaigns (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid not null references auth.users(id) on delete cascade,
  brand_name text not null check (char_length(brand_name) between 1 and 80),
  objective text not null,
  placement text not null,
  planned_budget numeric(12,2) null check (planned_budget is null or planned_budget > 0),
  campaign_message text not null default '' check (char_length(campaign_message) <= 240),
  status text not null default 'draft' check (status in ('draft','pending_review','approved','rejected','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.advertiser_campaigns enable row level security;

drop policy if exists "Advertisers read their own campaigns" on public.advertiser_campaigns;
create policy "Advertisers read their own campaigns"
on public.advertiser_campaigns for select
to authenticated
using (auth.uid() = advertiser_id);

drop policy if exists "Advertisers create their own draft campaigns" on public.advertiser_campaigns;
create policy "Advertisers create their own draft campaigns"
on public.advertiser_campaigns for insert
to authenticated
with check (auth.uid() = advertiser_id and status = 'draft');

-- No update/delete policy is granted to browser users.
-- Admin review, ad delivery, analytics and billing are separate future stages.
