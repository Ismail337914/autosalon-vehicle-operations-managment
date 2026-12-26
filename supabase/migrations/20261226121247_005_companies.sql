-- One database, many dealerships. Every business row belongs to one company,
-- and the database itself never shows a user another company's rows.

-- ===== Companies =====
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 2 and 120),
  -- Employees type this code to ask to join. It only creates a request: the owner still has to approve it.
  join_code text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  -- Whether the company is in the VAT system changes what counts as profit. Null = not answered yet.
  is_vat_registered boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger companies_updated_at before update on public.companies
  for each row execute function public.set_updated_at();
alter table public.companies enable row level security;

alter table public.profiles
  add column company_id uuid references public.companies(id),
  -- Lets other tables point at "this person in this company" (see the foreign keys below).
  add constraint profiles_company_id_id_key unique (company_id, id);

-- Accounts created before this migration keep working: they all belong to one first company.
do $$
declare first_company uuid;
begin
  if exists (select 1 from public.profiles) then
    insert into public.companies (name) values ('Moja firma') returning id into first_company;
    update public.profiles set company_id = first_company;
  end if;
end $$;

-- The signed-in user's company. Null for signed-out, unapproved or company-less users,
-- and "company_id = null" is never true, so they see nothing.
create function private.current_company_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select company_id from public.profiles where id = (select auth.uid()) and is_active
$$;
revoke execute on function private.current_company_id() from public, anon;
grant execute on function private.current_company_id() to authenticated;

