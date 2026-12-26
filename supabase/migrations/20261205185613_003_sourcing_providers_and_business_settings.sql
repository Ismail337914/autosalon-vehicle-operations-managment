
-- Provider adapters: configuration only. Secrets (API keys) live in server environment variables, never here.
create table public.sourcing_providers (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_]+$'),
  name text not null,
  adapter_type public.listing_source not null,
  countries text[] not null default '{}',
  is_enabled boolean not null default false,
  terms_note text,
  config jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sourcing_providers_created_by_idx on public.sourcing_providers (created_by);
create trigger sourcing_providers_updated_at before update on public.sourcing_providers
  for each row execute function public.set_updated_at();
alter table public.sourcing_providers enable row level security;

create policy sourcing_providers_select on public.sourcing_providers for select to authenticated
  using ((select private.has_role(array['owner','manager','finance']::public.app_role[])));
create policy sourcing_providers_insert on public.sourcing_providers for insert to authenticated
  with check ((select private.has_role(array['owner']::public.app_role[])));
create policy sourcing_providers_update on public.sourcing_providers for update to authenticated
  using ((select private.has_role(array['owner']::public.app_role[])))
  with check ((select private.has_role(array['owner']::public.app_role[])));
create policy sourcing_providers_delete on public.sourcing_providers for delete to authenticated
  using ((select private.has_role(array['owner']::public.app_role[])));

alter table public.listings add column provider_id uuid references public.sourcing_providers(id) on delete set null;
create index listings_provider_idx on public.listings (provider_id);

-- Business-wide assumptions (default currency, overhead %, target margin, ...). Not a place for secrets.
create table public.business_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_by uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
create index business_settings_updated_by_idx on public.business_settings (updated_by);
create trigger business_settings_updated_at before update on public.business_settings
  for each row execute function public.set_updated_at();
alter table public.business_settings enable row level security;

create policy business_settings_select on public.business_settings for select to authenticated
  using ((select private.has_role(array['owner','manager','finance']::public.app_role[])));
create policy business_settings_insert on public.business_settings for insert to authenticated
  with check ((select private.has_role(array['owner']::public.app_role[])));
create policy business_settings_update on public.business_settings for update to authenticated
  using ((select private.has_role(array['owner']::public.app_role[])))
  with check ((select private.has_role(array['owner']::public.app_role[])));
create policy business_settings_delete on public.business_settings for delete to authenticated
  using ((select private.has_role(array['owner']::public.app_role[])));
