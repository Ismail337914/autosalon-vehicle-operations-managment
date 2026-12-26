
-- ===== Types =====
create domain public.currency_code as text check (value in ('BAM','EUR','CHF'));

create type public.app_role as enum ('owner','manager','sales','operations','finance');
create type public.vehicle_status as enum (
  'potential_purchase','purchase_approved','purchased','awaiting_pickup','in_transportation',
  'arrived_in_bosnia','customs_processing','undergoing_repairs','ready_for_sale','reserved','sold','archived');
create type public.expense_category as enum (
  'purchase_related','transport','customs','vat','tax','homologation','registration','repair','other');
create type public.listing_source as enum ('official_api','authorized_provider','manual','csv','user_url');
create type public.task_status as enum ('todo','in_progress','completed');
create type public.task_priority as enum ('low','medium','high','critical');
create type public.transport_status as enum ('planned','awaiting_pickup','in_transit','delayed','arrived');
create type public.repair_status as enum ('planned','in_progress','completed');
create type public.cost_calc_method as enum ('fixed','percent_of_purchase_price','percent_of_customs_value');

-- ===== Generic helpers =====
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ===== Profiles & roles =====
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.app_role not null default 'sales',
  is_active boolean not null default false,
  locale text not null default 'bs' check (locale in ('bs','en','de')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create function public.current_app_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid()) and is_active
$$;

create function public.has_role(roles public.app_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.current_app_role() = any(roles), false)
$$;

create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.current_app_role() is not null
$$;

revoke execute on function public.current_app_role() from public, anon;
revoke execute on function public.has_role(public.app_role[]) from public, anon;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.has_role(public.app_role[]) to authenticated;
grant execute on function public.is_staff() to authenticated;

-- First user becomes active owner; everyone after is inactive 'sales' until an owner activates them.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare first_user boolean;
begin
  first_user := not exists (select 1 from public.profiles);
  insert into public.profiles (id, full_name, role, is_active)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''),
          case when first_user then 'owner'::public.app_role else 'sales'::public.app_role end,
          first_user);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role(array['owner','manager']::public.app_role[])));
create policy profiles_update_owner on public.profiles for update to authenticated
  using ((select public.has_role(array['owner']::public.app_role[])))
  with check ((select public.has_role(array['owner']::public.app_role[])));

-- ===== Exchange rates =====
create table public.exchange_rates (
  id uuid primary key default gen_random_uuid(),
  base currency_code not null,
  quote currency_code not null,
  rate numeric(18,8) not null check (rate > 0),
  effective_date date not null,
  source text not null,
  is_official boolean not null default false,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (base <> quote),
  unique (base, quote, effective_date)
);
alter table public.exchange_rates enable row level security;
create policy fx_select on public.exchange_rates for select to authenticated using ((select public.is_staff()));
create policy fx_insert on public.exchange_rates for insert to authenticated
  with check ((select public.has_role(array['owner','finance']::public.app_role[])));
create policy fx_update on public.exchange_rates for update to authenticated
  using ((select public.has_role(array['owner','finance']::public.app_role[])))
  with check ((select public.has_role(array['owner','finance']::public.app_role[])));
-- BAM is pegged to EUR by the currency board; CHF is intentionally NOT seeded.
insert into public.exchange_rates (base, quote, rate, effective_date, source, is_official)
values ('EUR','BAM',1.95583,'1999-01-01','Fiksni kurs valutnog odbora (currency board)',true);

-- ===== Sourcing: listings =====
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  marketplace text not null,
  external_id text,
  url text,
  source_type public.listing_source not null default 'manual',
  vin text,
  brand text, model text, generation text, year int,
  mileage_km int check (mileage_km is null or mileage_km >= 0),
  engine_displacement_cc int, fuel_type text, transmission text, horsepower int, body_type text,
  exterior_color text, interior_color text,
  equipment jsonb not null default '[]'::jsonb,
  description text,
  advertised_price numeric(14,2),
  currency currency_code,
  country text, location text,
  seller_info jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  last_checked_at timestamptz,
  image_urls jsonb not null default '[]'::jsonb,
  normalized_key text,
  raw_payload jsonb,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index listings_marketplace_external_key on public.listings (marketplace, external_id) where external_id is not null;
create unique index listings_url_key on public.listings (url) where url is not null;
create index listings_vin_idx on public.listings (upper(vin)) where vin is not null;
create index listings_normalized_key_idx on public.listings (normalized_key);
create index listings_created_by_idx on public.listings (created_by);
create trigger listings_updated_at before update on public.listings for each row execute function public.set_updated_at();
alter table public.listings enable row level security;