-- ===== company_id on every business table =====
-- Filled in automatically from the signed-in user, so app code never has to send it.
-- The policy is RESTRICTIVE: it is ANDed with the existing role policies, which stay as they are.
-- A new permissive policy added later can therefore never open one company's data to another.
do $$
declare t text;
begin
  foreach t in array array[
    'listings','saved_searches','vehicles','vehicle_finance','vehicle_expenses','vehicle_status_history',
    'vehicle_images','vehicle_documents','repairs','transports','tasks','activity_log',
    'cost_estimates','ai_analyses','comparisons','business_settings'
  ] loop
    execute format('alter table public.%I add column company_id uuid references public.companies(id)', t);
    execute format('update public.%I set company_id = (select id from public.companies limit 1)', t);
    execute format('alter table public.%I alter column company_id set not null,
                      alter column company_id set default private.current_company_id()', t);
    execute format('create index %I on public.%I (company_id)', t || '_company_idx', t);
    execute format('create policy company_isolation on public.%I as restrictive for all to authenticated
                      using (company_id = (select private.current_company_id()))
                      with check (company_id = (select private.current_company_id()))', t);
  end loop;
end $$;

-- ===== Links between tables stay inside one company =====
-- RLS does not apply to foreign key checks, so a plain vehicle_id could point at another company's vehicle.
-- Referencing (company_id, id) together makes that impossible.
alter table public.vehicles add constraint vehicles_company_id_id_key unique (company_id, id);
alter table public.listings add constraint listings_company_id_id_key unique (company_id, id);
alter table public.vehicle_expenses add constraint vehicle_expenses_company_id_id_key unique (company_id, id);

do $$
declare r record;
begin
  for r in select * from (values
    -- table, column, referenced table, on delete
    ('vehicle_finance','vehicle_id','vehicles','cascade'),
    ('vehicle_expenses','vehicle_id','vehicles','cascade'),
    ('vehicle_status_history','vehicle_id','vehicles','cascade'),
    ('vehicle_images','vehicle_id','vehicles','cascade'),
    ('vehicle_documents','vehicle_id','vehicles','cascade'),
    ('repairs','vehicle_id','vehicles','cascade'),
    ('transports','vehicle_id','vehicles','cascade'),
    ('activity_log','vehicle_id','vehicles','cascade'),
    ('cost_estimates','vehicle_id','vehicles','cascade'),
    ('ai_analyses','vehicle_id','vehicles','cascade'),
    ('cost_estimates','listing_id','listings','cascade'),
    ('ai_analyses','listing_id','listings','cascade'),
    ('tasks','vehicle_id','vehicles','set null (vehicle_id)'),
    ('vehicles','source_listing_id','listings','set null (source_listing_id)'),
    ('repairs','expense_id','vehicle_expenses','set null (expense_id)'),
    ('transports','expense_id','vehicle_expenses','set null (expense_id)'),
    ('vehicles','assigned_to','profiles','set null (assigned_to)'),
    ('transports','assigned_to','profiles','set null (assigned_to)'),
    ('tasks','assignee_id','profiles','set null (assignee_id)')
  ) as links(tbl, col, ref, on_delete) loop
    execute format('alter table public.%I drop constraint %I', r.tbl, r.tbl || '_' || r.col || '_fkey');
    execute format('alter table public.%I add constraint %I foreign key (company_id, %I)
                      references public.%I (company_id, id) on delete ' || r.on_delete,
                   r.tbl, r.tbl || '_' || r.col || '_fkey', r.col, r.ref);
  end loop;
end $$;

-- ===== "Unique" now means unique within a company =====
-- Two dealerships may save the same listing or, at different times, own the same car.
drop index public.listings_marketplace_external_key;
create unique index listings_marketplace_external_key on public.listings (company_id, marketplace, external_id) where external_id is not null;
drop index public.listings_url_key;
create unique index listings_url_key on public.listings (company_id, url) where url is not null;
drop index public.vehicles_vin_key;
create unique index vehicles_vin_key on public.vehicles (company_id, upper(vin)) where vin is not null and vin <> '';
alter table public.business_settings drop constraint business_settings_pkey, add primary key (company_id, key);

-- ===== Shared tables: everyone reads, only the platform (service role) writes =====
-- An owner of one company must not be able to change the rate another company calculates with.
drop policy fx_insert on public.exchange_rates;
drop policy fx_update on public.exchange_rates;
drop policy sourcing_providers_insert on public.sourcing_providers;
drop policy sourcing_providers_update on public.sourcing_providers;
drop policy sourcing_providers_delete on public.sourcing_providers;

-- ===== Who can see and change companies and people =====
create policy companies_select on public.companies for select to authenticated
  using (id = (select private.current_company_id()));
create policy companies_update on public.companies for update to authenticated
  using (id = (select private.current_company_id()) and (select private.has_role(array['owner']::public.app_role[])))
  with check (id = (select private.current_company_id()));
revoke all on public.companies from anon, authenticated;
grant select on public.companies to authenticated;
grant update (name, is_vat_registered) on public.companies to authenticated;
grant all on public.companies to service_role;

-- You always see your own profile (also before approval); colleagues only within your company.
create policy company_isolation_select on public.profiles as restrictive for select to authenticated
  using (id = (select auth.uid()) or company_id = (select private.current_company_id()));
create policy company_isolation_update on public.profiles as restrictive for update to authenticated
  using (company_id = (select private.current_company_id()))
  with check (company_id = (select private.current_company_id()));
-- company_id is missing from this list on purpose: nobody can move a profile between companies.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, role, is_active, locale) on public.profiles to authenticated;

-- ===== Sign-up =====
-- A new account starts with no company and no access. After confirming the email the user
-- either creates a company (and owns it) or joins one with its code (and waits for approval).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

create function public.create_company(company_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_company uuid;
begin
  -- "for update" locks the row, so a double click can't create two companies.
  perform 1 from public.profiles where id = (select auth.uid()) and company_id is null for update;
  if not found then
    raise exception 'Već pripadaš firmi.';
  end if;
  if length(btrim(coalesce(company_name, ''))) not between 2 and 120 then
    raise exception 'Naziv firme mora imati od 2 do 120 znakova.';
  end if;
  insert into public.companies (name) values (btrim(company_name)) returning id into new_company;
  update public.profiles set company_id = new_company, role = 'owner', is_active = true
    where id = (select auth.uid());
  return new_company;
end $$;

create function public.join_company(code text) returns void
language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  perform 1 from public.profiles where id = (select auth.uid()) and company_id is null for update;
  if not found then
    raise exception 'Već pripadaš firmi.';
  end if;
  select id into target from public.companies where join_code = upper(btrim(coalesce(code, '')));
  if target is null then
    raise exception 'Nema firme s tim kodom.';
  end if;
  update public.profiles set company_id = target, role = 'sales', is_active = false
    where id = (select auth.uid());
end $$;

revoke execute on function public.create_company(text) from public, anon;
revoke execute on function public.join_company(text) from public, anon;
grant execute on function public.create_company(text) to authenticated;
grant execute on function public.join_company(text) to authenticated;

-- ===== The status log runs as a trigger, so it takes the company from the vehicle =====
create or replace function public.log_vehicle_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.vehicle_status_history (company_id, vehicle_id, from_status, to_status, changed_by)
    values (new.company_id, new.id, null, new.status, (select auth.uid()));
  elsif new.status is distinct from old.status then
    insert into public.vehicle_status_history (company_id, vehicle_id, from_status, to_status, changed_by)
    values (new.company_id, new.id, old.status, new.status, (select auth.uid()));
  end if;
  return new;
end $$;
