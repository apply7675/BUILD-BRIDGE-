-- BuildBridge Studio Upgrade Migration (Additive Only — Safe to Re-Run)
-- Tables: saved_quotations, custom_quote_templates, color_recipes, pigment_inventory, planner_projects
-- Security: Strict Row Level Security (owner-only + approved admins via public.is_approved_admin())

create table if not exists public.saved_quotations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'FINAL', 'SAMPLE')),
  doc_type text not null default 'QUOTATION',
  template_id text not null default 'classic-indian-contractor',
  quote_number text not null default '',
  client_name text not null default '',
  grand_total_inr numeric(14,2) not null default 0,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_quote_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  base_template_id text not null default 'classic-indian-contractor',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.color_recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  result_hex text not null,
  paint_system text not null default 'water' check (paint_system in ('water', 'solvent')),
  batch_ml numeric(10,2) not null default 1000,
  formula jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.pigment_inventory (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  code text not null default '',
  hex text not null default '#000000',
  cost_per_ml_inr numeric(10,2) not null default 0,
  paint_system text not null default 'water' check (paint_system in ('water', 'solvent')),
  max_pct numeric(5,2) not null default 10,
  updated_at timestamptz not null default now()
);

create table if not exists public.planner_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  client_name text not null default '',
  location text not null default '',
  schedule jsonb not null default '[]'::jsonb,
  site_diary jsonb not null default '[]'::jsonb,
  checklists jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.saved_quotations enable row level security;
alter table public.custom_quote_templates enable row level security;
alter table public.color_recipes enable row level security;
alter table public.pigment_inventory enable row level security;
alter table public.planner_projects enable row level security;

-- Drop & recreate policies safely so migration is idempotent
drop policy if exists "saved_quotations_owner_or_admin" on public.saved_quotations;
create policy "saved_quotations_owner_or_admin" on public.saved_quotations
  for all using (auth.uid() = owner_id or public.is_approved_admin())
  with check (auth.uid() = owner_id or public.is_approved_admin());

drop policy if exists "custom_quote_templates_owner_or_admin" on public.custom_quote_templates;
create policy "custom_quote_templates_owner_or_admin" on public.custom_quote_templates
  for all using (auth.uid() = owner_id or public.is_approved_admin())
  with check (auth.uid() = owner_id or public.is_approved_admin());

drop policy if exists "color_recipes_owner_or_admin" on public.color_recipes;
create policy "color_recipes_owner_or_admin" on public.color_recipes
  for all using (auth.uid() = owner_id or public.is_approved_admin())
  with check (auth.uid() = owner_id or public.is_approved_admin());

drop policy if exists "pigment_inventory_owner_or_admin" on public.pigment_inventory;
create policy "pigment_inventory_owner_or_admin" on public.pigment_inventory
  for all using (auth.uid() = owner_id or public.is_approved_admin())
  with check (auth.uid() = owner_id or public.is_approved_admin());

drop policy if exists "planner_projects_owner_or_admin" on public.planner_projects;
create policy "planner_projects_owner_or_admin" on public.planner_projects
  for all using (auth.uid() = owner_id or public.is_approved_admin())
  with check (auth.uid() = owner_id or public.is_approved_admin());