create table public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  criteria jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index saved_searches_created_by_idx on public.saved_searches (created_by);
alter table public.saved_searches enable row level security;

-- ===== Vehicles =====
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  generation text,
  year int check (year between 1950 and 2100),
  mileage_km int check (mileage_km is null or mileage_km >= 0),
  engine_displacement_cc int,
  fuel_type text, transmission text, horsepower int, body_type text,
  exterior_color text, interior_color text,
  vin text,
  registration_info text,
  country_of_purchase text,
  purchase_date date,
  status public.vehicle_status not null default 'potential_purchase',
  asking_price numeric(14,2),
  asking_price_currency currency_code default 'BAM',
  location text,
  assigned_to uuid references public.profiles(id) on delete set null,
  internal_notes text,
  source_listing_id uuid references public.listings(id) on delete set null,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index vehicles_vin_key on public.vehicles (upper(vin)) where vin is not null and vin <> '';
create index vehicles_status_idx on public.vehicles (status);
create index vehicles_assigned_to_idx on public.vehicles (assigned_to);
create index vehicles_source_listing_idx on public.vehicles (source_listing_id);
create index vehicles_created_by_idx on public.vehicles (created_by);
create trigger vehicles_updated_at before update on public.vehicles for each row execute function public.set_updated_at();
alter table public.vehicles enable row level security;

-- Financial data lives apart from vehicles so it can be restricted by role.
create table public.vehicle_finance (
  vehicle_id uuid primary key references public.vehicles(id) on delete cascade,
  purchase_price numeric(14,2),
  purchase_currency currency_code,
  estimated_resale_price numeric(14,2),
  estimated_resale_currency currency_code,
  actual_sale_price numeric(14,2),
  sale_currency currency_code,
  sale_date date,
  updated_at timestamptz not null default now()
);
create trigger vehicle_finance_updated_at before update on public.vehicle_finance for each row execute function public.set_updated_at();
alter table public.vehicle_finance enable row level security;

create table public.vehicle_expenses (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  category public.expense_category not null,
  description text,
  amount numeric(14,2) not null check (amount >= 0),
  currency currency_code not null,
  incurred_on date,
  is_verified boolean not null default false,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index vehicle_expenses_vehicle_idx on public.vehicle_expenses (vehicle_id);
create index vehicle_expenses_created_by_idx on public.vehicle_expenses (created_by);
alter table public.vehicle_expenses enable row level security;

create table public.vehicle_status_history (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  from_status public.vehicle_status,
  to_status public.vehicle_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  note text,
  changed_at timestamptz not null default now()
);
create index vehicle_status_history_vehicle_idx on public.vehicle_status_history (vehicle_id, changed_at desc);
create index vehicle_status_history_changed_by_idx on public.vehicle_status_history (changed_by);
alter table public.vehicle_status_history enable row level security;

create function public.log_vehicle_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.vehicle_status_history (vehicle_id, from_status, to_status, changed_by)
    values (new.id, null, new.status, (select auth.uid()));
  elsif new.status is distinct from old.status then
    insert into public.vehicle_status_history (vehicle_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, (select auth.uid()));
  end if;
  return new;
end $$;
revoke execute on function public.log_vehicle_status() from public, anon, authenticated;
create trigger vehicles_status_history after insert or update of status on public.vehicles
  for each row execute function public.log_vehicle_status();

-- Purchase approval is a human decision: only owner/manager may set it (service role / no JWT is exempt).
create function public.guard_vehicle_approval() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.uid()) is not null
     and new.status = 'purchase_approved'
     and (tg_op = 'INSERT' or new.status is distinct from old.status)
     and not public.has_role(array['owner','manager']::public.app_role[]) then
    raise exception 'Samo vlasnik ili menadžer može odobriti kupovinu.';
  end if;
  return new;
end $$;
create trigger vehicles_guard_approval before insert or update of status on public.vehicles
  for each row execute function public.guard_vehicle_approval();

create table public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  storage_path text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index vehicle_images_vehicle_idx on public.vehicle_images (vehicle_id);
alter table public.vehicle_images enable row level security;

create table public.vehicle_documents (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  doc_type text not null,
  title text not null,
  storage_path text,
  status text not null default 'draft',
  uploaded_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index vehicle_documents_vehicle_idx on public.vehicle_documents (vehicle_id);
create index vehicle_documents_uploaded_by_idx on public.vehicle_documents (uploaded_by);
alter table public.vehicle_documents enable row level security;

create table public.repairs (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  description text not null,
  vendor text,
  status public.repair_status not null default 'planned',
  started_on date, completed_on date,
  expense_id uuid references public.vehicle_expenses(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);
create index repairs_vehicle_idx on public.repairs (vehicle_id);
create index repairs_expense_idx on public.repairs (expense_id);
alter table public.repairs enable row level security;

create table public.transports (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  pickup_location text, destination text,
  company text,
  assigned_to uuid references public.profiles(id) on delete set null,
  status public.transport_status not null default 'planned',
  estimated_arrival date, actual_arrival date,
  expense_id uuid references public.vehicle_expenses(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index transports_vehicle_idx on public.transports (vehicle_id);
create index transports_assigned_idx on public.transports (assigned_to);
create index transports_expense_idx on public.transports (expense_id);
create trigger transports_updated_at before update on public.transports for each row execute function public.set_updated_at();
alter table public.transports enable row level security;

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  assignee_id uuid references public.profiles(id) on delete set null,
  priority public.task_priority not null default 'medium',
  status public.task_status not null default 'todo',
  due_date date,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_vehicle_idx on public.tasks (vehicle_id);
create index tasks_assignee_idx on public.tasks (assignee_id);
create index tasks_created_by_idx on public.tasks (created_by);
create trigger tasks_updated_at before update on public.tasks for each row execute function public.set_updated_at();
alter table public.tasks enable row level security;

create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references public.vehicles(id) on delete cascade,
  actor_id uuid default auth.uid() references public.profiles(id) on delete set null,
  type text not null,
  detail text not null,
  created_at timestamptz not null default now()
);
create index activity_log_vehicle_idx on public.activity_log (vehicle_id, created_at desc);
create index activity_log_actor_idx on public.activity_log (actor_id);
alter table public.activity_log enable row level security;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  level text not null default 'info' check (level in ('info','warning','critical')),
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;

-- ===== Import cost rules (never seeded: rates must be entered and verified by the business) =====
create table public.import_cost_rules (
  id uuid primary key default gen_random_uuid(),
  origin_country text not null,
  name text not null,
  category public.expense_category not null,
  calc_method public.cost_calc_method not null,
  value numeric(14,4) not null check (value >= 0),
  currency currency_code,
  effective_from date not null,
  effective_to date,
  is_verified boolean not null default false,
  source_note text,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (effective_to is null or effective_to >= effective_from),
  check (calc_method <> 'fixed' or currency is not null)
);
create index import_cost_rules_lookup_idx on public.import_cost_rules (origin_country, effective_from desc);
create index import_cost_rules_created_by_idx on public.import_cost_rules (created_by);
alter table public.import_cost_rules enable row level security;

create table public.cost_estimates (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id) on delete cascade,
  inputs jsonb not null default '{}'::jsonb,
  breakdown jsonb not null default '[]'::jsonb,
  assumptions jsonb not null default '{}'::jsonb,
  currency currency_code not null,
  total_investment numeric(14,2),
  estimated_resale numeric(14,2),
  gross_profit numeric(14,2),
  net_profit numeric(14,2),
  roi_percent numeric(9,2),
  break_even_price numeric(14,2),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (listing_id is not null or vehicle_id is not null)
);
create index cost_estimates_listing_idx on public.cost_estimates (listing_id);
create index cost_estimates_vehicle_idx on public.cost_estimates (vehicle_id);
create index cost_estimates_created_by_idx on public.cost_estimates (created_by);
alter table public.cost_estimates enable row level security;

-- ===== AI analyses: structured output only; no column can approve a purchase =====
create table public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id) on delete cascade,
  kind text not null check (kind in ('extraction','analysis')),
  model text not null,
  result jsonb not null,
  risk_level text check (risk_level in ('low','medium','high')),
  recommendation text check (recommendation in ('buy','negotiate','avoid','needs_inspection')),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (listing_id is not null or vehicle_id is not null)
);
create index ai_analyses_listing_idx on public.ai_analyses (listing_id);
create index ai_analyses_vehicle_idx on public.ai_analyses (vehicle_id);
create index ai_analyses_created_by_idx on public.ai_analyses (created_by);
alter table public.ai_analyses enable row level security;

create table public.comparisons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  items jsonb not null default '[]'::jsonb,
  ai_result jsonb,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index comparisons_created_by_idx on public.comparisons (created_by);
alter table public.comparisons enable row level security;

-- ===== RLS policies =====
-- vehicles: all staff read; owner/manager/sales/operations write; owner deletes
create policy vehicles_select on public.vehicles for select to authenticated using ((select public.is_staff()));
create policy vehicles_insert on public.vehicles for insert to authenticated
  with check ((select public.has_role(array['owner','manager','sales','operations']::public.app_role[])));
create policy vehicles_update on public.vehicles for update to authenticated
  using ((select public.has_role(array['owner','manager','sales','operations']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','sales','operations']::public.app_role[])));
create policy vehicles_delete on public.vehicles for delete to authenticated
  using ((select public.has_role(array['owner']::public.app_role[])));

-- finance data: owner/manager/finance only
create policy vehicle_finance_all on public.vehicle_finance for all to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy vehicle_expenses_all on public.vehicle_expenses for all to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','finance']::public.app_role[])));

-- status history: read-only for staff (rows are written by trigger)
create policy status_history_select on public.vehicle_status_history for select to authenticated using ((select public.is_staff()));

create policy vehicle_images_select on public.vehicle_images for select to authenticated using ((select public.is_staff()));
create policy vehicle_images_write on public.vehicle_images for all to authenticated
  using ((select public.has_role(array['owner','manager','sales','operations']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','sales','operations']::public.app_role[])));

create policy vehicle_documents_select on public.vehicle_documents for select to authenticated using ((select public.is_staff()));
create policy vehicle_documents_write on public.vehicle_documents for all to authenticated
  using ((select public.has_role(array['owner','manager','operations','finance']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','operations','finance']::public.app_role[])));

create policy repairs_select on public.repairs for select to authenticated using ((select public.is_staff()));
create policy repairs_write on public.repairs for all to authenticated
  using ((select public.has_role(array['owner','manager','operations']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','operations']::public.app_role[])));

create policy transports_select on public.transports for select to authenticated using ((select public.is_staff()));
create policy transports_write on public.transports for all to authenticated
  using ((select public.has_role(array['owner','manager','operations']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager','operations']::public.app_role[])));

create policy tasks_select on public.tasks for select to authenticated using ((select public.is_staff()));
create policy tasks_insert on public.tasks for insert to authenticated with check ((select public.is_staff()));
create policy tasks_update on public.tasks for update to authenticated
  using (assignee_id = (select auth.uid()) or (select public.has_role(array['owner','manager']::public.app_role[])))
  with check (assignee_id = (select auth.uid()) or (select public.has_role(array['owner','manager']::public.app_role[])));
create policy tasks_delete on public.tasks for delete to authenticated
  using ((select public.has_role(array['owner','manager']::public.app_role[])));

create policy activity_select on public.activity_log for select to authenticated using ((select public.is_staff()));
create policy activity_insert on public.activity_log for insert to authenticated
  with check ((select public.is_staff()) and actor_id = (select auth.uid()));

create policy notifications_select on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- sourcing & purchasing decisions: owner/manager write; finance can read
create policy listings_select on public.listings for select to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy listings_write on public.listings for all to authenticated
  using ((select public.has_role(array['owner','manager']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager']::public.app_role[])));

create policy saved_searches_select on public.saved_searches for select to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy saved_searches_write on public.saved_searches for all to authenticated
  using ((select public.has_role(array['owner','manager']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager']::public.app_role[])));

create policy cost_estimates_select on public.cost_estimates for select to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy cost_estimates_write on public.cost_estimates for all to authenticated
  using ((select public.has_role(array['owner','manager']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager']::public.app_role[])));

create policy ai_analyses_select on public.ai_analyses for select to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy ai_analyses_write on public.ai_analyses for all to authenticated
  using ((select public.has_role(array['owner','manager']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager']::public.app_role[])));

create policy comparisons_select on public.comparisons for select to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy comparisons_write on public.comparisons for all to authenticated
  using ((select public.has_role(array['owner','manager']::public.app_role[])))
  with check ((select public.has_role(array['owner','manager']::public.app_role[])));

-- cost rules: finance/owner/manager read; only owner/finance add or change; no delete (history is kept)
create policy cost_rules_select on public.import_cost_rules for select to authenticated
  using ((select public.has_role(array['owner','manager','finance']::public.app_role[])));
create policy cost_rules_insert on public.import_cost_rules for insert to authenticated
  with check ((select public.has_role(array['owner','finance']::public.app_role[])));
create policy cost_rules_update on public.import_cost_rules for update to authenticated
  using ((select public.has_role(array['owner','finance']::public.app_role[])))
  with check ((select public.has_role(array['owner','finance']::public.app_role[])));
